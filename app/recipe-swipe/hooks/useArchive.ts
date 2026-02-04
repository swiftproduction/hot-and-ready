'use client';

import { useState, useEffect, useCallback } from 'react';
import { MealCombo, ArchivedMeal } from '../types';

const STORAGE_KEY = 'recipe-swipe-archive';

export function useArchive() {
  const [archivedMeals, setArchivedMeals] = useState<ArchivedMeal[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setArchivedMeals(parsed);
      }
    } catch (error) {
      console.error('Failed to load archive:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever archive changes
  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(archivedMeals));
    } catch (error) {
      console.error('Failed to save archive:', error);
    }
  }, [archivedMeals, isLoaded]);

  // Archive a single meal
  const archiveMeal = useCallback((meal: MealCombo, guestCount: number) => {
    const archivedMeal: ArchivedMeal = {
      ...meal,
      archivedAt: new Date().toISOString(),
      guestCount,
    };
    
    setArchivedMeals(prev => {
      // Don't add duplicates
      if (prev.some(m => m.id === meal.id)) {
        return prev;
      }
      return [archivedMeal, ...prev];
    });
  }, []);

  // Archive multiple meals at once
  const archiveMeals = useCallback((meals: MealCombo[], guestCount: number) => {
    const newArchived: ArchivedMeal[] = meals
      .filter(meal => !archivedMeals.some(m => m.id === meal.id))
      .map(meal => ({
        ...meal,
        archivedAt: new Date().toISOString(),
        guestCount,
      }));
    
    if (newArchived.length > 0) {
      setArchivedMeals(prev => [...newArchived, ...prev]);
    }
  }, [archivedMeals]);

  // Remove from archive
  const removeFromArchive = useCallback((mealId: string) => {
    setArchivedMeals(prev => prev.filter(m => m.id !== mealId));
  }, []);

  // Clear all archived meals
  const clearArchive = useCallback(() => {
    setArchivedMeals([]);
  }, []);

  return {
    archivedMeals,
    isLoaded,
    archiveMeal,
    archiveMeals,
    removeFromArchive,
    clearArchive,
  };
}
