// src/components/emails/TicketCreatedEmail.tsx

import { Button, Heading, Section, Text } from '@react-email/components';
import { ReactEmailLayout, reactEmailStyles } from './EmailLayout';

type TicketCreatedEmailProps = {
  recipientName: string;
  ticketId: string | number;
  ticketTitle: string;
  ticketDescription: string;
  link: string;
};

export default function TicketCreatedEmail({
  recipientName,
  ticketId,
  ticketTitle,
  ticketDescription,
  link,
}: TicketCreatedEmailProps) {
  const preview = `Your ticket #${ticketId} has been received — we're on it!`;

  // Truncate description to 200 chars for the email preview
  const shortDescription =
    ticketDescription.length > 200
      ? ticketDescription.slice(0, 200).trimEnd() + '…'
      : ticketDescription;

  return (
    <ReactEmailLayout
      preview={preview}
      headerText="CEIVOICE SUPPORT"
      footerText={`© ${new Date().getFullYear()} CEiVoice System. All rights reserved.`}
    >
      <Text style={reactEmailStyles.badge}>Ticket Received</Text>

      <Heading style={reactEmailStyles.title}>We&apos;ve got your request!</Heading>

      <Text style={reactEmailStyles.text}>Hello {recipientName},</Text>

      <Text style={reactEmailStyles.text}>
        Thank you for reaching out. Your support ticket has been
        successfully submitted and our team will review it shortly.
      </Text>

      {/* Ticket details box */}
      <Section style={reactEmailStyles.detailsBox}>
        <Text style={reactEmailStyles.detailLabel}>TICKET ID</Text>
        <Text style={reactEmailStyles.detailValue}>#{ticketId}</Text>

        <Text style={reactEmailStyles.detailLabel}>SUBJECT</Text>
        <Text style={reactEmailStyles.detailValue}>{ticketTitle || `Ticket #${ticketId}`}</Text>

        <Text style={reactEmailStyles.detailLabel}>YOUR MESSAGE</Text>
        <Text style={detailValueLast}>{shortDescription}</Text>
      </Section>

      <Section style={{ marginTop: '24px', marginBottom: '32px' }}>
        <Button href={link} style={reactEmailStyles.button}>
          View Your Ticket
        </Button>
      </Section>

      <Text style={noteText}>
        You will receive email updates as your ticket progresses. If you
        have additional information to add, please reply directly in the
        ticket.
      </Text>
    </ReactEmailLayout>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const detailValueLast = {
  margin: 0,
  color: '#ffffff',
  fontSize: '15px',
  lineHeight: '1.6',
};
const noteText = {
  margin: '0 0 16px 0',
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '1.6',
};
