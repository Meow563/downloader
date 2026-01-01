# 🚀 Get Started - Step-by-Step Guide

Follow these steps in order to get your app running:

## Step 1: Set Up Clerk Authentication (5 minutes)

1. **Create Clerk Account**
   - Go to https://clerk.com
   - Sign up for free account
   - Click "Create Application"
   - Choose a name (e.g., "FreelanceMatch")

2. **Get Your Publishable Key**
   - In Clerk Dashboard, go to **API Keys**
   - Copy the **Publishable Key** (starts with `pk_test_` or `pk_live_`)
   - Save it somewhere safe

3. **Configure Authentication Methods** (Optional)
   - Go to **User & Authentication** → **Email, Phone, Username**
   - Enable the sign-in methods you want (Email is recommended)

---

## Step 2: Set Up Supabase Database (10 minutes)

1. **Create Supabase Account**
   - Go to https://supabase.com
   - Sign up for free account
   - Click "New Project"
   - Choose organization, name your project, set password
   - Wait for project to be created (2-3 minutes)

2. **Get Your Supabase Credentials**
   - Go to **Settings** → **API**
   - Copy these values:
     - **Project URL** (e.g., `https://xxxxx.supabase.co`)
     - **anon public key** (long JWT token)
     - **service_role key** (scroll down, keep this SECRET!)

3. **Set Up Database Tables**
   - Go to **SQL Editor** in Supabase Dashboard
   - Click **New Query**
   - Open `supabase-schema.sql` file from this project
   - Copy ALL the SQL code
   - Paste into SQL Editor
   - Click **Run** (or press Ctrl+Enter)
   - You should see "Success. No rows returned"

---

## Step 3: Configure Environment Variables (2 minutes)

1. **Create `.env.local` file**
   - In your project root, create a file named `.env.local`
   - Copy the template below and fill in your values

2. **Add Your Credentials**
   ```env
   # Clerk Authentication
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE

   # Supabase
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.YOUR_KEY_HERE
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.YOUR_SERVICE_KEY_HERE

   # Webhook/Import Security (optional but recommended)
   WEBHOOK_SECRET=your-random-secret-here
   IMPORT_API_KEY=your-api-key-here

   # Gemini API (you already have this)
   GEMINI_API_KEY=AIzaSyCC4HicokKVwsalWnupqvUbsD27xprsIMk
   ```

3. **Generate Random Secrets** (optional)
   - For `WEBHOOK_SECRET` and `IMPORT_API_KEY`, use any random string
   - Or generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

---

## Step 4: Install Dependencies & Run (2 minutes)

1. **Install packages** (if not already done)
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   - Go to http://localhost:3000
   - You should see the login screen!

---

## Step 5: Test the App (5 minutes)

1. **Sign Up**
   - Click "Sign Up" on the login screen
   - Create an account with your email
   - Verify your email (check inbox)

2. **First Login**
   - Sign in with your credentials
   - You'll be taken to the app (might be empty at first)

3. **Test Features**
   - Try swiping (you'll see "That's everyone!" since no data yet)
   - Check Profile tab
   - Explore the UI

---

## Step 6: Add Some Test Data (Optional)

You have several options:

### Option A: Use the API (Recommended)
```bash
# Start the server in a new terminal
npm run server

# In another terminal, send test data
curl -X POST http://localhost:3001/api/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "type": "JOB",
    "title": "Senior React Developer",
    "subtitle": "Tech Startup Inc",
    "description": "Looking for an experienced React developer to join our team. Must have 5+ years experience.",
    "tags": ["React", "TypeScript", "Node.js"],
    "rateOrBudget": "$80/hr",
    "location": "Remote"
  }'
```

### Option B: Use Supabase Dashboard
1. Go to Supabase → **Table Editor**
2. Select `profile_cards` table
3. Click **Insert** → **Insert row**
4. Fill in the fields manually

### Option C: Use the UI (if you add ImportData component)
- Add the component to Profile page
- Paste JSON data directly

---

## Step 7: (Optional) Set Up Data Scraping

Choose one of these:

1. **n8n** (Free, self-hosted)
   - Install n8n: https://n8n.io
   - Create workflow with webhook trigger
   - Point to: `http://your-server.com/api/webhook`

2. **Zapier** (Paid, but easy)
   - Create Zap with webhook action
   - Use: `POST /api/webhook` endpoint

3. **Custom Script**
   - Use Python/Node.js to scrape data
   - Send to webhook endpoint
   - See `DATA_INGESTION.md` for examples

---

## ✅ Checklist

- [ ] Clerk account created and publishable key obtained
- [ ] Supabase project created and credentials obtained
- [ ] Database schema run successfully
- [ ] `.env.local` file created with all credentials
- [ ] App runs without errors (`npm run dev`)
- [ ] Can sign up and log in
- [ ] Test data added (optional)

---

## 🆘 Troubleshooting

### "Clerk publishable key not found"
- Check `.env.local` exists and has `VITE_CLERK_PUBLISHABLE_KEY`
- Restart dev server after adding env vars

### "Supabase credentials not found"
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`
- Make sure no typos in variable names

### "Database error" or "Table doesn't exist"
- Go to Supabase SQL Editor
- Run `supabase-schema.sql` again
- Check that all tables were created (Table Editor → see list of tables)

### Can't sign up/login
- Check Clerk dashboard → make sure app is active
- Verify publishable key is correct
- Check browser console for errors

### No data showing
- Add test data using one of the methods above
- Check Supabase Table Editor to see if data exists
- Refresh the app

---

## 🎯 Next Steps After Setup

1. **Customize the UI** - Update colors, branding, etc.
2. **Add more features** - Enhance matching algorithm, add filters
3. **Set up production** - Deploy to Vercel/Netlify
4. **Configure data source** - Set up your scraping workflow
5. **Add real-time features** - Use Supabase real-time subscriptions

---

## 📚 Documentation

- **Full README**: See `README.md`
- **Data Ingestion**: See `DATA_INGESTION.md`
- **Quick Setup**: See `SETUP.md`

---

**Need Help?** Check the troubleshooting section or review the error messages in your browser console and terminal.

