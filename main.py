import os
import json
import time
import threading
import traceback
import requests
from dotenv import load_dotenv
from fastapi import FastAPI
from supabase import create_client, Client
import torch
import numpy as np
from transformers import BertTokenizer, BertForSequenceClassification
import pika

from transformers import pipeline
from sentence_transformers import SentenceTransformer

from email_templates import get_user_ticket_received_html, get_staff_assignment_html

load_dotenv("./main.env")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
RESEND_API_KEY = os.getenv("RESEND_API_KEY")

RABBITMQ_URL = os.getenv("RABBITMQ_URL")
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "localhost")
RABBITMQ_PORT = int(os.getenv("RABBITMQ_PORT", 5672))
RABBITMQ_USER = os.getenv("RABBITMQ_USER", "guest")
RABBITMQ_PASS = os.getenv("RABBITMQ_PASS", "guest")
QUEUE_NAME = "ticket_processing_queue"

app = FastAPI()

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Map Categories to specific Staff User UUIDs
SPECIALIST_MAP = {
    "Network": "089269d0-a6f9-49d4-95d9-dc59d00b6faf",  # Top
    "Hardware": "089269d0-a6f9-49d4-95d9-dc59d00b6faf", # Top
    "Software": "35bb8da8-ade3-4ee5-8df1-e9154db236d2", # In
    "Access": "b1e0b1a7-376a-4830-aa00-98b3681b8049",   # ChingChing
    "General": "d9f368f0-0bd9-49eb-ac7e-a61246f824eb",  # Fallback
}

print("Loading AI Models... (This happens only once)")

print("Loading Custom CEiVoice Model...")
MODEL_PATH = "./trained_ticket_model/"

try:
    tokenizer = BertTokenizer.from_pretrained(MODEL_PATH)
    model = BertForSequenceClassification.from_pretrained(MODEL_PATH)
    model.eval()

    try:
        class_names = np.load(f"{MODEL_PATH}/classes.npy", allow_pickle=True)
    except:
        print("⚠️ Warning: classes.npy not found. Using default alphabetical order.")
        class_names = ["Access", "General", "Hardware", "Network", "Software"]

    print("✅ Custom BERT Model Loaded!")
except Exception as e:
    print(f"❌ Failed to load custom model: {e}")

try:
    print("Loading Title Generator (FLAN-T5)...")
    summarizer = pipeline("text2text-generation", model="google/flan-t5-base")

    print("Loading Embedder...")
    embedder = SentenceTransformer("all-MiniLM-L6-v2")

    print("✅ AI Models Ready!")

except Exception as e:
    print(f"❌ Model loading failed: {e}")
    traceback.print_exc()

def send_email(to_email: str, subject: str, html_content: str):
    """Sends a REAL email using the Resend API and your verified domain."""
    if not RESEND_API_KEY:
        print("⚠️ No RESEND_API_KEY found. Skipping email.")
        return

    url = "https://api.resend.com/emails"
    headers = {
        "Authorization": f"Bearer {RESEND_API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "from": "CEiVoice Support <support@ceivoice.com>", 
        "to": to_email,
        "subject": subject,
        "html": html_content
    }

    try:
        response = requests.post(url, json=payload, headers=headers)
        if response.status_code in [200, 201]:
            print(f"Email sent to {to_email}")
        else:
            print(f"❌ Failed to send email: {response.text}")
    except Exception as e:
        print(f"❌ Email Error: {e}")

def predict_category(text: str):
    """Uses the custom BERT model to classify."""
    try:
        # Tokenize
        inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=128, padding=True)

        # Run the Model
        with torch.no_grad():
            logits = model(**inputs).logits

        # Calculate Probabilities
        probs = torch.nn.functional.softmax(logits, dim=1)

        # Get Winner
        confidence, predicted_id = torch.max(probs, dim=1)
        category = class_names[predicted_id.item()]

        if confidence.item() < 0.5:
             return "General", confidence.item()

        return category, confidence.item()

    except Exception as e:
        print(f"Classification Error: {e}")
        return "General", 0.0

def generate_smart_title(description: str) -> str:
    try:
        if len(description) < 20:
            return description

        # Truncate Input:
        # T5 runs faster and more accurately if we don't feed it with full desc.
        short_desc = description[:250]

        # Strong Instruction:
        prompt = f"Identify the core technical problem in 3-5 words: {short_desc}"

        output = summarizer(
            prompt, 
            max_new_tokens=10,
            do_sample=False, 
            num_beams=4
        )

        title = output[0]['generated_text']

        title = title.replace("Problem:", "").strip()

        if title.endswith('.'):
            title = title[:-1]

        # In case the model is messed up
        if len(title) > 60:
             title = "The model can not Generate title"+ title[:57] + "..."

        return title.title()

    except Exception as e:
        print(f"Summarizer failed: {e}")
        return description.split('.')[0][:60] + "..."

def get_similar_solutions(text: str) -> str:
    try:
        vector = embedder.encode(text).tolist()

        res = supabase.rpc(
            "match_tickets",
            {
                "query_embedding": vector,
                "match_threshold": 0.75,
                "match_count": 3
            }
        ).execute()

        if not res.data:
            return "No similar past tickets found."

        solutions = []
        for ticket in res.data:
            solutions.append(f"- (Ticket #{ticket['id']}) {ticket['ai_solution']}")

        return "\n".join(solutions)

    except Exception as e:
        print(f"Recommendation Error: {e}")
        return "Recommendations unavailable."

def process_ticket(ticket_id: int, description: str):
    """Orchestrates the AI tasks and sends notifications."""
    print(f"Processing Ticket #{ticket_id}...")

    # Classify Category
    category, confidence = predict_category(description)

    # Generate Smart Title
    raw_title = generate_smart_title(description)

    # Prepend Category to Title ---
    smart_title = f"[{category}] {raw_title}"

    # Recommend Solutions
    recommendations = get_similar_solutions(description)

    # Embed Description
    embedding = embedder.encode(description).tolist()

    # Determine Assignee
    assigned_to_uuid = SPECIALIST_MAP.get(category, None)

    # Update Database
    ai_response = {
        "title": smart_title,
        "category": category,
        "ai_solution": f"AI Suggested Next Steps:\n{recommendations}",
        "assigned_to": assigned_to_uuid,
        "embedding": embedding,
        "status": "DRAFT",
        "updated_at": "now()"
    }

    supabase.table("tickets").update(ai_response).eq("id", ticket_id).execute()

    print(f"✅ Ticket #{ticket_id} Updated:")
    print(f"   Title: {smart_title}")
    print(f"   Category: {category} ({round(confidence*100)}%)")
    print(f"   Assigned: {assigned_to_uuid}")

    try:
        # Fetch Ticket Creator's Email
        ticket_res = supabase.table("tickets").select("created_by").eq("id", ticket_id).execute()

        if ticket_res.data and len(ticket_res.data) > 0:
            created_by_uuid = ticket_res.data[0].get("created_by")

            if created_by_uuid:
                # Try to find the user (WITHOUT .single() to prevent crashing)
                user_res = supabase.table("users").select("email").eq("id", created_by_uuid).execute()

                if user_res.data and len(user_res.data) > 0:
                    user_email = user_res.data[0].get("email")
                    if user_email:
                        html_body = get_user_ticket_received_html(ticket_id, smart_title, category)
                        send_email(user_email, f"[Ticket #{ticket_id}] Request Received", html_body)
                else:
                    print(f"⚠️ User {created_by_uuid} not found in 'users' table. Skipping email.")

        # 2. Notify the Specialist (Assignee)
        if assigned_to_uuid:
            staff_res = supabase.table("users").select("email").eq("id", assigned_to_uuid).execute()

            if staff_res.data and len(staff_res.data) > 0:
                staff_email = staff_res.data[0].get("email")
                if staff_email:
                    html_body = get_staff_assignment_html(ticket_id, smart_title, category, description)
                    send_email(staff_email, f"[Action Required] Assigned Ticket #{ticket_id}", html_body)
            else:
                print(f"⚠️ Specialist {assigned_to_uuid} not found in 'users' table. Skipping email.")

    except Exception as e:
        print(f"⚠️ Error sending emails: {e}")

def rabbitmq_callback(ch, method, properties, body):
    try:
        payload = json.loads(body)
        ticket_id = payload.get('ticket_id')
        description = payload.get('description')

        if ticket_id and description:
            process_ticket(ticket_id, description)
        else:
            print(" [!] Missing data in payload")

        ch.basic_ack(delivery_tag=method.delivery_tag)

    except json.JSONDecodeError:
        print(" [!] Error: Malformed JSON. Discarding message.")
        ch.basic_nack(delivery_tag=method.delivery_tag, requeue=False)

    except Exception as e:
        print(f" [!] Worker Logic Error: {e}")
        ch.basic_nack(delivery_tag=method.delivery_tag, requeue=False)

def build_rabbitmq_parameters(rabbitmq_url, host, port, user, password):
    """Build Pika parameters, preferring RABBITMQ_URL over legacy settings."""
    if rabbitmq_url:
        # URLParameters supports amqps, vhosts, and escaped credentials.
        # TLS certificate validation uses pika's secure default context.
        parameters = pika.URLParameters(rabbitmq_url)
        if parameters.heartbeat is None:
            parameters.heartbeat = 600
        return parameters

    credentials = pika.PlainCredentials(user, password)
    return pika.ConnectionParameters(
        host=host,
        port=port,
        credentials=credentials,
        heartbeat=600,
    )


def start_consumer():
    """Connects to RabbitMQ and starts the blocking consumer loop."""
    if RABBITMQ_URL:
        print("Connecting to RabbitMQ using RABBITMQ_URL...")
    else:
        print(f"Connecting to RabbitMQ at {RABBITMQ_HOST}...")
    while True:
        try:
            parameters = build_rabbitmq_parameters(
                RABBITMQ_URL,
                RABBITMQ_HOST,
                RABBITMQ_PORT,
                RABBITMQ_USER,
                RABBITMQ_PASS,
            )
            connection = pika.BlockingConnection(parameters)
            channel = connection.channel()

            channel.queue_declare(queue=QUEUE_NAME, durable=True)
            channel.basic_qos(prefetch_count=1)
            channel.basic_consume(queue=QUEUE_NAME, on_message_callback=rabbitmq_callback)

            print("AI Worker Listening for new tickets (RabbitMQ)...")
            channel.start_consuming()

        except Exception as exc:
            # Keep retry diagnostics free of URLs, credentials, and tracebacks.
            print(f"RabbitMQ Connection Failed ({type(exc).__name__}). Retrying in 5s...")
            time.sleep(5)

@app.on_event("startup")
def startup_event():
    consumer_thread = threading.Thread(target=start_consumer, daemon=True)
    consumer_thread.start()

@app.get("/health")
def health_check():
    return {"status": "AI Worker Running", "models": "loaded"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
