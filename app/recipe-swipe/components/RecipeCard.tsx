'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Recipe } from '../types';
import { 
  Clock, 
  ChefHat, 
  ChevronDown, 
  ChevronUp,
  Leaf,
  Beef,
  Check,
  AlertCircle
} from 'lucide-react';

const courseColors: Record<Recipe['courseType'], string> = {
  appetizer: 'bg-amber-100 text-amber-700',
  main: 'bg-coral-100 text-coral-700',
  side: 'bg-sage-100 text-sage-700',
  dessert: 'bg-purple-100 text-purple-700',
};

interface RecipeCardProps {
  recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const totalTime = recipe.prepMinutes + recipe.cookMinutes;
  const ownedCount = recipe.ingredients.filter(i => i.owned).length;
  const missingCount = recipe.ingredients.length - ownedCount;

  return (
    <motion.div
      layout
      className="bg-white rounded-2xl shadow-lg overflow-hidden"
    >
      {/* Header */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          {/* Course type badge */}
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${courseColors[recipe.courseType]}`}>
            {recipe.courseType}
          </span>
          
          {/* Vegetarian badge */}
          {recipe.isVegetarian ? (
            <span className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
              <Leaf size={14} />
              Vegetarian
            </span>
          ) : (
            <span className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-50 text-red-600">
              <Beef size={14} />
              Protein
            </span>
          )}
        </div>

        {/* Recipe name */}
        <h3 className="text-xl font-bold text-gray-800 mb-2">{recipe.name}</h3>
        <p className="text-gray-600 text-sm mb-4">{recipe.description}</p>

        {/* Time info */}
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <Clock size={16} />
            <span>{totalTime} min total</span>
          </div>
          <div className="flex items-center gap-1">
            <ChefHat size={16} />
            <span>{recipe.prepMinutes} prep / {recipe.cookMinutes} cook</span>
          </div>
        </div>

        {/* Ingredient summary */}
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-green-600">
            <Check size={16} />
            {ownedCount} ingredients ready
          </span>
          {missingCount > 0 && (
            <span className="flex items-center gap-1 text-amber-600">
              <AlertCircle size={16} />
              {missingCount} needed
            </span>
          )}
        </div>
      </div>

      {/* Expand button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full py-3 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-gray-600 font-medium"
      >
        {isExpanded ? (
          <>
            <ChevronUp size={20} />
            Hide details
          </>
        ) : (
          <>
            <ChevronDown size={20} />
            View full recipe
          </>
        )}
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-6 border-t border-gray-100">
              {/* Ingredients */}
              <h4 className="font-semibold text-gray-800 mb-3">Ingredients</h4>
              <ul className="space-y-2 mb-6">
                {recipe.ingredients.map((ingredient, index) => (
                  <li
                    key={index}
                    className={`flex items-center gap-2 text-sm ${
                      ingredient.owned ? 'text-gray-700' : 'text-amber-600'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${
                      ingredient.owned ? 'bg-green-500' : 'bg-amber-500'
                    }`} />
                    <span className="font-medium">{ingredient.amount}</span>
                    <span>{ingredient.name}</span>
                    {!ingredient.owned && (
                      <span className="text-xs bg-amber-100 px-2 py-0.5 rounded">needed</span>
                    )}
                  </li>
                ))}
              </ul>

              {/* Instructions */}
              <h4 className="font-semibold text-gray-800 mb-3">Instructions</h4>
              <ol className="space-y-3">
                {recipe.instructions.map((step, index) => (
                  <li key={index} className="flex gap-3 text-sm text-gray-700">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-coral-100 text-coral-600 flex items-center justify-center font-medium text-xs">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              {/* Tips */}
              {recipe.tips && (
                <div className="mt-6 p-4 bg-sage-50 rounded-xl">
                  <h4 className="font-semibold text-sage-700 mb-1">Chef's Tip</h4>
                  <p className="text-sm text-sage-600">{recipe.tips}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
