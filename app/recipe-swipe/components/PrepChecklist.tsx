'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChefHat } from 'lucide-react';
import { MealCombo, RecipeIngredient } from '../types';

interface PrepItem {
  ingredient: string;
  amount: string;
  prepType: 'chop' | 'measure' | 'thaw' | 'wash' | 'marinate' | 'other';
  course: string;
  owned: boolean;
}

const prepTypeLabels: Record<PrepItem['prepType'], { label: string; emoji: string }> = {
  chop: { label: 'Chop & Dice', emoji: '🔪' },
  wash: { label: 'Wash & Clean', emoji: '🚿' },
  measure: { label: 'Measure & Portion', emoji: '📏' },
  thaw: { label: 'Thaw & Temper', emoji: '❄️' },
  marinate: { label: 'Marinate & Season', emoji: '🧂' },
  other: { label: 'Other Prep', emoji: '📋' },
};

// Heuristics to determine prep type based on ingredient name
function getPrepType(ingredientName: string): PrepItem['prepType'] {
  const name = ingredientName.toLowerCase();
  
  // Proteins that need thawing
  if (/chicken|beef|pork|fish|shrimp|salmon|meat|turkey/.test(name)) {
    return 'thaw';
  }
  
  // Vegetables/fruits that need chopping
  if (/onion|garlic|pepper|tomato|carrot|celery|potato|zucchini|mushroom|lettuce|cucumber|broccoli|cauliflower|cabbage|apple|lemon|lime|orange|herb|parsley|cilantro|basil|ginger/.test(name)) {
    return 'chop';
  }
  
  // Things that need washing
  if (/lettuce|spinach|greens|berries|grape|strawberr/.test(name)) {
    return 'wash';
  }
  
  // Dry/pantry items that need measuring
  if (/flour|sugar|salt|pepper|spice|oil|butter|milk|cream|stock|broth|rice|pasta|beans|lentil/.test(name)) {
    return 'measure';
  }
  
  // Marinating items
  if (/marinade|sauce|dressing/.test(name)) {
    return 'marinate';
  }
  
  return 'other';
}

function extractPrepItems(meal: MealCombo): PrepItem[] {
  const items: PrepItem[] = [];
  const seen = new Set<string>();
  
  const courses = [
    { name: 'Appetizer', recipe: meal.appetizer },
    { name: 'Main', recipe: meal.main },
    { name: 'Side', recipe: meal.side },
    { name: 'Dessert', recipe: meal.dessert },
  ];
  
  for (const course of courses) {
    for (const ing of course.recipe.ingredients) {
      const key = ing.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        items.push({
          ingredient: ing.name,
          amount: ing.amount,
          prepType: getPrepType(ing.name),
          course: course.name,
          owned: ing.owned,
        });
      }
    }
  }
  
  return items;
}

interface PrepChecklistProps {
  meal: MealCombo;
}

export function PrepChecklist({ meal }: PrepChecklistProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  
  const prepItems = extractPrepItems(meal);
  
  // Group by prep type
  const groupedItems = prepItems.reduce((acc, item) => {
    if (!acc[item.prepType]) acc[item.prepType] = [];
    acc[item.prepType].push(item);
    return acc;
  }, {} as Record<PrepItem['prepType'], PrepItem[]>);
  
  const prepTypeOrder: PrepItem['prepType'][] = ['thaw', 'wash', 'chop', 'measure', 'marinate', 'other'];
  
  const toggleItem = (ingredient: string) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(ingredient)) {
      newChecked.delete(ingredient);
    } else {
      newChecked.add(ingredient);
    }
    setCheckedItems(newChecked);
  };
  
  const totalItems = prepItems.length;
  const completedItems = checkedItems.size;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ChefHat className="text-coral-500" size={20} />
          <h3 className="font-bold text-gray-800">Mise en Place</h3>
        </div>
        <span className="text-sm text-gray-500">
          {completedItems}/{totalItems} ready
        </span>
      </div>
      
      {/* Progress bar */}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-sage-400 to-sage-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      
      {/* Prep groups */}
      <div className="space-y-4">
        {prepTypeOrder.map(prepType => {
          const items = groupedItems[prepType];
          if (!items || items.length === 0) return null;
          
          const { label, emoji } = prepTypeLabels[prepType];
          const groupCompleted = items.filter(i => checkedItems.has(i.ingredient)).length;
          
          return (
            <div key={prepType} className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">{emoji}</span>
                <span className="font-medium text-gray-700">{label}</span>
                <span className="text-xs text-gray-400 ml-auto">
                  {groupCompleted}/{items.length}
                </span>
              </div>
              
              <div className="space-y-2">
                {items.map((item, idx) => {
                  const isChecked = checkedItems.has(item.ingredient);
                  return (
                    <motion.button
                      key={idx}
                      onClick={() => toggleItem(item.ingredient)}
                      className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left ${
                        isChecked ? 'bg-sage-50' : 'hover:bg-gray-50'
                      }`}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isChecked 
                          ? 'bg-sage-500 border-sage-500 text-white' 
                          : 'border-gray-300'
                      }`}>
                        {isChecked && <Check size={12} />}
                      </div>
                      <div className="flex-1">
                        <span className={`text-sm ${isChecked ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                          {item.amount} {item.ingredient}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400">{item.course}</span>
                      {!item.owned && (
                        <span className="text-xs bg-amber-100 text-amber-600 px-2 py-0.5 rounded">buy</span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
