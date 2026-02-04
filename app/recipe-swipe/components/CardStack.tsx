'use client';

import { AnimatePresence } from 'framer-motion';
import { SwipeCard } from './SwipeCard';
import { ReactNode } from 'react';

interface CardStackProps<T> {
  items: T[];
  renderCard: (item: T) => ReactNode;
  onSwipeLeft: (item: T) => void;
  onSwipeRight: (item: T) => void;
  keyExtractor: (item: T) => string;
}

export function CardStack<T>({
  items,
  renderCard,
  onSwipeLeft,
  onSwipeRight,
  keyExtractor,
}: CardStackProps<T>) {
  // Show max 3 cards in the stack for performance
  const visibleItems = items.slice(0, 3);
  
  return (
    <div className="relative w-full max-w-sm h-[450px] mx-auto">
      <AnimatePresence mode="popLayout">
        {visibleItems.map((item, index) => {
          const isTop = index === 0;
          return (
            <div
              key={keyExtractor(item)}
              className="absolute inset-0"
              style={{
                zIndex: visibleItems.length - index,
                transform: isTop ? 'none' : `scale(${1 - index * 0.05}) translateY(${index * 12}px)`,
                opacity: isTop ? 1 : 0.7 - index * 0.2,
              }}
            >
              <SwipeCard
                isTop={isTop}
                onSwipeLeft={() => onSwipeLeft(item)}
                onSwipeRight={() => onSwipeRight(item)}
              >
                {renderCard(item)}
              </SwipeCard>
            </div>
          );
        })}
      </AnimatePresence>
      
      {items.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-gray-400 bg-white rounded-2xl shadow-lg p-8">
            <p className="text-xl font-medium mb-2">All done!</p>
            <p className="text-sm">No more items to swipe</p>
          </div>
        </div>
      )}
    </div>
  );
}
