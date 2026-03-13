# WEB ELF ✦

Professional website agency platform for Dutch small business owners.

## Structure

```
webelf/
├── frontend/          # Next.js app — landing page + client previews
├── backend/           # Node.js API — lead form, email notifications
└── README.md
```

## Stack

- **Frontend:** Next.js 14 (App Router) → deployed on Vercel
- **Backend:** Node.js + Express → deployed as Vercel serverless functions
- **Email:** Nodemailer via SMTP (or swap for Resend/SendGrid)
- **Leads:** stored in JSON + email notification on new submission

## Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/your-org/webelf.git
cd webelf
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### 3. Environment variables
Copy `.env.example` to `.env.local` and fill in:
```
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
NOTIFY_EMAIL=jij@webelf.nl
```

## Deploy to Vercel

1. Push to GitHub
2. Import repo in Vercel
3. Set environment variables in Vercel dashboard
4. Done — every push to `main` auto-deploys

## Adding a new client preview

1. Create new repo: `webelf-agency/client-[name]`
2. Link to Vercel → gets `client-name.vercel.app` automatically
3. Add custom preview domain: `clientname.webelf.nl` in Vercel
4. Client approves → point their own domain

## License

Private — WEB ELF © 2025
