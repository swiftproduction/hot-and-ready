export interface Ingredient {
  id: string;
  name: string;
  category: 'protein' | 'vegetable' | 'fruit' | 'dairy' | 'grain' | 'condiment' | 'other';
  confidence: number;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  owned: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  courseType: 'appetizer' | 'main' | 'side' | 'dessert';
  isVegetarian: boolean;
  prepMinutes: number;
  cookMinutes: number;
  ingredients: RecipeIngredient[];
  instructions: string[];
  tips?: string;
}

// A complete meal with multiple courses
export interface MealCombo {
  id: string;
  name: string; // e.g., "Italian Night", "Comfort Food Classic"
  description: string;
  appetizer: Recipe;
  main: Recipe;
  side: Recipe;
  dessert: Recipe;
  totalPrepMinutes: number;
  totalCookMinutes: number;
  imageUrl?: string;
}

// Archived meal with save date
export interface ArchivedMeal extends MealCombo {
  archivedAt: string; // ISO date string
  guestCount: number;
}

export type AppStep = 
  | 'landing'
  | 'upload'
  | 'scanning'
  | 'ingredients-review'
  | 'pick-meal'
  | 'meal-detail'
  | 'cooking-mode';

export interface AppState {
  step: AppStep;
  guestCount: number;
  uploadedImages: string[];
  detectedIngredients: Ingredient[];
  mealCombos: MealCombo[];
  likedMeals: MealCombo[];
  selectedMeal: MealCombo | null;
  isLoading: boolean;
  error: string | null;
}
