'use client';

import { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, AppStep, Ingredient, MealCombo } from '../types';

const initialState: AppState = {
  step: 'landing',
  guestCount: 2,
  uploadedImages: [],
  detectedIngredients: [],
  mealCombos: [],
  likedMeals: [],
  selectedMeal: null,
  isLoading: false,
  error: null,
};

type Action =
  | { type: 'SET_STEP'; step: AppStep }
  | { type: 'SET_GUEST_COUNT'; count: number }
  | { type: 'ADD_IMAGE'; image: string }
  | { type: 'REMOVE_IMAGE'; index: number }
  | { type: 'SET_INGREDIENTS'; ingredients: Ingredient[] }
  | { type: 'REMOVE_INGREDIENT'; ingredientId: string }
  | { type: 'SET_MEAL_COMBOS'; meals: MealCombo[] }
  | { type: 'LIKE_MEAL'; meal: MealCombo }
  | { type: 'UNLIKE_MEAL'; mealId: string }
  | { type: 'SELECT_MEAL'; meal: MealCombo }
  | { type: 'SET_LOADING'; isLoading: boolean }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'RESET' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, step: action.step };
    case 'SET_GUEST_COUNT':
      return { ...state, guestCount: action.count };
    case 'ADD_IMAGE':
      return { ...state, uploadedImages: [...state.uploadedImages, action.image] };
    case 'REMOVE_IMAGE':
      return {
        ...state,
        uploadedImages: state.uploadedImages.filter((_, i) => i !== action.index),
      };
    case 'SET_INGREDIENTS':
      return { ...state, detectedIngredients: action.ingredients };
    case 'REMOVE_INGREDIENT':
      return {
        ...state,
        detectedIngredients: state.detectedIngredients.filter(
          (i) => i.id !== action.ingredientId
        ),
      };
    case 'SET_MEAL_COMBOS':
      return { ...state, mealCombos: action.meals };
    case 'LIKE_MEAL':
      // Add to likes and remove from combos
      return {
        ...state,
        likedMeals: [...state.likedMeals, action.meal],
        mealCombos: state.mealCombos.filter(m => m.id !== action.meal.id),
      };
    case 'UNLIKE_MEAL':
      return {
        ...state,
        likedMeals: state.likedMeals.filter(m => m.id !== action.mealId),
      };
    case 'SELECT_MEAL':
      return { ...state, selectedMeal: action.meal };
    case 'SET_LOADING':
      return { ...state, isLoading: action.isLoading };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const RecipeContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function RecipeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <RecipeContext.Provider value={{ state, dispatch }}>
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipe() {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error('useRecipe must be used within a RecipeProvider');
  }
  return context;
}
