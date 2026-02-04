'use client';

import { motion } from 'framer-motion';
import { X, Beef, Carrot, Apple, Milk, Wheat, FlaskConical, Package } from 'lucide-react';
import { Ingredient } from '../types';

const categoryIcons: Record<Ingredient['category'], React.ElementType> = {
  protein: Beef,
  vegetable: Carrot,
  fruit: Apple,
  dairy: Milk,
  grain: Wheat,
  condiment: FlaskConical,
  other: Package,
};

const categoryColors: Record<Ingredient['category'], string> = {
  protein: 'bg-red-100 text-red-600 border-red-200',
  vegetable: 'bg-green-100 text-green-600 border-green-200',
  fruit: 'bg-orange-100 text-orange-600 border-orange-200',
  dairy: 'bg-blue-100 text-blue-600 border-blue-200',
  grain: 'bg-amber-100 text-amber-600 border-amber-200',
  condiment: 'bg-purple-100 text-purple-600 border-purple-200',
  other: 'bg-gray-100 text-gray-600 border-gray-200',
};

interface IngredientsReviewProps {
  ingredients: Ingredient[];
  onRemove: (id: string) => void;
  onContinue: () => void;
  isLoading: boolean;
}

export function IngredientsReview({ ingredients, onRemove, onContinue, isLoading }: IngredientsReviewProps) {
  // Group ingredients by category
  const groupedIngredients = ingredients.reduce((acc, ing) => {
    if (!acc[ing.category]) acc[ing.category] = [];
    acc[ing.category].push(ing);
    return acc;
  }, {} as Record<string, Ingredient[]>);

  const categoryOrder: Ingredient['category'][] = ['protein', 'vegetable', 'fruit', 'dairy', 'grain', 'condiment', 'other'];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Found {ingredients.length} Ingredients!
        </h2>
        <p className="text-gray-600">
          Tap the X to remove any items that aren't right
        </p>
      </div>

      {/* Ingredients grid by category */}
      <div className="space-y-4">
        {categoryOrder.map((category) => {
          const items = groupedIngredients[category];
          if (!items || items.length === 0) return null;

          const Icon = categoryIcons[category];

          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={18} className="text-gray-500" />
                <span className="text-sm font-medium text-gray-500 capitalize">{category}s</span>
                <span className="text-xs text-gray-400">({items.length})</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((ingredient, index) => (
                  <motion.div
                    key={ingredient.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ delay: index * 0.05 }}
                    className={`
                      group relative px-3 py-2 rounded-full border
                      ${categoryColors[ingredient.category]}
                      flex items-center gap-2
                    `}
                  >
                    <span className="text-sm font-medium capitalize">{ingredient.name}</span>
                    <button
                      onClick={() => onRemove(ingredient.id)}
                      className="w-5 h-5 rounded-full bg-white/50 hover:bg-white flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Continue button */}
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        onClick={onContinue}
        disabled={isLoading || ingredients.length < 3}
        className="w-full py-4 bg-gradient-to-r from-coral-500 to-coral-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full"
            />
            Creating meal ideas...
          </span>
        ) : (
          `Find Meals with ${ingredients.length} Ingredients`
        )}
      </motion.button>

      {ingredients.length < 3 && (
        <p className="text-center text-sm text-amber-600">
          Need at least 3 ingredients to create meals
        </p>
      )}
    </div>
  );
}
