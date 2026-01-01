import { supabase } from './supabase';
import { ProfileCard, Match, UserRole, User } from '../types';

// Profile Cards (Jobs/Freelancers)
export const getProfileCards = async (userId: string, role: UserRole, swipedIds: string[] = []) => {
  const cardType = role === UserRole.CLIENT ? 'FREELANCER' : 'JOB';
  
  let query = supabase
    .from('profile_cards')
    .select('*')
    .eq('type', cardType)
    .order('created_at', { ascending: false });

  // Filter out already swiped cards
  if (swipedIds.length > 0) {
    query = query.not('id', 'in', `(${swipedIds.join(',')})`);
  }

  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching profile cards:', error);
    return [];
  }
  
  // Transform snake_case to camelCase
  return (data || []).map((card: any) => ({
    id: card.id,
    type: card.type,
    title: card.title,
    subtitle: card.subtitle,
    description: card.description,
    image: card.image,
    tags: card.tags || [],
    rateOrBudget: card.rate_or_budget,
    location: card.location
  })) as ProfileCard[];
};

export const createProfileCard = async (card: ProfileCard) => {
  const { data, error } = await supabase
    .from('profile_cards')
    .insert({
      id: card.id,
      type: card.type,
      title: card.title,
      subtitle: card.subtitle,
      description: card.description,
      image: card.image,
      tags: card.tags,
      rate_or_budget: card.rateOrBudget,
      location: card.location
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error creating profile card:', error);
    return null;
  }
  
  return {
    id: data.id,
    type: data.type,
    title: data.title,
    subtitle: data.subtitle,
    description: data.description,
    image: data.image,
    tags: data.tags,
    rateOrBudget: data.rate_or_budget,
    location: data.location
  } as ProfileCard;
};

// Swipes
export const recordSwipe = async (userId: string, cardId: string, direction: 'left' | 'right' | 'super') => {
  if (!userId || !cardId) return false;
  
  const { data, error } = await supabase
    .from('swipes')
    .insert({
      user_id: userId,
      card_id: cardId,
      direction,
      created_at: new Date().toISOString()
    });
  
  if (error) {
    console.error('Error recording swipe:', error);
    return false;
  }
  
  return true;
};

export const getSwipedIds = async (userId: string): Promise<string[]> => {
  if (!userId) return [];
  
  const { data, error } = await supabase
    .from('swipes')
    .select('card_id')
    .eq('user_id', userId);
  
  if (error) {
    console.error('Error fetching swiped IDs:', error);
    return [];
  }
  
  return (data || []).map(s => s.card_id);
};

// Matches
export const getMatches = async (userId: string): Promise<Match[]> => {
  if (!userId) return [];
  
  const { data, error } = await supabase
    .from('matches')
    .select(`
      *,
      matched_profile:profile_cards(*)
    `)
    .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching matches:', error);
    return [];
  }
  
  return (data || []).map((match: any) => ({
    id: match.id,
    matchedWith: {
      id: match.matched_profile?.id || match.matched_card_id,
      name: match.matched_profile?.title || 'Unknown',
      avatar: match.matched_profile?.image || ''
    },
    lastMessage: match.last_message || '',
    timestamp: match.created_at
  })) as Match[];
};

export const createMatch = async (userId: string, matchedCardId: string, matchedUserId?: string) => {
  const { data, error } = await supabase
    .from('matches')
    .insert({
      user_id_1: userId,
      user_id_2: matchedUserId || null,
      matched_card_id: matchedCardId,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error creating match:', error);
    return null;
  }
  
  return data;
};

// Messages
export const getMessages = async (matchId: string, currentUserId?: string) => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('match_id', matchId)
    .order('created_at', { ascending: true });
  
  if (error) {
    console.error('Error fetching messages:', error);
    return [];
  }
  
  return (data || []).map(msg => ({
    text: msg.text,
    isMe: currentUserId ? msg.sender_id === currentUserId : false,
    timestamp: msg.created_at
  }));
};

export const sendMessage = async (matchId: string, userId: string, text: string) => {
  if (!matchId || !userId || !text.trim()) return null;
  
  // Verify user is part of this match
  const { data: matchData } = await supabase
    .from('matches')
    .select('*')
    .eq('id', matchId)
    .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`)
    .single();
  
  if (!matchData) {
    console.error('User not authorized for this match');
    return null;
  }
  
  const { data, error } = await supabase
    .from('messages')
    .insert({
      match_id: matchId,
      sender_id: userId,
      text,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error sending message:', error);
    return null;
  }
  
  return data;
};

// User Profile
export const getUserProfile = async (userId: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
  
  return {
    id: data.user_id,
    name: data.name,
    email: data.email,
    role: data.role,
    avatar: data.avatar || `https://picsum.photos/seed/${data.user_id}/200`
  } as User;
};

export const updateUserProfile = async (userId: string, updates: { name?: string; bio?: string; avatar?: string }) => {
  const { data, error } = await supabase
    .from('user_profiles')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating user profile:', error);
    return null;
  }
  
  return data;
};

