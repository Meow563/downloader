# Data Ingestion Options

This app supports multiple ways to import jobs and freelancer profiles. Choose the method that works best for your workflow.

## 🎯 Available Options

### 1. **Generic Webhook API** (Recommended)
Works with **any automation service** (n8n, Zapier, custom scripts, etc.)

**Endpoint:** `POST /api/webhook`

**Authentication:** Optional `x-webhook-secret` header (set `WEBHOOK_SECRET` in `.env.local`)

**Example:**
```bash
curl -X POST http://localhost:3001/api/webhook \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: your-secret" \
  -d '{
    "type": "JOB",
    "title": "Senior React Developer",
    "subtitle": "Tech Corp",
    "description": "Looking for an experienced React developer...",
    "tags": ["React", "TypeScript"],
    "rateOrBudget": "$80/hr",
    "location": "Remote"
  }'
```

**Batch Import:**
```bash
curl -X POST http://localhost:3001/api/webhook \
  -H "Content-Type: application/json" \
  -d '[
    { "type": "JOB", "title": "Job 1", ... },
    { "type": "JOB", "title": "Job 2", ... }
  ]'
```

---

### 2. **JSON Import API**
Direct JSON import with API key authentication

**Endpoint:** `POST /api/import/json`

**Authentication:** `x-api-key` header (set `IMPORT_API_KEY` in `.env.local`)

**Example:**
```bash
curl -X POST http://localhost:3001/api/import/json \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{
    "type": "FREELANCER",
    "title": "John Doe",
    "subtitle": "Full Stack Developer",
    "description": "10+ years experience...",
    "tags": ["Node.js", "React"],
    "rateOrBudget": "$100/hr",
    "location": "San Francisco, CA"
  }'
```

---

### 3. **CSV Import API**
Import data from CSV files

**Endpoint:** `POST /api/import/csv`

**Authentication:** `x-api-key` header

**CSV Format:**
```csv
type,title,subtitle,description,tags,rateOrBudget,location
JOB,Web Developer,Acme Corp,Looking for developer,"React,Node.js",$50/hr,Remote
FREELANCER,Jane Smith,UI Designer,Expert in Figma,"Figma,Design",$75/hr,New York
```

**Example:**
```bash
curl -X POST http://localhost:3001/api/import/csv \
  -H "x-api-key: your-api-key" \
  -F "file=@data.csv"
```

---

### 4. **Batch Import API**
Import multiple items at once

**Endpoint:** `POST /api/batch`

**Authentication:** `x-api-key` header

**Example:**
```bash
curl -X POST http://localhost:3001/api/batch \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{
    "items": [
      { "type": "JOB", "title": "Job 1", ... },
      { "type": "JOB", "title": "Job 2", ... }
    ]
  }'
```

---

### 5. **Manual Import (UI)**
Use the built-in import component in the app

1. Navigate to Profile tab
2. Scroll to "Import Data" section
3. Paste JSON/CSV or upload a file
4. Click Import

---

## 🔧 Setup

### Environment Variables

Add to `.env.local`:

```env
# Webhook authentication (optional)
WEBHOOK_SECRET=your-webhook-secret-here

# Import API authentication (optional)
IMPORT_API_KEY=your-api-key-here

# Supabase (required)
VITE_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### Start the Server

```bash
npm run server
```

Server runs on `http://localhost:3001`

---

## 📋 Data Format

All methods accept the same data structure:

```typescript
{
  type: "JOB" | "FREELANCER",  // Required
  title: string,                // Required
  subtitle?: string,            // Optional (company name or freelancer title)
  description: string,          // Required
  image?: string,               // Optional (image URL)
  tags?: string[],              // Optional (array of tags)
  rateOrBudget?: string,        // Optional (e.g., "$50/hr" or "$5000")
  location?: string,            // Optional (defaults to "Remote")
  metadata?: object             // Optional (any additional data)
}
```

---

## 🔗 Integration Examples

### n8n Workflow
1. Create a webhook trigger in n8n
2. Add HTTP Request node
3. Set method to POST
4. URL: `http://your-server.com/api/webhook`
5. Add header: `x-webhook-secret: your-secret`
6. Send data in request body

### Zapier
1. Create a new Zap
2. Add "Webhooks by Zapier" → "POST" action
3. URL: `http://your-server.com/api/webhook`
4. Add custom header: `x-webhook-secret`
5. Map your data fields

### Python Script
```python
import requests

data = {
    "type": "JOB",
    "title": "Python Developer",
    "description": "Looking for Python expert...",
    "tags": ["Python", "Django"],
    "rateOrBudget": "$60/hr",
    "location": "Remote"
}

response = requests.post(
    "http://localhost:3001/api/webhook",
    json=data,
    headers={"x-webhook-secret": "your-secret"}
)
print(response.json())
```

### Node.js Script
```javascript
const axios = require('axios');

const data = {
  type: "FREELANCER",
  title: "Sarah Johnson",
  subtitle: "UI/UX Designer",
  description: "Expert designer with 8 years experience...",
  tags: ["Figma", "Sketch"],
  rateOrBudget: "$90/hr",
  location: "Remote"
};

axios.post('http://localhost:3001/api/webhook', data, {
  headers: { 'x-webhook-secret': 'your-secret' }
}).then(res => console.log(res.data));
```

---

## 🚀 Production Deployment

### Deploy Server
- **Railway**: Connect GitHub repo, set env vars, deploy
- **Render**: Create Web Service, set env vars, deploy
- **Fly.io**: `fly launch`, set secrets, deploy
- **Vercel/Netlify**: Use serverless functions (see `api/webhook-handler.ts`)

### Update Webhook URLs
After deployment, update your automation service to use:
- `https://your-domain.com/api/webhook`
- `https://your-domain.com/api/import/json`
- etc.

---

## 🔒 Security Notes

1. **Always use authentication** in production (API keys or webhook secrets)
2. **Use HTTPS** for all endpoints
3. **Validate data** before processing
4. **Rate limit** your endpoints to prevent abuse
5. **Monitor logs** for suspicious activity

---

## ❓ Troubleshooting

**"Unauthorized" error:**
- Check that your API key/webhook secret matches `.env.local`
- Verify headers are set correctly

**"Invalid payload" error:**
- Ensure `type`, `title`, and `description` are provided
- Check JSON format is valid

**Database errors:**
- Verify Supabase credentials are correct
- Check that database schema is set up (run `supabase-schema.sql`)
- Ensure service role key has proper permissions

