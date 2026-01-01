# Quick Setup Guide

## 1. Environment Variables

Create `.env.local` with:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ... (for webhook server)
MAKE_WEBHOOK_SECRET=your-secret (optional)
GEMINI_API_KEY=AIzaSy...
```

## 2. Database Setup

1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `supabase-schema.sql`
3. Paste and run in SQL Editor
4. This creates all tables and RLS policies

## 3. Run the App

```bash
npm install
npm run dev
```

## 4. (Optional) Run Webhook Server

For Make.com integration:

```bash
npm run server
```

Webhook URL: `http://localhost:3001/api/webhook/make`

## Important Notes

- **RLS Policies**: The current RLS policies are permissive (allow all) because Clerk doesn't integrate directly with Supabase auth. Security is handled in application code by validating `user_id` in database functions.

- **For Production**: Consider implementing proper JWT validation or using Supabase's built-in auth instead of Clerk for tighter RLS integration.

- **Webhook Security**: Always use the service role key for webhook operations, never the anon key. Set up `MAKE_WEBHOOK_SECRET` for additional security.

