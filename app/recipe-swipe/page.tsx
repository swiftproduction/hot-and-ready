'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Heart } from 'lucide-react';

import { RecipeProvider, useRecipe } from './context/RecipeContext';
import { PhotoUpload } from './components/PhotoUpload';
import { CardStack } from './components/CardStack';
import { MealCard } from './components/MealCard';
import { MealDetail } from './components/MealDetail';
import { CookingMode } from './components/CookingMode';
import { IngredientsReview } from './components/IngredientsReview';
import { SwipeButtons } from './components/SwipeButtons';
import { ProgressBar } from './components/ProgressBar';
import { AppHeader } from './components/AppHeader';
import { IngredientsPanel } from './components/IngredientsPanel';
import { LikesPanel } from './components/LikesPanel';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { useArchive } from './hooks/useArchive';
import { MealCombo } from './types';

function RecipeSwipeContent() {
  const { state, dispatch } = useRecipe();
  const music = useBackgroundMusic();
  const archive = useArchive();
  
  // Panel states
  const [ingredientsPanelOpen, setIngredientsPanelOpen] = useState(false);
  const [likesPanelOpen, setLikesPanelOpen] = useState(false);

  // Read guest count from sessionStorage on mount
  useEffect(() => {
    const savedCount = sessionStorage.getItem('guestCount');
    if (savedCount) {
      dispatch({ type: 'SET_GUEST_COUNT', count: parseInt(savedCount, 10) });
    }
    dispatch({ type: 'SET_STEP', step: 'upload' });
  }, [dispatch]);

  // Play music during loading states
  useEffect(() => {
    if (state.step === 'scanning' || (state.isLoading && state.step === 'ingredients-review')) {
      music.play();
    } else if (!state.isLoading && state.step !== 'scanning') {
      music.pause();
    }
  }, [state.step, state.isLoading, music]);

  // Scan photos for ingredients
  const handleScanPhotos = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', isLoading: true });
    dispatch({ type: 'SET_ERROR', error: null });
    dispatch({ type: 'SET_STEP', step: 'scanning' });

    try {
      const response = await fetch('/api/scan-ingredients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: state.uploadedImages }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to scan ingredients');
      }

      dispatch({ type: 'SET_INGREDIENTS', ingredients: data.ingredients });
      dispatch({ type: 'SET_STEP', step: 'ingredients-review' });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', error: (error as Error).message });
      dispatch({ type: 'SET_STEP', step: 'upload' });
    } finally {
      dispatch({ type: 'SET_LOADING', isLoading: false });
    }
  }, [state.uploadedImages, dispatch]);

  // Generate meal combos
  const handleGenerateMeals = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', isLoading: true });
    dispatch({ type: 'SET_ERROR', error: null });

    try {
      const ingredientNames = state.detectedIngredients.map(i => i.name);
      const response = await fetch('/api/generate-meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: ingredientNames,
          guestCount: state.guestCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate meals');
      }

      dispatch({ type: 'SET_MEAL_COMBOS', meals: data.meals });
      dispatch({ type: 'SET_STEP', step: 'pick-meal' });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', error: (error as Error).message });
    } finally {
      dispatch({ type: 'SET_LOADING', isLoading: false });
    }
  }, [state.detectedIngredients, state.guestCount, dispatch]);

  // Like a meal (swipe right)
  const handleLikeMeal = useCallback((meal: MealCombo) => {
    dispatch({ type: 'LIKE_MEAL', meal });
  }, [dispatch]);

  // Pass on a meal (swipe left)
  const handlePassMeal = useCallback((meal: MealCombo) => {
    dispatch({ 
      type: 'SET_MEAL_COMBOS', 
      meals: state.mealCombos.filter(m => m.id !== meal.id) 
    });
  }, [state.mealCombos, dispatch]);

  // Select a meal to view details (and archive remaining likes)
  const handleSelectMeal = useCallback((meal: MealCombo) => {
    // Archive other liked meals (not the selected one)
    const otherLikedMeals = state.likedMeals.filter(m => m.id !== meal.id);
    if (otherLikedMeals.length > 0) {
      archive.archiveMeals(otherLikedMeals, state.guestCount);
    }
    
    dispatch({ type: 'SELECT_MEAL', meal });
    dispatch({ type: 'SET_STEP', step: 'meal-detail' });
  }, [dispatch, state.likedMeals, state.guestCount, archive]);

  // Render meal card for swiper
  const renderMealCard = (meal: MealCombo) => (
    <MealCard meal={meal} guestCount={state.guestCount} />
  );

  // Check if all meals have been swiped through
  const allMealsSwiped = state.mealCombos.length === 0 && state.step === 'pick-meal';

  // Start cooking mode
  const handleStartCooking = useCallback(() => {
    dispatch({ type: 'SET_STEP', step: 'cooking-mode' });
  }, [dispatch]);

  // If in cooking mode, show that full screen
  if (state.step === 'cooking-mode' && state.selectedMeal) {
    return (
      <CookingMode
        meal={state.selectedMeal}
        guestCount={state.guestCount}
        onBack={() => dispatch({ type: 'SET_STEP', step: 'meal-detail' })}
      />
    );
  }

  // If viewing meal detail, show that full screen
  if (state.step === 'meal-detail' && state.selectedMeal) {
    return (
      <MealDetail
        meal={state.selectedMeal}
        guestCount={state.guestCount}
        onBack={() => dispatch({ type: 'SET_STEP', step: 'pick-meal' })}
        onStartCooking={handleStartCooking}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-coral-50">
      {/* Header with panel toggles */}
      <AppHeader
        onReset={() => dispatch({ type: 'RESET' })}
        onOpenIngredients={() => setIngredientsPanelOpen(true)}
        onOpenLikes={() => setLikesPanelOpen(true)}
        ingredientsCount={state.detectedIngredients.length}
        likesCount={state.likedMeals.length}
        showIngredients={state.detectedIngredients.length > 0}
        showLikes={state.step === 'pick-meal' || state.likedMeals.length > 0}
        isMusicPlaying={music.isPlaying}
        isMuted={music.isMuted}
        onToggleMute={music.toggleMute}
      />

      {/* Side panels */}
      <IngredientsPanel
        isOpen={ingredientsPanelOpen}
        onClose={() => setIngredientsPanelOpen(false)}
        ingredients={state.detectedIngredients}
      />
      
      <LikesPanel
        isOpen={likesPanelOpen}
        onClose={() => setLikesPanelOpen(false)}
        likedMeals={state.likedMeals}
        guestCount={state.guestCount}
        onSelectMeal={handleSelectMeal}
        onUnlikeMeal={(id) => dispatch({ type: 'UNLIKE_MEAL', mealId: id })}
      />

      {/* Main content */}
      <main className="max-w-lg mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {/* Upload Phase */}
          {state.step === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  What's in your kitchen?
                </h2>
                <p className="text-gray-600">
                  Upload photos of your fridge, pantry, or ingredients
                </p>
              </div>

              <PhotoUpload
                images={state.uploadedImages}
                onAddImage={(img) => dispatch({ type: 'ADD_IMAGE', image: img })}
                onRemoveImage={(idx) => dispatch({ type: 'REMOVE_IMAGE', index: idx })}
                onScan={handleScanPhotos}
                isScanning={state.isLoading}
              />

              {state.error && (
                <p className="text-red-500 text-center text-sm">{state.error}</p>
              )}
            </motion.div>
          )}

          {/* Scanning Phase */}
          {state.step === 'scanning' && (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <Loader2 className="w-16 h-16 text-coral-500 animate-spin mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-2">Scanning your ingredients...</h2>
              <p className="text-gray-500">Our AI is identifying everything in your photos</p>
              {music.isPlaying && !music.isMuted && (
                <p className="text-xs text-gray-400 mt-4">🎵 Enjoy the music while you wait</p>
              )}
            </motion.div>
          )}

          {/* Ingredients Review Phase */}
          {state.step === 'ingredients-review' && (
            <motion.div
              key="ingredients-review"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <IngredientsReview
                ingredients={state.detectedIngredients}
                onRemove={(id) => dispatch({ type: 'REMOVE_INGREDIENT', ingredientId: id })}
                onContinue={handleGenerateMeals}
                isLoading={state.isLoading}
              />

              {state.error && (
                <p className="text-red-500 text-center text-sm mt-4">{state.error}</p>
              )}
            </motion.div>
          )}

          {/* Pick Meal Phase */}
          {state.step === 'pick-meal' && !allMealsSwiped && (
            <motion.div
              key="pick-meal"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Find Your Perfect Meal
                </h2>
                <p className="text-gray-600">
                  Swipe right to like, left to pass
                </p>
              </div>

              <ProgressBar
                current={state.mealCombos.length}
                total={state.mealCombos.length + state.likedMeals.length}
                label={`${state.likedMeals.length} liked • ${state.mealCombos.length} remaining`}
              />

              <CardStack
                items={state.mealCombos}
                renderCard={renderMealCard}
                onSwipeLeft={handlePassMeal}
                onSwipeRight={handleLikeMeal}
                keyExtractor={(meal) => meal.id}
              />

              <SwipeButtons
                onLeft={() => {
                  if (state.mealCombos[0]) {
                    handlePassMeal(state.mealCombos[0]);
                  }
                }}
                onRight={() => {
                  if (state.mealCombos[0]) {
                    handleLikeMeal(state.mealCombos[0]);
                  }
                }}
                leftLabel="Pass"
                rightLabel="Like"
              />

              {/* Liked meals hint */}
              {state.likedMeals.length > 0 && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setLikesPanelOpen(true)}
                  className="w-full py-3 bg-white border border-coral-200 text-coral-600 rounded-xl flex items-center justify-center gap-2 font-medium"
                >
                  <Heart size={18} className="fill-coral-500" />
                  View {state.likedMeals.length} liked meal{state.likedMeals.length !== 1 ? 's' : ''}
                </motion.button>
              )}
            </motion.div>
          )}

          {/* All meals swiped - review likes */}
          {state.step === 'pick-meal' && allMealsSwiped && (
            <motion.div
              key="review-likes"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {state.likedMeals.length > 0 ? "Time to Decide!" : "No Likes Yet"}
                </h2>
                <p className="text-gray-600">
                  {state.likedMeals.length > 0 
                    ? `You liked ${state.likedMeals.length} meal${state.likedMeals.length !== 1 ? 's' : ''}. Pick your favorite!`
                    : "You passed on all meals. Generate more options?"}
                </p>
              </div>

              {state.likedMeals.length > 0 ? (
                <div className="space-y-3">
                  {state.likedMeals.map((meal, index) => (
                    <motion.button
                      key={meal.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handleSelectMeal(meal)}
                      className="w-full p-4 bg-white rounded-2xl shadow-md text-left hover:shadow-lg transition-shadow"
                    >
                      <h3 className="font-bold text-gray-800">{meal.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">{meal.description}</p>
                      <div className="mt-2 text-xs text-gray-400">
                        {meal.appetizer.name} → {meal.main.name} → {meal.side.name} → {meal.dessert.name}
                      </div>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <button
                  onClick={handleGenerateMeals}
                  disabled={state.isLoading}
                  className="w-full py-4 bg-gradient-to-r from-coral-500 to-coral-600 text-white font-semibold rounded-xl shadow-lg"
                >
                  {state.isLoading ? 'Generating...' : 'Generate 10 More Meals'}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function RecipeSwipePage() {
  return (
    <RecipeProvider>
      <RecipeSwipeContent />
    </RecipeProvider>
  );
}
