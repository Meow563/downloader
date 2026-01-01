import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, useAnimation, PanInfo } from 'framer-motion';
import { DollarSign, MapPin } from 'lucide-react';
import { ProfileCard, SwipeDirection } from '../types';

interface SwipeCardProps {
  card: ProfileCard;
  onSwipe: (direction: SwipeDirection) => void;
  isFront: boolean;
}

const SwipeCard: React.FC<SwipeCardProps> = ({ card, onSwipe, isFront }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
  
  // Overlay opacities
  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const nopeOpacity = useTransform(x, [-50, -150], [0, 1]);

  const controls = useAnimation();

  const handleDragEnd = async (_: any, info: PanInfo) => {
    const threshold = 100;
    const velocity = info.velocity.x;

    if (info.offset.x > threshold || velocity > 500) {
      // Swipe Right
      await controls.start({ x: 500, opacity: 0 });
      onSwipe('right');
    } else if (info.offset.x < -threshold || velocity < -500) {
      // Swipe Left
      await controls.start({ x: -500, opacity: 0 });
      onSwipe('left');
    } else {
      // Return to center
      controls.start({ x: 0, y: 0 });
    }
  };

  if (!isFront) {
    return (
      <div className="absolute inset-0 flex items-center justify-center select-none scale-[0.96] -z-10 translate-y-3">
        <div className="w-full h-full max-w-md max-h-[72vh] rounded-3xl overflow-hidden shadow-soft bg-white border border-slate-100 opacity-60">
           <CardContent card={card} />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      x={x}
      y={y}
      rotate={rotate}
      opacity={opacity}
      animate={controls}
      onDragEnd={handleDragEnd}
      className="absolute inset-0 flex items-center justify-center cursor-grab active:cursor-grabbing z-10 touch-none select-none p-4"
      style={{ touchAction: 'none' }}
    >
      <div className="relative w-full h-full max-w-md max-h-[72vh] rounded-3xl overflow-hidden shadow-2xl shadow-slate-200 bg-white border border-slate-100">
        
        {/* Swipe Overlays */}
        <motion.div style={{ opacity: likeOpacity }} className="absolute top-8 left-8 z-20 transform -rotate-12 border-4 border-success rounded-xl px-4 py-2 bg-white/20 backdrop-blur-sm shadow-lg">
            <span className="text-success font-black text-4xl uppercase tracking-widest drop-shadow-sm">LIKE</span>
        </motion.div>
        
        <motion.div style={{ opacity: nopeOpacity }} className="absolute top-8 right-8 z-20 transform rotate-12 border-4 border-destructive rounded-xl px-4 py-2 bg-white/20 backdrop-blur-sm shadow-lg">
            <span className="text-destructive font-black text-4xl uppercase tracking-widest drop-shadow-sm">NOPE</span>
        </motion.div>

        <CardContent card={card} />
      </div>
    </motion.div>
  );
};

const CardContent: React.FC<{ card: ProfileCard }> = ({ card }) => (
  <>
    <div className="absolute inset-0">
      <img src={card.image} alt={card.title} className="w-full h-full object-cover" />
      {/* Refined gradient for text legibility but keeping it clean */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/5 via-transparent to-slate-900/90" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />
    </div>

    <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-10">
      <div className="flex justify-between items-end mb-3">
        <div className="flex-1">
          <h2 className="text-3xl font-bold tracking-tight drop-shadow-md">{card.title}</h2>
          <p className="text-lg text-slate-100 font-medium drop-shadow-sm flex items-center gap-2">
            {card.subtitle}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {card.tags.map(tag => (
          <span key={tag} className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wide border border-white/30 text-white shadow-sm">
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-4 mb-4 text-sm font-semibold text-white/90">
        <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
          <DollarSign size={14} className="text-success-light" />
          {card.rateOrBudget}
        </div>
        <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
          <MapPin size={14} className="text-secondary-light" />
          {card.location}
        </div>
      </div>

      <p className="text-sm text-slate-100 line-clamp-3 leading-relaxed opacity-95 drop-shadow-sm font-normal">
        {card.description}
      </p>
    </div>
  </>
);

export default SwipeCard;