'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChefHat, Clock, List } from 'lucide-react';
import { MealCombo } from '../types';
import { PrepChecklist } from './PrepChecklist';
import { TimelinePlanner } from './TimelinePlanner';

type Tab = 'prep' | 'timeline';

interface CookingModeProps {
  meal: MealCombo;
  guestCount: number;
  onBack: () => void;
}

export function CookingMode({ meal, guestCount, onBack }: CookingModeProps) {
  const [activeTab, setActiveTab] = useState<Tab>('prep');

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-sage-50">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="flex-1">
              <h1 className="font-bold text-gray-800">Let's Cook!</h1>
              <p className="text-sm text-gray-500">{meal.name}</p>
            </div>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="max-w-lg mx-auto px-4 pb-2">
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setActiveTab('prep')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'prep'
                  ? 'bg-white text-coral-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <List size={16} />
              Prep List
            </button>
            <button
              onClick={() => setActiveTab('timeline')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'timeline'
                  ? 'bg-white text-coral-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Clock size={16} />
              Timeline
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-lg mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'prep' && (
            <motion.div
              key="prep"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="mb-4 p-4 bg-sage-100 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <ChefHat className="text-sage-600" size={20} />
                  <span className="font-semibold text-sage-700">Mise en Place</span>
                </div>
                <p className="text-sm text-sage-600">
                  Get everything prepped and ready before you start cooking. 
                  Check off items as you go!
                </p>
              </div>
              
              <PrepChecklist meal={meal} />
            </motion.div>
          )}
          
          {activeTab === 'timeline' && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="mb-4 p-4 bg-coral-100 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="text-coral-600" size={20} />
                  <span className="font-semibold text-coral-700">Cooking Timeline</span>
                </div>
                <p className="text-sm text-coral-600">
                  Set your dinner time and we'll tell you when to start each course 
                  so everything is ready together!
                </p>
              </div>
              
              <TimelinePlanner meal={meal} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Menu summary footer */}
      <div className="sticky bottom-0 bg-white border-t border-gray-100 px-4 py-3">
        <div className="max-w-lg mx-auto">
          <p className="text-xs text-gray-500 text-center">
            <span className="font-medium">Tonight's Menu:</span>{' '}
            {meal.appetizer.name} → {meal.main.name} → {meal.side.name} → {meal.dessert.name}
          </p>
        </div>
      </div>
    </div>
  );
}
