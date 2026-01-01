import { NewsArticle } from '../types';

// In a real app, use: https://newsapi.org/v2/everything?q=AI&apiKey=YOUR_KEY
// For this demo, we mock it to ensure the UI works without an API key.

export const fetchAINews = async (): Promise<NewsArticle[]> => {
  // Simulating network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  return [
    {
      title: "OpenAI Releases GPT-5 Developer Preview",
      description: "The latest model promises significantly improved reasoning capabilities and multimodal native support.",
      url: "#",
      urlToImage: "https://picsum.photos/600/300?random=100",
      source: { name: "TechCrunch" },
      publishedAt: new Date().toISOString()
    },
    {
      title: "Google DeepMind's New Robotics Model",
      description: "How Gemini is being integrated into physical robots for general purpose household tasks.",
      url: "#",
      urlToImage: "https://picsum.photos/600/300?random=101",
      source: { name: "The Verge" },
      publishedAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      title: "AI Regulation: New EU Act Guidelines",
      description: "What freelancers and agencies need to know about the upcoming compliance requirements.",
      url: "#",
      urlToImage: "https://picsum.photos/600/300?random=102",
      source: { name: "Wired" },
      publishedAt: new Date(Date.now() - 172800000).toISOString()
    },
    {
      title: "Midjourney v7 Alpha Testing Begins",
      description: "Photorealism reaches new heights with improved text rendering and composition controls.",
      url: "#",
      urlToImage: "https://picsum.photos/600/300?random=103",
      source: { name: "Ars Technica" },
      publishedAt: new Date(Date.now() - 200000000).toISOString()
    }
  ];
};