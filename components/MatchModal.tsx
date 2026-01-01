import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X } from 'lucide-react';
import { ProfileCard } from '../types';

interface MatchModalProps {
  isOpen: boolean;
  match: ProfileCard | null;
  onClose: () => void;
  onChat: () => void;
}

const MatchModal: React.FC<MatchModalProps> = ({ isOpen, match, onClose, onChat }) => {
  if (!match) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.8, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 50, opacity: 0 }}
            className="w-full max-w-sm bg-white rounded-[2rem] p-8 flex flex-col items-center text-center relative shadow-2xl overflow-hidden"
          >
            {/* Decorative background blobs */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-success/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

            <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors z-20"
            >
                <X size={20} />
            </button>

            <div className="mb-8 relative z-10">
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-success to-primary italic transform -rotate-3 drop-shadow-sm py-2">
                    IT'S A MATCH!
                </h2>
                <p className="text-slate-500 text-sm font-medium">You found a great connection.</p>
            </div>

            <div className="relative w-full h-40 mb-10 flex items-center justify-center z-10">
                {/* User placeholder */}
                <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl overflow-hidden absolute left-4 z-10 transform -rotate-6">
                     <img src="https://picsum.photos/200" alt="You" className="w-full h-full object-cover" />
                </div>
                {/* Matched profile */}
                <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl overflow-hidden absolute right-4 z-20 transform rotate-6 ring-4 ring-success/20">
                    <img src={match.image} alt={match.title} className="w-full h-full object-cover" />
                </div>
                
                {/* Match Icon in middle */}
                <div className="absolute z-30 bg-white p-2 rounded-full shadow-lg text-primary transform translate-y-8">
                  <div className="bg-gradient-to-br from-primary to-secondary p-2 rounded-full text-white">
                    <MessageSquare size={20} fill="currentColor" />
                  </div>
                </div>
            </div>

            <p className="text-slate-600 mb-8 font-medium px-4 z-10">
                You and <span className="text-slate-900 font-bold">{match.title}</span> have liked each other.
            </p>

            <button
              onClick={onChat}
              className="w-full py-4 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl font-bold text-lg mb-3 flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 z-10"
            >
              <MessageSquare size={20} className="fill-white/20" />
              Say Hello
            </button>

            <button
              onClick={onClose}
              className="w-full py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold text-lg transition-all z-10"
            >
              Keep Swiping
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MatchModal;