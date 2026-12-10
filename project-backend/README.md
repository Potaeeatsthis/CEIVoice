This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

Vercel hosts the Next.js app only. RabbitMQ and the Python ML worker must be hosted separately.

### Project settings

- **Root Directory:** `project-backend`
- **Framework Preset:** Next.js
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Output Directory:** leave the default

Install dependencies in `project-backend`. The repo-root `npm run build` only forwards to `npm --prefix project-backend run build`; it does not install the subdirectory dependencies.

### Environment variables

Server-side:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_KEY`
- `RESEND_API_KEY`
- `JWT_SECRET`
- `GOOGLE_CLIENT_ID`
- `ADMIN_EMAIL_ADDRESS`

Public (exposed to the browser; set before building because Next.js inlines them):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- `NEXT_PUBLIC_APP_URL`

RabbitMQ (required for ticket publishing; values for the separately hosted broker):

- `RABBITMQ_HOST`
- `RABBITMQ_USER`
- `RABBITMQ_PASS`

`NEXT_PUBLIC_GOOGLE_CLIENT_ID` must be the same Google OAuth client ID as `GOOGLE_CLIENT_ID`.

### External services

- **Google OAuth:** add the deployed domain to the OAuth client's authorized JavaScript origins and any required authorized domains.
- **Resend:** verify the sender domain or address the app sends from.
- **RabbitMQ / ML worker:** host separately (for example, on a VPS with Docker Compose). Vercel does not run `docker compose` or long-lived worker processes, and the RabbitMQ consumer belongs with the ML worker rather than on Vercel.
- **RabbitMQ connection:** the app connects with `amqp://<user>:<pass>@<host>:5672` in `src/lib/rabbitmq.ts`. The port and non-TLS protocol are fixed, so a broker that only offers AMQP over TLS (for example `amqps://` on 5671) is not supported without a code change.

See the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
