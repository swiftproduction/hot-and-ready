'use client';

import { motion } from 'framer-motion';
import { SidePanel } from './SidePanel';
import { PdfButton } from './PdfButton';
import { MealCombo } from '../types';
import { Clock, Trash2, ChevronRight } from 'lucide-react';

interface LikesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  likedMeals: MealCombo[];
  guestCount: number;
  onSelectMeal: (meal: MealCombo) => void;
  onUnlikeMeal: (mealId: string) => void;
}

export function LikesPanel({ 
  isOpen, 
  onClose, 
  likedMeals,
  guestCount,
  onSelectMeal,
  onUnlikeMeal 
}: LikesPanelProps) {
  return (
    <SidePanel isOpen={isOpen} onClose={onClose} side="right" title={`Liked Meals (${likedMeals.length})`}>
      {likedMeals.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <p className="text-4xl mb-3">💔</p>
          <p>No liked meals yet</p>
          <p className="text-sm mt-2">Swipe right on meals you love!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {likedMeals.map((meal, index) => (
            <motion.div
              key={meal.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-gray-50 rounded-xl p-3 group"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{meal.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{meal.description}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                    <Clock size={12} />
                    <span>{meal.totalPrepMinutes + meal.totalCookMinutes} min</span>
                    <span>•</span>
                    <span>4 courses</span>
                  </div>
                </div>
                
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => {
                      onSelectMeal(meal);
                      onClose();
                    }}
                    className="p-2 bg-coral-100 text-coral-600 rounded-lg hover:bg-coral-200 transition-colors"
                    title="View meal"
                  >
                    <ChevronRight size={16} />
                  </button>
                  <PdfButton meal={meal} guestCount={guestCount} size="sm" />
                  <button
                    onClick={() => onUnlikeMeal(meal.id)}
                    className="p-2 bg-gray-200 text-gray-500 rounded-lg hover:bg-red-100 hover:text-red-500 transition-colors"
                    title="Remove"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              {/* Course preview */}
              <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-500">
                <span className="font-medium">Menu:</span> {meal.appetizer.name} → {meal.main.name} → {meal.side.name} → {meal.dessert.name}
              </div>
            </motion.div>
          ))}
          
          {likedMeals.length > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <p className="text-center text-sm text-gray-500 mb-3">
                Ready to decide?
              </p>
              <button
                onClick={onClose}
                className="w-full py-3 bg-gradient-to-r from-coral-500 to-coral-600 text-white font-semibold rounded-xl"
              >
                Continue Swiping
              </button>
            </div>
          )}
        </div>
      )}
    </SidePanel>
  );
}
