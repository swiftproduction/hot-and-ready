'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Clock, 
  Users, 
  Trash2, 
  ChefHat, 
  FileDown,
  Calendar,
  Archive as ArchiveIcon
} from 'lucide-react';

import { useArchive } from '../recipe-swipe/hooks/useArchive';
import { ArchivedMeal, MealCombo } from '../recipe-swipe/types';
import { PdfButton } from '../recipe-swipe/components/PdfButton';
import { CookingMode } from '../recipe-swipe/components/CookingMode';

export default function ArchivePage() {
  const { archivedMeals, isLoaded, removeFromArchive, clearArchive } = useArchive();
  const [selectedMeal, setSelectedMeal] = useState<ArchivedMeal | null>(null);
  const [cookingMeal, setCookingMeal] = useState<ArchivedMeal | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // If in cooking mode, render the CookingMode component full screen
  if (cookingMeal) {
    return (
      <CookingMode
        meal={cookingMeal as MealCombo}
        guestCount={cookingMeal.guestCount}
        onBack={() => setCookingMeal(null)}
      />
    );
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-coral-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-coral-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-coral-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <div className="flex items-center gap-2">
              <ArchiveIcon className="text-coral-500" size={24} />
              <h1 className="font-bold text-xl text-gray-800">Saved Recipes</h1>
            </div>
          </div>
          
          {archivedMeals.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="text-sm text-gray-500 hover:text-red-500 transition-colors"
            >
              Clear All
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {archivedMeals.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <ArchiveIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-600 mb-2">No Saved Recipes Yet</h2>
            <p className="text-gray-500 mb-6">
              When you like meals but pick a different one, the others will be saved here.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-coral-500 text-white font-medium rounded-xl hover:bg-coral-600 transition-colors"
            >
              <ChefHat size={20} />
              Start Cooking
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {archivedMeals.map((meal, index) => (
              <motion.div
                key={meal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Card Header */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800">{meal.name}</h3>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{meal.description}</p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <PdfButton meal={meal as MealCombo} guestCount={meal.guestCount} size="sm" />
                      <button
                        onClick={() => removeFromArchive(meal.id)}
                        className="p-2 bg-gray-100 hover:bg-red-100 text-gray-500 hover:text-red-500 rounded-lg transition-colors"
                        title="Remove from archive"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4">
                  {/* Meta info */}
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(meal.archivedAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={12} />
                      {meal.guestCount} guests
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {meal.totalPrepMinutes + meal.totalCookMinutes} min
                    </span>
                  </div>

                  {/* Course preview */}
                  <div className="space-y-1">
                    <CourseRow emoji="🥗" label="Appetizer" name={meal.appetizer.name} />
                    <CourseRow emoji="🍽️" label="Main" name={meal.main.name} />
                    <CourseRow emoji="🥘" label="Side" name={meal.side.name} />
                    <CourseRow emoji="🍰" label="Dessert" name={meal.dessert.name} />
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-4 pb-4 space-y-2">
                  <button
                    onClick={() => setSelectedMeal(meal)}
                    className="w-full py-2 bg-coral-100 text-coral-600 font-medium rounded-lg hover:bg-coral-200 transition-colors"
                  >
                    View Full Recipe
                  </button>
                  <button
                    onClick={() => setCookingMeal(meal)}
                    className="w-full py-2 bg-coral-500 text-white font-medium rounded-lg hover:bg-coral-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <ChefHat size={16} />
                    Start Cooking
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Clear confirmation modal */}
      <AnimatePresence>
        {showClearConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowClearConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-sm w-full"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-2">Clear All Recipes?</h3>
              <p className="text-gray-600 mb-6">
                This will permanently delete all {archivedMeals.length} saved recipes. This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    clearArchive();
                    setShowClearConfirm(false);
                  }}
                  className="flex-1 py-2 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-colors"
                >
                  Delete All
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Meal detail modal */}
      <AnimatePresence>
        {selectedMeal && (
          <MealDetailModal 
            meal={selectedMeal} 
            onClose={() => setSelectedMeal(null)}
            onStartCooking={(meal) => {
              setSelectedMeal(null);
              setCookingMeal(meal);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CourseRow({ emoji, label, name }: { emoji: string; label: string; name: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span>{emoji}</span>
      <span className="text-gray-400 w-16">{label}</span>
      <span className="text-gray-700 truncate">{name}</span>
    </div>
  );
}

function MealDetailModal({ meal, onClose, onStartCooking }: { meal: ArchivedMeal; onClose: () => void; onStartCooking: (meal: ArchivedMeal) => void }) {
  const [expandedCourse, setExpandedCourse] = useState<string>('main');

  const courses = [
    { key: 'appetizer', label: 'Appetizer', recipe: meal.appetizer, emoji: '🥗' },
    { key: 'main', label: 'Main Course', recipe: meal.main, emoji: '🍽️' },
    { key: 'side', label: 'Side Dish', recipe: meal.side, emoji: '🥘' },
    { key: 'dessert', label: 'Dessert', recipe: meal.dessert, emoji: '🍰' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-lg w-full my-8 overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-800">{meal.name}</h2>
              <p className="text-sm text-gray-500 mt-1">{meal.description}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
          
          <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Users size={14} />
              {meal.guestCount} servings
            </span>
            <span className="flex items-center gap-1">
              <Clock size={14} />
              {meal.totalPrepMinutes + meal.totalCookMinutes} min
            </span>
          </div>
        </div>

        {/* Courses */}
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {courses.map(({ key, label, recipe, emoji }) => (
            <div key={key} className="mb-4 last:mb-0">
              <button
                onClick={() => setExpandedCourse(expandedCourse === key ? '' : key)}
                className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <span className="text-2xl">{emoji}</span>
                <div className="text-left flex-1">
                  <p className="text-xs text-coral-500 font-medium">{label}</p>
                  <p className="font-semibold text-gray-800">{recipe.name}</p>
                </div>
              </button>
              
              {expandedCourse === key && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="mt-2 px-3 py-4 bg-white border border-gray-100 rounded-xl"
                >
                  {recipe.description && (
                    <p className="text-sm text-gray-600 mb-3">{recipe.description}</p>
                  )}
                  
                  <h4 className="font-semibold text-gray-800 mb-2 text-sm">Ingredients</h4>
                  <ul className="space-y-1 mb-4">
                    {recipe.ingredients.map((ing, idx) => (
                      <li key={idx} className="text-sm text-gray-700">
                        • {ing.amount} {ing.name}
                      </li>
                    ))}
                  </ul>
                  
                  <h4 className="font-semibold text-gray-800 mb-2 text-sm">Instructions</h4>
                  <ol className="space-y-2">
                    {recipe.instructions.map((step, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-gray-700">
                        <span className="text-coral-500 font-medium">{idx + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex gap-3">
            <PdfButton meal={meal as MealCombo} guestCount={meal.guestCount} size="md" />
            <button
              onClick={() => onStartCooking(meal)}
              className="flex-1 py-3 bg-coral-500 text-white font-semibold rounded-xl hover:bg-coral-600 transition-colors flex items-center justify-center gap-2"
            >
              <ChefHat size={18} />
              Start Cooking
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
