'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, UtensilsCrossed, Heart, Volume2, VolumeX, Archive } from 'lucide-react';

interface AppHeaderProps {
  onReset: () => void;
  onOpenIngredients: () => void;
  onOpenLikes: () => void;
  ingredientsCount: number;
  likesCount: number;
  showIngredients?: boolean;
  showLikes?: boolean;
  isMusicPlaying?: boolean;
  isMuted?: boolean;
  onToggleMute?: () => void;
}

export function AppHeader({
  onReset,
  onOpenIngredients,
  onOpenLikes,
  ingredientsCount,
  likesCount,
  showIngredients = true,
  showLikes = true,
  isMusicPlaying = false,
  isMuted = false,
  onToggleMute,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-sm border-b border-gray-100">
      <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-2">
          <Link 
            href="/" 
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
          >
            <ArrowLeft size={20} />
          </Link>
          
          {showIngredients && ingredientsCount > 0 && (
            <button
              onClick={onOpenIngredients}
              className="relative p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
              title="View ingredients"
            >
              <UtensilsCrossed size={20} />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-sage-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                {ingredientsCount}
              </span>
            </button>
          )}
        </div>

        {/* Center */}
        <h1 className="font-bold text-gray-800">Hot and Ready</h1>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Music toggle */}
          {onToggleMute && (
            <button
              onClick={onToggleMute}
              className={`p-2 rounded-full transition-colors ${
                isMusicPlaying && !isMuted
                  ? 'bg-coral-100 text-coral-600'
                  : 'hover:bg-gray-100 text-gray-400'
              }`}
              title={isMuted ? 'Unmute music' : 'Mute music'}
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          )}

          {showLikes && (
            <button
              onClick={onOpenLikes}
              className="relative p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
              title="View liked meals"
            >
              <Heart size={20} className={likesCount > 0 ? 'fill-coral-500 text-coral-500' : ''} />
              {likesCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-coral-500 text-white text-xs rounded-full flex items-center justify-center font-medium"
                >
                  {likesCount}
                </motion.span>
              )}
            </button>
          )}
          
          <Link
            href="/archive"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
            title="Saved recipes"
          >
            <Archive size={20} />
          </Link>
          
          <button
            onClick={onReset}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
            title="Start over"
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
