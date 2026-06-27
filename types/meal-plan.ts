export interface MealPlanRequest {
  dayType: "Busy" | "Normal" | "Relaxed";
  budget: number;
  cookingTime: 15 | 30 | 60;
  diet: "Vegetarian" | "Non-vegetarian" | "Vegan" | "Eggetarian";
  ingredients: string[];
  allergies: string[];
  peopleCount: number;
}

export interface Meal {
  name: string;
  description: string;
  estimatedCost: number;
  cookingTime: number;
}

export interface CookingTodo {
  morning: string[];
  afternoon: string[];
  evening: string[];
}

export interface GroceryItem {
  name: string;
  category: string;
  estimatedPrice: number;
  alreadyAvailable: boolean;
}

export type BudgetStatus = "Feasible" | "Slightly High" | "Not Feasible";

export interface MealPlanResponse {
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  cookingTodoList: CookingTodo;
  groceryList: GroceryItem[];
  substitutions: string[];
  estimatedCost: number;
  budgetStatus: BudgetStatus;
  reason: string;
}

export interface ApiError {
  error: string;
  details?: string;
}
