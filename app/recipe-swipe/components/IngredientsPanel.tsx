'use client';

import { SidePanel } from './SidePanel';
import { Ingredient } from '../types';
import { Beef, Carrot, Apple, Milk, Wheat, FlaskConical, Package } from 'lucide-react';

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
  protein: 'bg-red-100 text-red-600',
  vegetable: 'bg-green-100 text-green-600',
  fruit: 'bg-orange-100 text-orange-600',
  dairy: 'bg-blue-100 text-blue-600',
  grain: 'bg-amber-100 text-amber-600',
  condiment: 'bg-purple-100 text-purple-600',
  other: 'bg-gray-100 text-gray-600',
};

interface IngredientsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  ingredients: Ingredient[];
}

export function IngredientsPanel({ isOpen, onClose, ingredients }: IngredientsPanelProps) {
  // Group ingredients by category
  const grouped = ingredients.reduce((acc, ing) => {
    if (!acc[ing.category]) acc[ing.category] = [];
    acc[ing.category].push(ing);
    return acc;
  }, {} as Record<string, Ingredient[]>);

  const categoryOrder: Ingredient['category'][] = ['protein', 'vegetable', 'fruit', 'dairy', 'grain', 'condiment', 'other'];

  return (
    <SidePanel isOpen={isOpen} onClose={onClose} side="left" title={`Ingredients (${ingredients.length})`}>
      {ingredients.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <p>No ingredients scanned yet</p>
          <p className="text-sm mt-2">Upload photos to detect ingredients</p>
        </div>
      ) : (
        <div className="space-y-4">
          {categoryOrder.map(category => {
            const items = grouped[category];
            if (!items || items.length === 0) return null;

            const Icon = categoryIcons[category];

            return (
              <div key={category}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={16} className="text-gray-500" />
                  <span className="text-sm font-medium text-gray-600 capitalize">{category}s</span>
                  <span className="text-xs text-gray-400">({items.length})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {items.map(ing => (
                    <span
                      key={ing.id}
                      className={`px-3 py-1 rounded-full text-sm ${categoryColors[ing.category]}`}
                    >
                      {ing.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SidePanel>
  );
}
