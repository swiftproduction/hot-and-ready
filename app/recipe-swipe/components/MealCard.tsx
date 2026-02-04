'use client';

import { useState, useEffect } from 'react';
import { MealCombo } from '../types';
import { Clock, Users, Loader2, Utensils } from 'lucide-react';

interface MealCardProps {
  meal: MealCombo;
  guestCount: number;
}

export function MealCard({ meal, guestCount }: MealCardProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(meal.imageUrl || null);
  const [imageLoading, setImageLoading] = useState(!meal.imageUrl);

  const totalTime = meal.totalPrepMinutes + meal.totalCookMinutes;

  // Generate meal image if not provided
  useEffect(() => {
    if (meal.imageUrl) return;
    
    let cancelled = false;
    
    async function generateImage() {
      try {
        const response = await fetch('/api/generate-ingredient-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            ingredient: `${meal.name} dinner spread with ${meal.main.name}` 
          }),
        });
        
        if (!response.ok) throw new Error('Failed');
        
        const data = await response.json();
        if (!cancelled && data.imageUrl) {
          setImageUrl(data.imageUrl);
        }
      } catch (error) {
        console.error('Image generation error:', error);
      } finally {
        if (!cancelled) setImageLoading(false);
      }
    }
    
    generateImage();
    return () => { cancelled = true; };
  }, [meal]);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Image section */}
      <div className="relative h-48 bg-gradient-to-br from-coral-100 to-coral-200 overflow-hidden">
        {imageLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-coral-400 animate-spin" />
          </div>
        ) : imageUrl ? (
          <img src={imageUrl} alt={meal.name} className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Utensils className="w-16 h-16 text-coral-300" />
          </div>
        )}
        
        {/* Time badge */}
        <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-sm font-medium flex items-center gap-1">
          <Clock size={14} />
          {totalTime} min
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Meal name */}
        <h2 className="text-xl font-bold text-gray-800 mb-1">{meal.name}</h2>
        <p className="text-sm text-gray-500 mb-4">{meal.description}</p>

        {/* Courses preview */}
        <div className="space-y-2 flex-1">
          <CoursePreview label="Appetizer" name={meal.appetizer.name} />
          <CoursePreview label="Main" name={meal.main.name} />
          <CoursePreview label="Side" name={meal.side.name} />
          <CoursePreview label="Dessert" name={meal.dessert.name} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
          <div className="flex items-center gap-1 text-gray-500 text-sm">
            <Users size={16} />
            <span>Serves {guestCount}</span>
          </div>
          <div className="text-sm text-gray-400">
            Swipe right if you like it!
          </div>
        </div>
      </div>
    </div>
  );
}

function CoursePreview({ label, name }: { label: string; name: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-gray-400 w-16">{label}</span>
      <span className="text-sm text-gray-700 truncate">{name}</span>
    </div>
  );
}
