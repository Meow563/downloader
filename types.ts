export enum UserRole {
  FREELANCER = 'FREELANCER',
  CLIENT = 'CLIENT',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export interface Skill {
  id: string;
  name: string;
}

export interface ProfileCard {
  id: string;
  type: 'JOB' | 'FREELANCER';
  title: string; // Job Title or Freelancer Name
  subtitle: string; // Company Name or Freelancer Title
  description: string;
  image: string;
  tags: string[];
  rateOrBudget: string;
  location: string;
}

export interface Match {
  id: string;
  matchedWith: {
    id: string;
    name: string;
    avatar: string;
  };
  lastMessage?: string;
  timestamp: string;
}

export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  source: {
    name: string;
  };
  publishedAt: string;
}

export type SwipeDirection = 'left' | 'right' | 'super';

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
}