# FreelanceMatch

A modern Tinder-like app for matching freelancers with clients, built with React, TypeScript, Vite, Clerk authentication, and Supabase database.

## Features

- 🔐 **Clerk Authentication** - Secure user authentication and management
- 🗄️ **Supabase Database** - PostgreSQL database with real-time capabilities
- 🔄 **Flexible Data Ingestion** - Multiple import options: Webhooks, JSON/CSV import, API endpoints
- 💬 **Real-time Messaging** - Chat with your matches
- 📱 **Swipe Interface** - Intuitive card-based matching system
- 📰 **Industry News** - AI-powered news feed

## Prerequisites

- Node.js 18+ and npm
- A [Clerk](https://clerk.com) account
- A [Supabase](https://supabase.com) account
- (Optional) Automation service (n8n, Zapier, or custom scripts) for data scraping

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Clerk

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Create a new application
3. Copy your **Publishable Key**
4. Add it to your `.env.local` file (see below)

### 3. Set Up Supabase

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project
3. Go to **Settings** → **API**
4. Copy your **Project URL** and **anon/public key**
5. Go to **Settings** → **API** → **Service Role** (keep this secret!)
6. Copy your **Service Role Key** (needed for webhook)
7. Add all keys to your `.env.local` file

### 4. Create Database Tables

1. In Supabase Dashboard, go to **SQL Editor**
2. Open the `supabase-schema.sql` file from this project
3. Copy and paste the entire SQL into the SQL Editor
4. Click **Run** to create all tables and policies

### 5. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...

# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Supabase Service Role Key (for webhook server only)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Webhook Secret (optional, for webhook security)
WEBHOOK_SECRET=your-random-secret-key-here

# Import API Key (optional, for import endpoints)
IMPORT_API_KEY=your-api-key-here

# Gemini API (for news feature)
GEMINI_API_KEY=AIzaSy...
```

### 6. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 7. (Optional) Run the Data Ingestion Server

For importing data via API/webhooks, start the server in a separate terminal:

```bash
npm run server
```

The server provides multiple endpoints:
- `POST /api/webhook` - Generic webhook (works with any service)
- `POST /api/import/json` - JSON import
- `POST /api/import/csv` - CSV file import
- `POST /api/batch` - Batch import

See [DATA_INGESTION.md](./DATA_INGESTION.md) for detailed integration guides.

## Data Ingestion Options

You can import jobs and freelancer profiles using:

1. **Webhook API** - Works with n8n, Zapier, or any automation service
2. **JSON/CSV Import** - Direct API endpoints with authentication
3. **Manual Import** - Built-in UI component in the app
4. **Batch Import** - Import multiple items at once

See [DATA_INGESTION.md](./DATA_INGESTION.md) for complete documentation and examples.

## Project Structure

```
freelancematch/
├── api/                 # API endpoints and webhook handlers
├── components/          # React components
├── lib/                 # Utilities (Supabase client, database functions)
├── services/            # External service integrations
├── supabase-schema.sql  # Database schema
├── server.js            # Express server for webhooks
└── App.tsx              # Main application component
```

## Database Schema

The app uses the following main tables:

- `user_profiles` - User account information
- `profile_cards` - Job postings and freelancer profiles (imported via API/webhooks)
- `swipes` - User swipe actions
- `matches` - Matched connections
- `messages` - Chat messages between matches

## Deployment

### Frontend (Vercel/Netlify)

1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Add environment variables in your hosting platform

### Webhook Server (Railway/Render/Fly.io)

1. Deploy `server.js` as a Node.js service
2. Set environment variables (especially `SUPABASE_SERVICE_ROLE_KEY`)
3. Update Make.com webhook URL to point to your deployed server

## Troubleshooting

### "Clerk publishable key not found"
- Make sure `VITE_CLERK_PUBLISHABLE_KEY` is set in `.env.local`
- Restart the dev server after adding env variables

### "Supabase credentials not found"
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set
- Check that your Supabase project is active

### Database errors
- Ensure you've run the SQL schema in Supabase
- Check Row Level Security (RLS) policies are enabled
- Verify your user is authenticated via Clerk

### Webhook not working
- Check that the webhook server is running
- Verify `SUPABASE_SERVICE_ROLE_KEY` is set (not anon key)
- Check webhook secret matches in Make.com and server

## License

MIT
