import { ProfileCard, UserRole } from './types';

export const MOCK_FREELANCERS: ProfileCard[] = [
  {
    id: 'f1',
    type: 'FREELANCER',
    title: 'Sarah Jenkins',
    subtitle: 'Senior UI/UX Designer',
    description: 'Specializing in clean, minimalist mobile app designs. 7+ years of experience with Figma and React.',
    image: 'https://picsum.photos/400/600?random=1',
    tags: ['Figma', 'React', 'Mobile Design'],
    rateOrBudget: '$85/hr',
    location: 'Remote (US)',
  },
  {
    id: 'f2',
    type: 'FREELANCER',
    title: 'David Chen',
    subtitle: 'Full Stack Developer',
    description: 'Expert in Next.js, Node.js, and Postgres. I build scalable SaaS platforms from scratch.',
    image: 'https://picsum.photos/400/600?random=2',
    tags: ['Next.js', 'PostgreSQL', 'TypeScript'],
    rateOrBudget: '$110/hr',
    location: 'San Francisco, CA',
  },
  {
    id: 'f3',
    type: 'FREELANCER',
    title: 'Elena Rodriguez',
    subtitle: 'AI Engineer',
    description: 'LLM integration specialist. I help companies build custom RAG pipelines and AI agents.',
    image: 'https://picsum.photos/400/600?random=3',
    tags: ['Python', 'LangChain', 'OpenAI'],
    rateOrBudget: '$150/hr',
    location: 'Remote (EU)',
  },
];

export const MOCK_JOBS: ProfileCard[] = [
  {
    id: 'j1',
    type: 'JOB',
    title: 'E-commerce Redesign',
    subtitle: 'TechNova Inc.',
    description: 'Looking for a senior designer to overhaul our Shopify Plus store. Must have luxury fashion experience.',
    image: 'https://picsum.photos/400/600?random=10',
    tags: ['Shopify', 'UI Design', 'Luxury'],
    rateOrBudget: '$5k - $8k',
    location: 'Remote',
  },
  {
    id: 'j2',
    type: 'JOB',
    title: 'SaaS MVP Development',
    subtitle: 'GreenLeaf Startups',
    description: 'Need a full-stack dev to build an MVP for a sustainable energy tracking dashboard.',
    image: 'https://picsum.photos/400/600?random=11',
    tags: ['React', 'Node', 'MVP'],
    rateOrBudget: '$10k Fixed',
    location: 'New York, NY',
  },
  {
    id: 'j3',
    type: 'JOB',
    title: 'AI Chatbot Integration',
    subtitle: 'SupportFlow',
    description: 'Integrate a custom support bot into our existing Intercom setup using vector databases.',
    image: 'https://picsum.photos/400/600?random=12',
    tags: ['AI', 'Vector DB', 'Python'],
    rateOrBudget: '$120/hr',
    location: 'Remote',
  },
];

export const APP_NAME = "FreelanceMatch";
export const AI_NEWS_KEYWORDS = "artificial intelligence OR machine learning OR llm";