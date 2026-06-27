import { NextRequest, NextResponse } from "next/server";
import { generateMealPlan } from "@/lib/gemini";
import { MealPlanRequest, ApiError } from "@/types/meal-plan";

function validateRequest(body: unknown): body is MealPlanRequest {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;

  const validDayTypes = ["Busy", "Normal", "Relaxed"];
  const validDiets = ["Vegetarian", "Non-vegetarian", "Vegan", "Eggetarian"];
  const validCookingTimes = [15, 30, 60];

  if (!validDayTypes.includes(b.dayType as string)) return false;
  if (!validDiets.includes(b.diet as string)) return false;
  if (!validCookingTimes.includes(b.cookingTime as number)) return false;
  if (typeof b.budget !== "number" || b.budget <= 0) return false;
  if (!Array.isArray(b.ingredients)) return false;
  if (!Array.isArray(b.allergies)) return false;
  if (typeof b.peopleCount !== "number" || b.peopleCount < 1 || b.peopleCount > 10) return false;

  return true;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!validateRequest(body)) {
      return NextResponse.json<ApiError>(
        { error: "Invalid request body", details: "Check dayType, diet, cookingTime, budget, peopleCount, ingredients, allergies fields." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json<ApiError>(
        { error: "Server misconfiguration", details: "GEMINI_API_KEY is not set." },
        { status: 500 }
      );
    }

    const mealPlan = await generateMealPlan(body);
    return NextResponse.json(mealPlan);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json<ApiError>(
      { error: "Failed to generate meal plan", details: message },
      { status: 500 }
    );
  }
}
