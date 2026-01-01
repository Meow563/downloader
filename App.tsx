import React, { useState, useEffect, useRef } from 'react';
import { useUser, useAuth, SignInButton, SignUpButton, UserButton } from '@clerk/clerk-react';
import { UserRole, ProfileCard, SwipeDirection, Match, NewsArticle, User } from './types';
import { fetchAINews } from './services/newsService';
import Navigation from './components/Navigation';
import SwipeCard from './components/SwipeCard';
import MatchModal from './components/MatchModal';
import { Check, X, Search, ExternalLink, Send, Star, RotateCcw, Briefcase, ChevronRight, Bell, Edit2, Save, LogOut } from 'lucide-react';
import * as db from './lib/database';
import { supabase } from './lib/supabase';

const MOCK_RESPONSES = [
  "That sounds interesting! Tell me more about the project scope.",
  "I'm available starting next week. Does that work for you?",
  "I have extensive experience with that tech stack.",
  "Great! Let's schedule a call to discuss details.",
  "Thanks for connecting! I love your work/company.",
  "What is the budget range you are considering?"
];

const App: React.FC = () => {
  // -- Clerk Auth --
  const { isSignedIn, userId } = useAuth();
  const { user: clerkUser } = useUser();
  
  // -- Global State --
  const [view, setView] = useState<'auth' | 'onboarding' | 'app'>('auth');
  const [currentTab, setCurrentTab] = useState('swipe');
  
  // -- Auth State --
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // -- Swipe State --
  const [cards, setCards] = useState<ProfileCard[]>([]);
  const [lastDirection, setLastDirection] = useState<SwipeDirection | null>(null);
  const [matchedProfile, setMatchedProfile] = useState<ProfileCard | null>(null);
  
  // -- Data State --
  const [matches, setMatches] = useState<Match[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  
  // -- Chat State --
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, {text: string, isMe: boolean}[]>>({});
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // -- Profile Edit State --
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', bio: '' });

  // 1. Initialize user profile from Clerk
  useEffect(() => {
    const initializeUser = async () => {
      if (!isSignedIn || !userId || !clerkUser) {
        setLoading(false);
        setView('auth');
        return;
      }

      try {
        // Check if user profile exists in Supabase
        let userProfile = await db.getUserProfile(userId);
        
        if (!userProfile) {
          // Create new user profile
          const newProfile = {
            user_id: userId,
            name: clerkUser.fullName || clerkUser.firstName || clerkUser.emailAddresses[0]?.emailAddress || 'User',
            email: clerkUser.emailAddresses[0]?.emailAddress || '',
            role: UserRole.FREELANCER, // Default, can be changed in onboarding
            avatar: clerkUser.imageUrl || `https://picsum.photos/seed/${userId}/200`,
            bio: ''
          };

          const { data, error } = await supabase
            .from('user_profiles')
            .insert(newProfile)
            .select()
            .single();

          if (error) throw error;

          userProfile = {
            id: data.user_id,
            name: data.name,
            email: data.email,
            role: data.role as UserRole,
            avatar: data.avatar || `https://picsum.photos/seed/${userId}/200`
          } as User;
        }

        setUser(userProfile);
        setEditForm({ 
          name: userProfile.name, 
          bio: (await supabase.from('user_profiles').select('bio').eq('user_id', userId).single()).data?.bio || '' 
        });
        setView('app');
      } catch (error) {
        console.error('Error initializing user:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeUser();
  }, [isSignedIn, userId, clerkUser]);

  // 2. Load matches from Supabase
  useEffect(() => {
    const loadMatches = async () => {
      if (!userId) return;
      
      try {
        const userMatches = await db.getMatches(userId);
        setMatches(userMatches);
        
        // Load messages for each match
        const messagesMap: Record<string, {text: string, isMe: boolean}[]> = {};
        for (const match of userMatches) {
          const matchMessages = await db.getMessages(match.id, userId);
          messagesMap[match.id] = matchMessages.map(msg => ({
            text: msg.text,
            isMe: msg.isMe
          }));
        }
        setMessages(messagesMap);
      } catch (error) {
        console.error('Error loading matches:', error);
      }
    };

    if (userId) {
      loadMatches();
    }
  }, [userId]);

  // 3. Load profile cards from Supabase
  useEffect(() => {
    const loadCards = async () => {
      if (!userId || !user) return;
      
      try {
        const swipedIds = await db.getSwipedIds(userId);
        const profileCards = await db.getProfileCards(userId, user.role, swipedIds);
        
        // Database function already returns ProfileCard format
        setCards(profileCards);
      } catch (error) {
        console.error('Error loading cards:', error);
        // Fallback to empty array
        setCards([]);
      }
    };

    if (userId && user) {
      loadCards();
    }
  }, [userId, user]);

  // 4. Chat Auto-Reply Simulation (keep for demo)
  useEffect(() => {
    if (!activeChat || !userId) return;
    
    const chatMsgs = messages[activeChat] || [];
    if (chatMsgs.length > 0) {
      const lastMsg = chatMsgs[chatMsgs.length - 1];
      
      if (lastMsg.isMe) {
        const randomDelay = Math.floor(Math.random() * 2000) + 1000;
        const timeout = setTimeout(async () => {
          const randomResponse = MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)];
          
          // Save to database
          if (activeChat) {
            await db.sendMessage(activeChat, userId, randomResponse);
          }
          
          setMessages(prev => {
            const updatedChat = [...(prev[activeChat] || []), { text: randomResponse, isMe: false }];
            setMatches(prevMatches => 
              prevMatches.map(m => 
                m.id === activeChat ? { ...m, lastMessage: randomResponse } : m
              )
            );
            return {
              ...prev,
              [activeChat]: updatedChat
            };
          });
        }, randomDelay);

        return () => clearTimeout(timeout);
      }
    }
  }, [messages, activeChat, userId]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChat]);

  // Load News
  useEffect(() => {
    if (currentTab === 'news' && news.length === 0) {
      setNewsLoading(true);
      fetchAINews().then(data => {
        setNews(data);
        setNewsLoading(false);
      });
    }
  }, [currentTab]);

  // -- Handlers --

  const handleSwipe = async (direction: SwipeDirection) => {
    if (!userId || !user) return;
    
    setLastDirection(direction);
    const swipedCard = cards[cards.length - 1];
    
    if (swipedCard) {
      // Record swipe in database
      await db.recordSwipe(userId, swipedCard.id, direction);

      if (direction === 'right' || direction === 'super') {
        // Check for match (simplified - in production, check if other party also swiped right)
        const isMatch = Math.random() > 0.6; // 40% chance for demo
        if (isMatch) {
          setMatchedProfile(swipedCard);
          
          // Create match in database
          const newMatch = await db.createMatch(userId, swipedCard.id);
          
          if (newMatch) {
            const match: Match = {
              id: newMatch.id,
              matchedWith: {
                id: swipedCard.id,
                name: swipedCard.title,
                avatar: swipedCard.image
              },
              lastMessage: "You matched! Say hello.",
              timestamp: newMatch.created_at
            };

            setMatches(prev => [match, ...prev]);
          }
        }
      }
    }

    setTimeout(() => {
      setCards((prev) => prev.slice(0, -1));
    }, 200);
  };

  const sendMessage = async () => {
    if(!activeChat || !messageInput.trim() || !userId) return;
    
    // Save to database
    await db.sendMessage(activeChat, userId, messageInput);
    
    const newMsg = { text: messageInput, isMe: true };
    
    setMessages(prev => ({
        ...prev,
        [activeChat]: [...(prev[activeChat] || []), newMsg]
    }));
    
    setMatches(prev => prev.map(m => m.id === activeChat ? { ...m, lastMessage: messageInput } : m));
    
    setMessageInput("");
  };

  const saveProfile = async () => {
    if (!userId || !user) return;
    
    try {
      await db.updateUserProfile(userId, {
        name: editForm.name,
        bio: editForm.bio
      });
      
      const updatedUser = { ...user, name: editForm.name };
      setUser(updatedUser);
      setIsEditingProfile(false);
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // -- Render Views --

  if (view === 'auth' || !isSignedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-gradient-to-tr from-primary to-secondary rounded-3xl flex items-center justify-center mb-8 shadow-glow shadow-primary/30 transform -rotate-3">
          <Briefcase className="text-white w-10 h-10" strokeWidth={2.5} />
        </div>
        <h1 className="text-5xl font-black text-slate-900 mb-3 tracking-tight">FreelanceMatch</h1>
        <p className="text-slate-500 max-w-xs mb-12 text-lg font-medium leading-relaxed">Swipe. Match. Work. <br/>The new way to freelance.</p>
        
        <div className="space-y-4 w-full max-w-sm">
           <div className="relative mb-8">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200"></span></div>
                <div className="relative flex justify-center text-xs font-bold uppercase tracking-widest"><span className="bg-slate-50/50 backdrop-blur px-3 text-slate-400">Get Started</span></div>
            </div>
          <SignUpButton mode="modal">
            <button className="w-full py-4 bg-gradient-to-r from-primary to-primary-hover rounded-2xl text-white font-bold transition-all shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5">
              Sign Up
            </button>
          </SignUpButton>
          <SignInButton mode="modal">
            <button className="w-full py-4 bg-white hover:bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-900 font-bold transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md group">
              Sign In
              <ChevronRight size={20} className="text-slate-300 group-hover:text-primary transition-colors" />
            </button>
          </SignInButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 overflow-hidden relative font-sans text-slate-900 selection:bg-primary/20">
      
      {/* Top Bar */}
      <header className="h-16 px-6 flex items-center justify-between sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100/50">
        {activeChat ? (
            <button onClick={() => setActiveChat(null)} className="text-primary hover:text-primary-hover font-semibold flex items-center gap-1 -ml-2 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                <ChevronRight className="rotate-180" size={20} /> Back
            </button>
        ) : (
            <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-gradient-to-tr from-primary to-secondary rounded-xl flex items-center justify-center shadow-sm">
                    <Briefcase size={18} className="text-white" strokeWidth={3} />
                </div>
                <h1 className="font-bold text-xl tracking-tight text-slate-900">FreelanceMatch</h1>
            </div>
        )}
        <div className="flex items-center gap-2">
            <button className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors relative">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-white"></span>
            </button>
            <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      <main className="h-[calc(100vh-8rem)] relative">
        
        {/* SWIPE TAB */}
        {currentTab === 'swipe' && (
          <div className="h-full w-full flex flex-col items-center justify-center p-4 relative bg-gradient-to-b from-slate-50 to-white">
            {cards.length > 0 ? (
              <div className="relative w-full h-full max-w-md flex items-center justify-center">
                {cards.map((card, index) => (
                  <SwipeCard
                    key={card.id}
                    card={card}
                    onSwipe={handleSwipe}
                    isFront={index === cards.length - 1}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center p-10 bg-white rounded-3xl shadow-soft border border-slate-100 max-w-xs mx-auto">
                <div className="w-20 h-20 bg-slate-50 rounded-full mx-auto flex items-center justify-center mb-6">
                    <Search className="text-slate-300" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">That's everyone!</h3>
                <p className="text-slate-500 mb-8 leading-relaxed">You've seen all available profiles for now. Come back later for more.</p>
              </div>
            )}
            
            {/* Swipe Controls */}
            {cards.length > 0 && (
                <div className="absolute bottom-6 flex items-center gap-8 z-20">
                    <button onClick={() => handleSwipe('left')} className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-destructive border border-slate-100 hover:bg-destructive-light/20 shadow-lg shadow-slate-200/50 transition-all hover:scale-110 active:scale-95">
                        <X size={32} strokeWidth={3} />
                    </button>
                    <button onClick={() => handleSwipe('super')} className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-super border border-slate-100 hover:bg-super-light/50 shadow-md shadow-slate-200/50 transition-all hover:scale-110 active:scale-95">
                        <Star size={20} fill="currentColor" className="text-super" />
                    </button>
                    <button onClick={() => handleSwipe('right')} className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-success border border-slate-100 hover:bg-success-light/20 shadow-lg shadow-slate-200/50 transition-all hover:scale-110 active:scale-95">
                        <Check size={32} strokeWidth={3} />
                    </button>
                </div>
            )}
          </div>
        )}

        {/* MATCHES TAB */}
        {currentTab === 'matches' && (
          <div className="h-full overflow-y-auto px-5 py-2 bg-slate-50/50">
            {!activeChat ? (
                <>
                    <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 mt-4 px-1">Recent Matches</h2>
                    <div className="flex gap-4 overflow-x-auto pb-6 -mx-5 px-5 no-scrollbar scroll-pl-5">
                    {matches.map(match => (
                        <div key={match.id} className="flex flex-col items-center flex-shrink-0 cursor-pointer group" onClick={() => setActiveChat(match.id)}>
                            <div className="w-20 h-20 rounded-full border-2 border-primary/20 p-1 mb-2 relative group-hover:border-primary transition-colors bg-white">
                                <img src={match.matchedWith.avatar} className="w-full h-full rounded-full object-cover" />
                                <div className="absolute bottom-0 right-0 w-5 h-5 bg-success rounded-full border-2 border-white"></div>
                            </div>
                            <span className="text-xs font-bold text-slate-700 group-hover:text-primary transition-colors">{match.matchedWith.name.split(' ')[0]}</span>
                        </div>
                    ))}
                    {matches.length === 0 && (
                        <div className="w-full flex flex-col items-center py-8 text-center bg-white rounded-2xl border border-slate-100 border-dashed">
                            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                                <Star className="text-slate-300" size={20} />
                            </div>
                            <p className="text-slate-500 text-sm font-medium">No matches yet.<br/>Start swiping!</p>
                        </div>
                    )}
                    </div>

                    <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-1">Conversations</h2>
                    <div className="space-y-3 pb-20">
                        {matches.map(match => (
                            <div key={match.id} onClick={() => setActiveChat(match.id)} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-primary/20 cursor-pointer transition-all active:scale-[0.98]">
                                <img src={match.matchedWith.avatar} className="w-14 h-14 rounded-full object-cover ring-2 ring-slate-50" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h3 className="font-bold text-slate-900 truncate">{match.matchedWith.name}</h3>
                                        <span className="text-xs text-slate-400 font-medium">2m ago</span>
                                    </div>
                                    <p className="text-slate-500 text-sm truncate font-medium">{match.lastMessage}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="h-full flex flex-col bg-white">
                     {/* Chat Interface */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50">
                         <div className="flex justify-center"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-3 py-1 rounded-full">Today</span></div>
                         
                         {/* Dynamic Messages */}
                         {(messages[activeChat] || []).map((msg, i) => (
                             <div key={i} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                                 <div className={`rounded-2xl px-5 py-3 max-w-[85%] text-[15px] leading-relaxed shadow-sm ${msg.isMe ? 'bg-primary text-white rounded-tr-sm shadow-primary/20' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm'}`}>
                                     {msg.text}
                                 </div>
                             </div>
                         ))}
                         <div ref={messagesEndRef} />
                    </div>
                    <div className="p-4 bg-white border-t border-slate-100">
                        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-full border border-slate-200 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 transition-all">
                            <input 
                                type="text" 
                                className="flex-1 bg-transparent border-none focus:outline-none text-slate-900 px-4 py-2 placeholder:text-slate-400 font-medium"
                                placeholder="Type a message..."
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                            />
                            <button onClick={sendMessage} className="p-2.5 bg-primary hover:bg-primary-hover rounded-full text-white shadow-md transition-transform active:scale-90"><Send size={18} fill="currentColor" /></button>
                        </div>
                    </div>
                </div>
            )}
          </div>
        )}

        {/* NEWS TAB */}
        {currentTab === 'news' && (
          <div className="h-full overflow-y-auto px-5 py-6 space-y-6 bg-slate-50/50">
             <div className="flex items-center justify-between mb-2">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Industry News</h2>
                    <p className="text-slate-500 text-sm font-medium">Latest AI updates.</p>
                </div>
                <div className="bg-primary/10 p-2 rounded-lg">
                    <Briefcase size={20} className="text-primary" />
                </div>
             </div>
             
             {newsLoading ? (
                 <div className="space-y-4">
                     {[1,2,3].map(i => (
                         <div key={i} className="animate-pulse bg-white border border-slate-100 h-64 rounded-3xl w-full shadow-sm"></div>
                     ))}
                 </div>
             ) : (
                 news.map((article, i) => (
                    <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-soft border border-slate-100 hover:shadow-lg transition-all group cursor-pointer">
                        <div className="h-48 overflow-hidden relative">
                            <img src={article.urlToImage} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-slate-900 uppercase tracking-wide border border-white shadow-sm">
                                {article.source.name}
                            </div>
                        </div>
                        <div className="p-5">
                            <h3 className="font-bold text-lg leading-tight mb-3 text-slate-900 group-hover:text-primary transition-colors">{article.title}</h3>
                            <p className="text-slate-500 text-sm line-clamp-2 mb-4 leading-relaxed">{article.description}</p>
                            <div className="flex justify-between items-center border-t border-slate-50 pt-4">
                                <span className="text-xs text-slate-400 font-medium">2 hours ago</span>
                                <a href="#" className="flex items-center text-primary text-sm font-bold hover:underline">
                                    Read more <ExternalLink size={14} className="ml-1" />
                                </a>
                            </div>
                        </div>
                    </div>
                 ))
             )}
             <div className="h-20"></div>
          </div>
        )}

        {/* PROFILE TAB */}
        {currentTab === 'profile' && user && (
            <div className="h-full overflow-y-auto px-6 py-8 text-center bg-slate-50/50">
                <div className="relative inline-block mb-4">
                    <div className="w-32 h-32 rounded-full p-1 bg-white shadow-lg mx-auto overflow-hidden relative border border-slate-100">
                        <img src={user.avatar} className="w-full h-full rounded-full object-cover" />
                    </div>
                    {isEditingProfile ? (
                        <button 
                            onClick={saveProfile} 
                            className="absolute bottom-1 right-1 bg-success p-2.5 rounded-full border-4 border-slate-50 text-white shadow-lg hover:bg-success-dark transition-colors"
                        >
                            <Save size={16} />
                        </button>
                    ) : (
                        <button 
                            onClick={() => setIsEditingProfile(true)} 
                            className="absolute bottom-1 right-1 bg-slate-900 p-2.5 rounded-full border-4 border-slate-50 text-white shadow-lg hover:bg-primary transition-colors"
                        >
                            <Edit2 size={16} />
                        </button>
                    )}
                </div>
                
                {isEditingProfile ? (
                    <div className="mb-4 space-y-2">
                        <input 
                            type="text" 
                            value={editForm.name}
                            onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                            className="text-2xl font-black text-slate-900 text-center bg-white border border-slate-200 rounded-lg px-2 py-1 w-full"
                        />
                    </div>
                ) : (
                    <h2 className="text-2xl font-black text-slate-900">{user.name}</h2>
                )}
                
                <div className="flex justify-center mt-2 mb-8">
                    <span className="px-3 py-1 bg-blue-100 text-primary rounded-full text-xs font-bold uppercase tracking-wide border border-blue-200">
                        {user.role}
                    </span>
                </div>

                <div className="space-y-6 text-left max-w-sm mx-auto">
                    <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100 relative">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Your Bio</label>
                        {isEditingProfile ? (
                            <textarea 
                                value={editForm.bio}
                                onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                                className="text-slate-700 text-sm leading-relaxed w-full bg-slate-50 p-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 h-24"
                            />
                        ) : (
                            <p className="text-slate-700 text-sm leading-relaxed">
                                {editForm.bio || 'No bio yet. Click edit to add one!'}
                            </p>
                        )}
                    </div>

                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-3xl shadow-lg text-white relative overflow-hidden group cursor-pointer hover:scale-[1.02] transition-transform">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
                         
                         <div className="flex justify-between items-start relative z-10">
                             <div>
                                 <div className="text-white font-bold text-lg flex items-center gap-2 mb-1">Pro Plan <Star size={16} className="text-super fill-super"/></div>
                                 <div className="text-sm text-slate-400">Unlimited Swipes & Boosts</div>
                             </div>
                             <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                                 <ChevronRight size={16} />
                             </div>
                         </div>
                    </div>
                </div>
                <div className="h-20"></div>
            </div>
        )}

      </main>

      <Navigation currentTab={currentTab} onTabChange={setCurrentTab} />

      {/* Match Modal */}
      <MatchModal 
        isOpen={!!matchedProfile} 
        match={matchedProfile} 
        onClose={() => setMatchedProfile(null)}
        onChat={() => {
            if(matchedProfile) {
                const matchId = matches.find(m => m.matchedWith.id === matchedProfile.id)?.id || matches[0]?.id;
                setActiveChat(matchId || 'new');
                setMatchedProfile(null);
                setCurrentTab('matches');
            }
        }}
      />
    </div>
  );
};

export default App;
