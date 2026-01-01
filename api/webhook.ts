// This file will be used as an API endpoint for Make.com webhooks
// In a production setup, this would be a serverless function or API route

export interface MakeWebhookPayload {
  type: 'JOB' | 'FREELANCER';
  title: string;
  subtitle: string;
  description: string;
  image: string;
  tags: string[];
  rateOrBudget: string;
  location: string;
  metadata?: Record<string, any>;
}

// This function should be called from a serverless function or API route
// For Vite, we'll create a simple endpoint that can be proxied or used with a backend
export const handleMakeWebhook = async (payload: MakeWebhookPayload) => {
  // In production, this would:
  // 1. Validate the webhook signature/authentication
  // 2. Transform the Make.com data to match our ProfileCard schema
  // 3. Insert into Supabase
  
  const profileCard = {
    id: `make_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: payload.type,
    title: payload.title,
    subtitle: payload.subtitle,
    description: payload.description,
    image: payload.image || `https://picsum.photos/400/600?random=${Date.now()}`,
    tags: payload.tags || [],
    rateOrBudget: payload.rateOrBudget || 'N/A',
    location: payload.location || 'Remote',
    created_at: new Date().toISOString(),
    source: 'make.com',
    metadata: payload.metadata || {}
  };

  // This would call Supabase in a serverless function
  // For now, return the transformed data
  return profileCard;
};

