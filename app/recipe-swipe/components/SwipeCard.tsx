'use client';

import { motion, useMotionValue, useTransform, PanInfo, animate } from 'framer-motion';
import { ReactNode, useState } from 'react';

interface SwipeCardProps {
  children: ReactNode;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  isTop?: boolean;
}

export function SwipeCard({ children, onSwipeLeft, onSwipeRight, isTop = false }: SwipeCardProps) {
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  
  // Overlay opacity based on swipe direction
  const leftOverlayOpacity = useTransform(x, [-150, 0], [1, 0]);
  const rightOverlayOpacity = useTransform(x, [0, 150], [0, 1]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100;
    const velocity = info.velocity.x;
    const offset = info.offset.x;
    
    // Swipe right - accept
    if (offset > threshold || velocity > 500) {
      setExitDirection('right');
      animate(x, 500, { duration: 0.3 });
      setTimeout(() => onSwipeRight(), 200);
    } 
    // Swipe left - reject
    else if (offset < -threshold || velocity < -500) {
      setExitDirection('left');
      animate(x, -500, { duration: 0.3 });
      setTimeout(() => onSwipeLeft(), 200);
    } 
    // Not enough - spring back
    else {
      animate(x, 0, { type: 'spring', stiffness: 500, damping: 30 });
    }
  };

  return (
    <motion.div
      className="absolute w-full touch-none"
      style={{ 
        x, 
        rotate,
        cursor: isTop ? 'grab' : 'default',
      }}
      drag={isTop ? 'x' : false}
      dragElastic={1}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      whileDrag={{ cursor: 'grabbing', scale: 1.02 }}
      initial={{ scale: 0.95, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ 
        x: exitDirection === 'right' ? 500 : exitDirection === 'left' ? -500 : 0,
        opacity: 0,
        transition: { duration: 0.3 }
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      {/* Card content */}
      <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
        {/* Left swipe overlay (reject) */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-red-500/30 to-transparent flex items-center justify-start pl-8 z-10 pointer-events-none"
          style={{ opacity: leftOverlayOpacity }}
        >
          <div className="bg-red-500 text-white px-6 py-3 rounded-lg font-bold text-2xl rotate-[-12deg] border-4 border-white shadow-lg">
            NOPE
          </div>
        </motion.div>
        
        {/* Right swipe overlay (accept) */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-l from-green-500/30 to-transparent flex items-center justify-end pr-8 z-10 pointer-events-none"
          style={{ opacity: rightOverlayOpacity }}
        >
          <div className="bg-green-500 text-white px-6 py-3 rounded-lg font-bold text-2xl rotate-[12deg] border-4 border-white shadow-lg">
            KEEP
          </div>
        </motion.div>
        
        {children}
      </div>
    </motion.div>
  );
}
