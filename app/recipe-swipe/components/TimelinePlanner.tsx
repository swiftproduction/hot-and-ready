'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Play, ChevronRight, X, Leaf, Check, AlertCircle } from 'lucide-react';
import { MealCombo, Recipe } from '../types';

interface TimelineItem {
  course: string;
  courseName: string;
  recipeName: string;
  startOffset: number; // minutes before dinner time
  duration: number; // total cook time
  prepTime: number;
  cookTime: number;
  emoji: string;
  recipe: Recipe;
}

function calculateTimeline(meal: MealCombo): TimelineItem[] {
  // Work backwards from dinner time
  // Assume: Appetizer served first, then main + side together, then dessert
  
  const dessertTotal = meal.dessert.prepMinutes + meal.dessert.cookMinutes;
  const mainTotal = meal.main.prepMinutes + meal.main.cookMinutes;
  const sideTotal = meal.side.prepMinutes + meal.side.cookMinutes;
  const appetizerTotal = meal.appetizer.prepMinutes + meal.appetizer.cookMinutes;
  
  // Dessert can often be made ahead or during the meal
  // Main and side should finish around the same time
  // Appetizer should be ready first
  
  const timeline: TimelineItem[] = [];
  
  // Calculate start times (working backwards)
  // Main course is the anchor - it should be done at "dinner time"
  const mainStart = mainTotal;
  
  // Side should finish same time as main
  const sideStart = sideTotal;
  
  // Appetizer should be done ~30 min before main (time to eat it)
  const appetizerStart = mainStart + 30;
  
  // Dessert can be made while eating main course, or ahead of time
  // Start it when appetizer is being eaten
  const dessertStart = mainStart + 15;
  
  timeline.push({
    course: 'appetizer',
    courseName: 'Appetizer',
    recipeName: meal.appetizer.name,
    startOffset: appetizerStart,
    duration: appetizerTotal,
    prepTime: meal.appetizer.prepMinutes,
    cookTime: meal.appetizer.cookMinutes,
    emoji: '🥗',
    recipe: meal.appetizer,
  });
  
  timeline.push({
    course: 'main',
    courseName: 'Main Course',
    recipeName: meal.main.name,
    startOffset: mainStart,
    duration: mainTotal,
    prepTime: meal.main.prepMinutes,
    cookTime: meal.main.cookMinutes,
    emoji: '🍽️',
    recipe: meal.main,
  });
  
  timeline.push({
    course: 'side',
    courseName: 'Side Dish',
    recipeName: meal.side.name,
    startOffset: sideStart,
    duration: sideTotal,
    prepTime: meal.side.prepMinutes,
    cookTime: meal.side.cookMinutes,
    emoji: '🥘',
    recipe: meal.side,
  });
  
  timeline.push({
    course: 'dessert',
    courseName: 'Dessert',
    recipeName: meal.dessert.name,
    startOffset: dessertStart,
    duration: dessertTotal,
    prepTime: meal.dessert.prepMinutes,
    cookTime: meal.dessert.cookMinutes,
    emoji: '🍰',
    recipe: meal.dessert,
  });
  
  // Sort by start time (earliest first)
  timeline.sort((a, b) => b.startOffset - a.startOffset);
  
  return timeline;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60000);
}

function subtractMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() - minutes * 60000);
}

interface TimelinePlannerProps {
  meal: MealCombo;
}

export function TimelinePlanner({ meal }: TimelinePlannerProps) {
  const [dinnerTime, setDinnerTime] = useState<Date>(() => {
    const now = new Date();
    // Default to 6:30 PM today or tomorrow
    const dinner = new Date(now);
    dinner.setHours(18, 30, 0, 0);
    if (dinner < now) {
      dinner.setDate(dinner.getDate() + 1);
    }
    return dinner;
  });
  
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedRecipe, setSelectedRecipe] = useState<{ recipe: Recipe; courseName: string; emoji: string } | null>(null);
  
  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);
  
  const timeline = calculateTimeline(meal);
  const earliestStart = Math.max(...timeline.map(t => t.startOffset));
  const startCookingTime = subtractMinutes(dinnerTime, earliestStart);
  
  // Quick time adjustments
  const adjustTime = (minutes: number) => {
    setDinnerTime(prev => addMinutes(prev, minutes));
  };

  return (
    <div className="space-y-4">
      {/* Dinner time selector */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock className="text-coral-500" size={20} />
            <span className="font-bold text-gray-800">Dinner Time</span>
          </div>
          <span className="text-2xl font-bold text-coral-500">
            {formatTime(dinnerTime)}
          </span>
        </div>
        
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => adjustTime(-30)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            -30m
          </button>
          <button
            onClick={() => adjustTime(-15)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            -15m
          </button>
          <button
            onClick={() => adjustTime(15)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            +15m
          </button>
          <button
            onClick={() => adjustTime(30)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            +30m
          </button>
        </div>
        
        <p className="text-center text-sm text-gray-500 mt-3">
          Start cooking at <span className="font-semibold text-sage-600">{formatTime(startCookingTime)}</span>
        </p>
      </div>
      
      {/* Timeline */}
      <div className="space-y-3">
        {timeline.map((item, idx) => {
          const startTime = subtractMinutes(dinnerTime, item.startOffset);
          const endTime = addMinutes(startTime, item.duration);
          const isActive = currentTime >= startTime && currentTime <= endTime;
          const isPast = currentTime > endTime;
          const isFuture = currentTime < startTime;
          
          return (
            <motion.div
              key={item.course}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => setSelectedRecipe({ recipe: item.recipe, courseName: item.courseName, emoji: item.emoji })}
              className={`relative bg-white rounded-xl p-4 shadow-sm border-l-4 cursor-pointer hover:shadow-md transition-shadow ${
                isActive 
                  ? 'border-coral-500 bg-coral-50' 
                  : isPast 
                    ? 'border-sage-400 opacity-60' 
                    : 'border-gray-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{item.emoji}</span>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800">{item.courseName}</span>
                    {isActive && (
                      <span className="px-2 py-0.5 text-xs bg-coral-500 text-white rounded-full animate-pulse">
                        NOW
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{item.recipeName}</p>
                  
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>{item.prepTime}m prep</span>
                    <span>{item.cookTime}m cook</span>
                    <span className="text-coral-500">Tap for recipe →</span>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className={`text-lg font-bold ${isActive ? 'text-coral-500' : 'text-gray-700'}`}>
                    {formatTime(startTime)}
                  </p>
                  <p className="text-xs text-gray-400">
                    Done by {formatTime(endTime)}
                  </p>
                </div>
              </div>
              
              {/* Progress bar for active item */}
              {isActive && (
                <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-coral-500"
                    initial={{ width: '0%' }}
                    animate={{ 
                      width: `${Math.min(100, ((currentTime.getTime() - startTime.getTime()) / (item.duration * 60000)) * 100)}%` 
                    }}
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
      
      {/* Dinner time indicator */}
      <div className="flex items-center gap-3 p-4 bg-sage-100 rounded-xl">
        <span className="text-2xl">🍴</span>
        <div className="flex-1">
          <p className="font-semibold text-sage-700">Dinner is served!</p>
          <p className="text-sm text-sage-600">Everything ready by {formatTime(dinnerTime)}</p>
        </div>
      </div>

      {/* Recipe popup modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <RecipePopup
            recipe={selectedRecipe.recipe}
            courseName={selectedRecipe.courseName}
            emoji={selectedRecipe.emoji}
            onClose={() => setSelectedRecipe(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface RecipePopupProps {
  recipe: Recipe;
  courseName: string;
  emoji: string;
  onClose: () => void;
}

function RecipePopup({ recipe, courseName, emoji, onClose }: RecipePopupProps) {
  const ownedCount = recipe.ingredients.filter(i => i.owned).length;
  const missingCount = recipe.ingredients.length - ownedCount;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-md w-full max-h-[85vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-start gap-3">
          <span className="text-3xl">{emoji}</span>
          <div className="flex-1">
            <p className="text-xs font-medium text-coral-500 uppercase tracking-wide">{courseName}</p>
            <h3 className="font-bold text-lg text-gray-800">{recipe.name}</h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {recipe.prepMinutes + recipe.cookMinutes} min
              </span>
              {recipe.isVegetarian && (
                <span className="flex items-center gap-1 text-green-600">
                  <Leaf size={12} />
                  Vegetarian
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Description */}
          {recipe.description && (
            <p className="text-sm text-gray-600 mb-4">{recipe.description}</p>
          )}

          {/* Ingredient summary */}
          <div className="flex items-center gap-3 text-sm mb-4">
            <span className="flex items-center gap-1 text-green-600">
              <Check size={16} />
              {ownedCount} ready
            </span>
            {missingCount > 0 && (
              <span className="flex items-center gap-1 text-amber-600">
                <AlertCircle size={16} />
                {missingCount} needed
              </span>
            )}
          </div>

          {/* Ingredients */}
          <h4 className="font-semibold text-gray-800 mb-2 text-sm">Ingredients</h4>
          <ul className="space-y-1 mb-4">
            {recipe.ingredients.map((ing, idx) => (
              <li
                key={idx}
                className={`flex items-center gap-2 text-sm ${
                  ing.owned ? 'text-gray-700' : 'text-amber-600'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${
                  ing.owned ? 'bg-green-500' : 'bg-amber-500'
                }`} />
                <span className="font-medium">{ing.amount}</span>
                <span>{ing.name}</span>
              </li>
            ))}
          </ul>

          {/* Instructions */}
          <h4 className="font-semibold text-gray-800 mb-2 text-sm">Instructions</h4>
          <ol className="space-y-2">
            {recipe.instructions.map((step, idx) => (
              <li key={idx} className="flex gap-3 text-sm text-gray-700">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-coral-100 text-coral-600 flex items-center justify-center text-xs font-medium">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          {/* Tips */}
          {recipe.tips && (
            <div className="mt-4 p-3 bg-amber-50 rounded-lg">
              <p className="text-sm text-amber-800">
                <span className="font-medium">💡 Tip:</span> {recipe.tips}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-3 bg-coral-500 text-white font-semibold rounded-xl hover:bg-coral-600 transition-colors"
          >
            Got it!
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
