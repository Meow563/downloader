// Express server for data ingestion
// Supports: Generic webhooks, CSV/JSON import, and direct API integrations
// Run with: npm run server

import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import multer from 'multer';
import csv from 'csv-parser';
import { Readable } from 'stream';

dotenv.config({ path: '.env.local' });

const app = express();
const PORT = process.env.PORT || 3001;
const upload = multer({ storage: multer.memoryStorage() });

// Supabase client with service role key
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  console.error('❌ Missing VITE_SUPABASE_URL in .env.local');
  console.error('⚠️  Webhook server cannot start without Supabase credentials');
  process.exit(1);
}

if (!supabaseServiceKey) {
  console.warn('⚠️  SUPABASE_SERVICE_ROLE_KEY not set. Webhook endpoints will not work.');
  console.warn('💡 Get it from: Supabase Dashboard → Settings → API → Service Role');
  console.warn('💡 Add it to .env.local to enable webhook functionality');
}

// Only create Supabase client if we have the service key
const supabase = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

app.use(cors());
app.use(express.json());

// Helper function to insert profile card
const insertProfileCard = async (cardData) => {
  if (!supabase) {
    throw new Error('Supabase service role key not configured. Cannot insert data.');
  }
  const profileCard = {
    id: cardData.id || `import_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: cardData.type,
    title: cardData.title,
    subtitle: cardData.subtitle || '',
    description: cardData.description,
    image: cardData.image || `https://picsum.photos/400/600?random=${Date.now()}`,
    tags: Array.isArray(cardData.tags) ? cardData.tags : (cardData.tags ? cardData.tags.split(',').map(t => t.trim()) : []),
    rate_or_budget: cardData.rateOrBudget || cardData.rate_or_budget || 'N/A',
    location: cardData.location || 'Remote',
    source: cardData.source || 'api',
    metadata: cardData.metadata || {}
  };

  const { data, error } = await supabase
    .from('profile_cards')
    .insert(profileCard)
    .select()
    .single();

  if (error) {
    console.error('Error inserting profile card:', error);
    throw error;
  }

  return data;
};

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', endpoints: ['/api/webhook', '/api/import/json', '/api/import/csv', '/api/batch'] });
});

// ============================================
// OPTION 1: Generic Webhook (works with any service)
// ============================================
app.post('/api/webhook', async (req, res) => {
  try {
    // Verify webhook secret (optional but recommended)
    const webhookSecret = req.headers['x-webhook-secret'] || req.headers['authorization'];
    const expectedSecret = process.env.WEBHOOK_SECRET;
    
    if (expectedSecret && webhookSecret !== `Bearer ${expectedSecret}` && webhookSecret !== expectedSecret) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const payload = req.body;

    // Support both single object and array
    const items = Array.isArray(payload) ? payload : [payload];

    const results = [];
    for (const item of items) {
      if (!item.type || !item.title || !item.description) {
        continue; // Skip invalid items
      }
      try {
        const result = await insertProfileCard(item);
        results.push(result);
      } catch (error) {
        results.push({ error: error.message, item });
      }
    }

    res.json({ success: true, created: results.length, results });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ============================================
// OPTION 2: JSON Import Endpoint
// ============================================
app.post('/api/import/json', async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'];
    const expectedKey = process.env.IMPORT_API_KEY;

    if (expectedKey && apiKey !== expectedKey) {
      return res.status(401).json({ error: 'Unauthorized. Provide valid x-api-key header.' });
    }

    const data = req.body;
    const items = Array.isArray(data) ? data : [data];

    const results = [];
    for (const item of items) {
      if (!item.type || !item.title || !item.description) {
        results.push({ error: 'Missing required fields: type, title, description', item });
        continue;
      }
      try {
        const result = await insertProfileCard(item);
        results.push({ success: true, id: result.id });
      } catch (error) {
        results.push({ error: error.message, item });
      }
    }

    res.json({ success: true, imported: results.filter(r => r.success).length, total: items.length, results });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ============================================
// OPTION 3: CSV Import Endpoint
// ============================================
app.post('/api/import/csv', upload.single('file'), async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'];
    const expectedKey = process.env.IMPORT_API_KEY;

    if (expectedKey && apiKey !== expectedKey) {
      return res.status(401).json({ error: 'Unauthorized. Provide valid x-api-key header.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Send CSV file with key "file"' });
    }

    const results = [];
    const stream = Readable.from(req.file.buffer.toString());

    await new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on('data', async (row) => {
          // Map CSV columns to our schema
          const item = {
            type: row.type || row.Type,
            title: row.title || row.Title || row.name || row.Name,
            subtitle: row.subtitle || row.Subtitle || row.company || row.Company,
            description: row.description || row.Description,
            image: row.image || row.Image || row.photo || row.Photo,
            tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
            rateOrBudget: row.rate || row.Rate || row.budget || row.Budget || row.rateOrBudget,
            location: row.location || row.Location || 'Remote',
            source: 'csv-import'
          };

          if (item.type && item.title && item.description) {
            try {
              const result = await insertProfileCard(item);
              results.push({ success: true, id: result.id });
            } catch (error) {
              results.push({ error: error.message, row });
            }
          }
        })
        .on('end', resolve)
        .on('error', reject);
    });

    res.json({ success: true, imported: results.filter(r => r.success).length, total: results.length, results });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ============================================
// OPTION 4: Batch Import (multiple items)
// ============================================
app.post('/api/batch', async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'];
    const expectedKey = process.env.IMPORT_API_KEY;

    if (expectedKey && apiKey !== expectedKey) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'Expected array of items in "items" field' });
    }

    const results = [];
    for (const item of items) {
      if (!item.type || !item.title || !item.description) {
        results.push({ error: 'Missing required fields', item });
        continue;
      }
      try {
        const result = await insertProfileCard(item);
        results.push({ success: true, id: result.id });
      } catch (error) {
        results.push({ error: error.message, item });
      }
    }

    res.json({ success: true, imported: results.filter(r => r.success).length, total: items.length, results });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Data ingestion server running on http://localhost:${PORT}`);
  console.log(`\n📡 Available endpoints:`);
  console.log(`   POST /api/webhook          - Generic webhook (any service)`);
  console.log(`   POST /api/import/json      - JSON import`);
  console.log(`   POST /api/import/csv       - CSV file import`);
  console.log(`   POST /api/batch            - Batch import`);
  console.log(`\n💡 Use x-api-key header for import endpoints (set IMPORT_API_KEY in .env.local)`);
  console.log(`💡 Use x-webhook-secret header for webhook (set WEBHOOK_SECRET in .env.local)`);
});
