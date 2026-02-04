'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MealCombo, Recipe } from '../types';
import { 
  Clock, 
  ChefHat, 
  ChevronDown, 
  ChevronUp,
  Leaf,
  Check,
  AlertCircle,
  ArrowLeft,
  Users,
  FileDown
} from 'lucide-react';
import { PdfButton } from './PdfButton';

interface MealDetailProps {
  meal: MealCombo;
  guestCount: number;
  onBack: () => void;
  onStartCooking: () => void;
}

export function MealDetail({ meal, guestCount, onBack, onStartCooking }: MealDetailProps) {
  const [expandedCourse, setExpandedCourse] = useState<string | null>('main');

  const courses = [
    { key: 'appetizer', label: 'Appetizer', recipe: meal.appetizer, emoji: '🥗' },
    { key: 'main', label: 'Main Course', recipe: meal.main, emoji: '🍽️' },
    { key: 'side', label: 'Side Dish', recipe: meal.side, emoji: '🥘' },
    { key: 'dessert', label: 'Dessert', recipe: meal.dessert, emoji: '🍰' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-coral-50">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="font-bold text-gray-800">{meal.name}</h1>
            <p className="text-sm text-gray-500">{meal.description}</p>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-lg mx-auto flex justify-around text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-coral-500">
              <Clock size={18} />
              <span className="font-bold">{meal.totalPrepMinutes + meal.totalCookMinutes}</span>
            </div>
            <p className="text-xs text-gray-500">Total mins</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-coral-500">
              <Users size={18} />
              <span className="font-bold">{guestCount}</span>
            </div>
            <p className="text-xs text-gray-500">Servings</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-coral-500">
              <ChefHat size={18} />
              <span className="font-bold">4</span>
            </div>
            <p className="text-xs text-gray-500">Courses</p>
          </div>
        </div>
      </div>

      {/* Courses */}
      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {courses.map(({ key, label, recipe, emoji }) => (
          <CourseCard
            key={key}
            label={label}
            emoji={emoji}
            recipe={recipe}
            isExpanded={expandedCourse === key}
            onToggle={() => setExpandedCourse(expandedCourse === key ? null : key)}
          />
        ))}
      </div>

      {/* Bottom action bar */}
      <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4">
        <div className="max-w-lg mx-auto flex gap-3">
          <PdfButton meal={meal} guestCount={guestCount} size="md" />
          <button 
            onClick={onStartCooking}
            className="flex-1 py-4 bg-gradient-to-r from-coral-500 to-coral-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center gap-2"
          >
            <ChefHat size={20} />
            Let's Start Cooking!
          </button>
        </div>
      </div>
    </div>
  );
}

interface CourseCardProps {
  label: string;
  emoji: string;
  recipe: Recipe;
  isExpanded: boolean;
  onToggle: () => void;
}

function CourseCard({ label, emoji, recipe, isExpanded, onToggle }: CourseCardProps) {
  const totalTime = recipe.prepMinutes + recipe.cookMinutes;
  const ownedCount = recipe.ingredients.filter(i => i.owned).length;
  const missingCount = recipe.ingredients.length - ownedCount;

  return (
    <motion.div
      layout
      className="bg-white rounded-2xl shadow-md overflow-hidden"
    >
      {/* Header - always visible */}
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center gap-4 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="text-3xl">{emoji}</span>
        <div className="flex-1">
          <p className="text-xs font-medium text-coral-500 uppercase tracking-wide">{label}</p>
          <h3 className="font-bold text-gray-800">{recipe.name}</h3>
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Clock size={12} />
              {totalTime} min
            </span>
            {recipe.isVegetarian && (
              <span className="flex items-center gap-1 text-green-600">
                <Leaf size={12} />
                Vegetarian
              </span>
            )}
          </div>
        </div>
        {isExpanded ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-gray-100 pt-4">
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
