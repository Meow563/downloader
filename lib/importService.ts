// Client-side import service for manual data import
import { supabase } from './supabase';
import { ProfileCard } from '../types';

export const importProfileCards = async (items: Partial<ProfileCard>[]): Promise<{ success: number; errors: any[] }> => {
  const results = { success: 0, errors: [] };

  for (const item of items) {
    if (!item.type || !item.title || !item.description) {
      results.errors.push({ item, error: 'Missing required fields: type, title, description' });
      continue;
    }

    try {
      const profileCard = {
        id: item.id || `manual_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: item.type,
        title: item.title,
        subtitle: item.subtitle || '',
        description: item.description,
        image: item.image || `https://picsum.photos/400/600?random=${Date.now()}`,
        tags: item.tags || [],
        rate_or_budget: item.rateOrBudget || 'N/A',
        location: item.location || 'Remote',
        source: 'manual-import',
        metadata: {}
      };

      const { error } = await supabase
        .from('profile_cards')
        .insert(profileCard);

      if (error) throw error;
      results.success++;
    } catch (error: any) {
      results.errors.push({ item, error: error.message });
    }
  }

  return results;
};

export const parseCSV = (csvText: string): Partial<ProfileCard>[] => {
  const lines = csvText.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const items: Partial<ProfileCard>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const item: any = {};

    headers.forEach((header, index) => {
      const value = values[index];
      if (header.includes('type')) item.type = value;
      else if (header.includes('title') || header.includes('name')) item.title = value;
      else if (header.includes('subtitle') || header.includes('company')) item.subtitle = value;
      else if (header.includes('description')) item.description = value;
      else if (header.includes('image') || header.includes('photo')) item.image = value;
      else if (header.includes('tag')) item.tags = value ? value.split(',').map(t => t.trim()) : [];
      else if (header.includes('rate') || header.includes('budget')) item.rateOrBudget = value;
      else if (header.includes('location')) item.location = value;
    });

    if (item.type && item.title && item.description) {
      items.push(item);
    }
  }

  return items;
};

