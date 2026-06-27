import { GoogleGenerativeAI } from "@google/generative-ai";
import { MealPlanRequest, MealPlanResponse } from "@/types/meal-plan";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  generationConfig: {
    responseMimeType: "application/json",
  },
});

function buildPrompt(input: MealPlanRequest): string {
  return `You are CookList AI, an Indian home cooking planner.

Create a daily cooking plan using this input:

Day type: ${input.dayType}
Budget: ₹${input.budget}
Cooking time per meal: ${input.cookingTime} minutes
Diet: ${input.diet}
Available ingredients: ${input.ingredients.join(", ") || "none specified"}
Allergies/dislikes: ${input.allergies.join(", ") || "none"}
People count: ${input.peopleCount}

Rules:
1. Suggest breakfast, lunch, and dinner appropriate for Indian home cooking.
2. Prefer cheap Indian home-style meals.
3. Use available ingredients first to reduce cost.
4. Strictly avoid allergies and disliked items.
5. Keep total estimated cost within or close to the budget.
6. Give practical substitutions for unavailable or expensive ingredients.
7. The cookingTodoList should list concrete actionable steps grouped by morning, afternoon, and evening.
8. The groceryList should include every ingredient needed; mark alreadyAvailable true if it appears in the available ingredients list.
9. Return only valid JSON matching the schema below exactly — no markdown, no extra text.

JSON schema:
{
  "breakfast": { "name": "", "description": "", "estimatedCost": 0, "cookingTime": 0 },
  "lunch": { "name": "", "description": "", "estimatedCost": 0, "cookingTime": 0 },
  "dinner": { "name": "", "description": "", "estimatedCost": 0, "cookingTime": 0 },
  "cookingTodoList": {
    "morning": [],
    "afternoon": [],
    "evening": []
  },
  "groceryList": [
    { "name": "", "category": "", "estimatedPrice": 0, "alreadyAvailable": false }
  ],
  "substitutions": [],
  "estimatedCost": 0,
  "budgetStatus": "Feasible",
  "reason": ""
}`;
}

function getBudgetStatus(estimatedCost: number, budget: number): string {
  if (estimatedCost <= budget) return "Feasible";
  if (estimatedCost <= budget * 1.2) return "Slightly High";
  return "Not Feasible";
}

export async function generateMealPlan(input: MealPlanRequest): Promise<MealPlanResponse> {
  const prompt = buildPrompt(input);
  const result = await model.generateContent(prompt);
  const text = result.response.text();

  let parsed: MealPlanResponse;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON from Gemini: ${text.slice(0, 200)}`);
  }

  // Recalculate budget status server-side — don't trust AI's own assessment
  parsed.budgetStatus = getBudgetStatus(parsed.estimatedCost, input.budget) as MealPlanResponse["budgetStatus"];

  return parsed;
}
