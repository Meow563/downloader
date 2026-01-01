// Serverless function handler for Make.com webhook
// This should be deployed as a serverless function (Vercel, Netlify, etc.)
// For local development, you can use a simple Express server

import { supabase } from '../lib/supabase';
import { MakeWebhookPayload } from './webhook';

export default async function handler(req: Request): Promise<Response> {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    // Verify webhook secret (add your Make.com webhook secret)
    const webhookSecret = req.headers.get('x-webhook-secret');
    const expectedSecret = process.env.MAKE_WEBHOOK_SECRET;
    
    if (expectedSecret && webhookSecret !== expectedSecret) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const payload: MakeWebhookPayload = await req.json();

    // Validate payload
    if (!payload.type || !payload.title || !payload.description) {
      return new Response(JSON.stringify({ error: 'Invalid payload' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Transform and insert into Supabase
    const profileCard = {
      id: `make_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: payload.type,
      title: payload.title,
      subtitle: payload.subtitle || '',
      description: payload.description,
      image: payload.image || `https://picsum.photos/400/600?random=${Date.now()}`,
      tags: payload.tags || [],
      rate_or_budget: payload.rateOrBudget || 'N/A',
      location: payload.location || 'Remote',
      created_at: new Date().toISOString(),
      source: 'make.com',
      metadata: payload.metadata || {}
    };

    const { data, error } = await supabase
      .from('profile_cards')
      .insert(profileCard)
      .select()
      .single();

    if (error) {
      console.error('Error inserting profile card:', error);
      return new Response(JSON.stringify({ error: 'Database error', details: error.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error', details: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

