'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ChefHat, Users, ArrowRight, Utensils, Minus, Plus, Archive } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [guestCount, setGuestCount] = useState(2);

  const handleStart = () => {
    // Store guest count in sessionStorage for the swipe page to read
    sessionStorage.setItem('guestCount', guestCount.toString());
    router.push('/recipe-swipe');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-cream-50 via-white to-coral-50 flex flex-col">
      {/* Hero section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Logo/Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', duration: 0.8 }}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-coral-400 to-coral-600 flex items-center justify-center shadow-xl mb-8"
        >
          <ChefHat className="w-12 h-12 text-white" />
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-5xl font-bold text-gray-800 text-center mb-4"
        >
          Hot and Ready
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-lg text-gray-600 text-center max-w-md mb-12"
        >
          Find your perfect dinner match! Swipe through ingredients and discover delicious recipes.
        </motion.p>

        {/* Guest count selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8 w-full max-w-sm"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Users className="w-5 h-5 text-coral-500" />
            <span className="text-gray-700 font-medium">How many guests tonight?</span>
          </div>
          
          <div className="flex items-center justify-center gap-6">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
              className="w-12 h-12 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              disabled={guestCount <= 1}
            >
              <Minus className="w-5 h-5 text-gray-600" />
            </motion.button>
            
            <div className="w-20 text-center">
              <span className="text-5xl font-bold text-coral-500">{guestCount}</span>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setGuestCount(Math.min(20, guestCount + 1))}
              className="w-12 h-12 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              disabled={guestCount >= 20}
            >
              <Plus className="w-5 h-5 text-gray-600" />
            </motion.button>
          </div>
        </motion.div>

        {/* Start button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02, boxShadow: '0 20px 40px rgba(255, 107, 107, 0.3)' }}
          whileTap={{ scale: 0.98 }}
          onClick={handleStart}
          className="px-8 py-4 bg-gradient-to-r from-coral-500 to-coral-600 text-white font-semibold text-lg rounded-xl shadow-lg flex items-center gap-3"
        >
          <Utensils className="w-5 h-5" />
          Start Swiping
          <ArrowRight className="w-5 h-5" />
        </motion.button>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-16 grid grid-cols-3 gap-8 max-w-lg"
        >
          {[
            { step: '1', label: 'Upload photos', icon: '📸' },
            { step: '2', label: 'Swipe ingredients', icon: '👆' },
            { step: '3', label: 'Get recipes!', icon: '🍽️' },
          ].map((item, index) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl mb-2">{item.icon}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Step {item.step}</div>
              <div className="text-sm font-medium text-gray-700">{item.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Saved recipes link */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="pb-8"
      >
        <Link
          href="/archive"
          className="flex items-center justify-center gap-2 text-gray-500 hover:text-coral-500 transition-colors"
        >
          <Archive size={18} />
          <span>View Saved Recipes</span>
        </Link>
      </motion.div>

      {/* Footer */}
      <footer className="py-4 text-center text-gray-400 text-sm">
        Powered by Google Gemini AI
      </footer>
    </main>
  );
}
