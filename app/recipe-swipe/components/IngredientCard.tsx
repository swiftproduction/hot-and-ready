'use client';

import { useEffect, useState } from 'react';
import { Ingredient } from '../types';
import { 
  Beef, 
  Carrot, 
  Apple, 
  Milk, 
  Wheat, 
  FlaskConical, 
  Package,
  Loader2
} from 'lucide-react';

const categoryIcons: Record<Ingredient['category'], React.ElementType> = {
  protein: Beef,
  vegetable: Carrot,
  fruit: Apple,
  dairy: Milk,
  grain: Wheat,
  condiment: FlaskConical,
  other: Package,
};

const categoryColors: Record<Ingredient['category'], { bg: string; text: string; gradient: string }> = {
  protein: { bg: 'bg-red-100', text: 'text-red-600', gradient: 'from-red-500 to-red-600' },
  vegetable: { bg: 'bg-green-100', text: 'text-green-600', gradient: 'from-green-500 to-green-600' },
  fruit: { bg: 'bg-orange-100', text: 'text-orange-600', gradient: 'from-orange-500 to-orange-600' },
  dairy: { bg: 'bg-blue-100', text: 'text-blue-600', gradient: 'from-blue-500 to-blue-600' },
  grain: { bg: 'bg-amber-100', text: 'text-amber-600', gradient: 'from-amber-500 to-amber-600' },
  condiment: { bg: 'bg-purple-100', text: 'text-purple-600', gradient: 'from-purple-500 to-purple-600' },
  other: { bg: 'bg-gray-100', text: 'text-gray-600', gradient: 'from-gray-500 to-gray-600' },
};

interface IngredientCardProps {
  ingredient: Ingredient;
  showConfidence?: boolean;
}

export function IngredientCard({ ingredient, showConfidence = true }: IngredientCardProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  
  const Icon = categoryIcons[ingredient.category];
  const colors = categoryColors[ingredient.category];

  // Generate image for this ingredient
  useEffect(() => {
    let cancelled = false;
    
    async function generateImage() {
      setImageLoading(true);
      setImageError(false);
      
      try {
        const response = await fetch('/api/generate-ingredient-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ingredient: ingredient.name }),
        });
        
        if (!response.ok) throw new Error('Failed to generate image');
        
        const data = await response.json();
        if (!cancelled && data.imageUrl) {
          setImageUrl(data.imageUrl);
        }
      } catch (error) {
        console.error('Image generation error:', error);
        if (!cancelled) setImageError(true);
      } finally {
        if (!cancelled) setImageLoading(false);
      }
    }
    
    generateImage();
    
    return () => { cancelled = true; };
  }, [ingredient.name]);

  return (
    <div className="flex flex-col min-h-[420px]">
      {/* Image section */}
      <div className="relative h-56 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
        {imageLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-gray-400 animate-spin mx-auto mb-2" />
              <p className="text-sm text-gray-500">Generating image...</p>
            </div>
          </div>
        ) : imageUrl && !imageError ? (
          <img 
            src={imageUrl} 
            alt={ingredient.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className={`absolute inset-0 flex items-center justify-center ${colors.bg}`}>
            <Icon size={80} className={colors.text} />
          </div>
        )}
        
        {/* Category badge */}
        <div className={`absolute top-3 left-3 px-3 py-1 rounded-full ${colors.bg} ${colors.text} text-sm font-medium capitalize shadow-sm`}>
          {ingredient.category}
        </div>
        
        {/* Confidence badge */}
        {showConfidence && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-gray-700 text-sm font-medium shadow-sm">
            {ingredient.confidence}% match
          </div>
        )}
      </div>
      
      {/* Content section */}
      <div className="p-6 flex-1 flex flex-col">
        {/* Ingredient name */}
        <h2 className="text-2xl font-bold text-gray-800 text-center mb-2 capitalize">
          {ingredient.name}
        </h2>
        
        {/* Confidence bar */}
        {showConfidence && (
          <div className="mb-4">
            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full transition-all duration-500`}
                style={{ width: `${ingredient.confidence}%` }}
              />
            </div>
          </div>
        )}
        
        {/* Spacer */}
        <div className="flex-1" />
        
        {/* Swipe hints */}
        <div className="flex justify-between items-center text-sm pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-red-400">
            <span className="text-lg">👈</span>
            <span>Nope</span>
          </div>
          <div className="text-gray-400 text-xs">Swipe or drag</div>
          <div className="flex items-center gap-2 text-green-500">
            <span>Keep</span>
            <span className="text-lg">👉</span>
          </div>
        </div>
      </div>
    </div>
  );
}
