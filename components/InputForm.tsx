"use client";

import { useState } from "react";
import { MealPlanRequest } from "@/types/meal-plan";

interface Props {
  onSubmit: (data: MealPlanRequest) => void;
  loading: boolean;
}

const DAY_TYPES = ["Busy", "Normal", "Relaxed"] as const;
const COOKING_TIMES = [15, 30, 60] as const;
const DIETS = ["Vegetarian", "Non-vegetarian", "Vegan", "Eggetarian"] as const;
const BUDGET_PRESETS = [100, 200, 500] as const;
const PEOPLE_OPTIONS = [1, 2, 3, 4] as const;

export default function InputForm({ onSubmit, loading }: Props) {
  const [dayType, setDayType] = useState<MealPlanRequest["dayType"]>("Normal");
  const [budget, setBudget] = useState<number>(200);
  const [customBudget, setCustomBudget] = useState("");
  const [isCustomBudget, setIsCustomBudget] = useState(false);
  const [cookingTime, setCookingTime] = useState<MealPlanRequest["cookingTime"]>(30);
  const [diet, setDiet] = useState<MealPlanRequest["diet"]>("Vegetarian");
  const [ingredientsRaw, setIngredientsRaw] = useState("");
  const [allergiesRaw, setAllergiesRaw] = useState("");
  const [peopleCount, setPeopleCount] = useState(1);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const finalBudget = isCustomBudget ? parseInt(customBudget) || 200 : budget;
    onSubmit({
      dayType,
      budget: finalBudget,
      cookingTime,
      diet,
      ingredients: ingredientsRaw.split(",").map(s => s.trim()).filter(Boolean),
      allergies: allergiesRaw.split(",").map(s => s.trim()).filter(Boolean),
      peopleCount,
    });
  }

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: "linear-gradient(180deg, #fff8f0 0%, #fffbf5 100%)" }}>
      <div className="max-w-lg mx-auto">

        <div className="text-center mb-8">
          <span className="text-3xl">🍴</span>
          <h2 className="text-2xl font-bold text-orange-700 mt-2">Plan Your Day</h2>
          <p className="text-gray-500 text-sm mt-1">Fill in the details and we'll handle the rest</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Day Type */}
          <Section label="How's your day?" emoji="☀️">
            <div className="flex gap-2">
              {DAY_TYPES.map(d => (
                <ChipButton key={d} active={dayType === d} onClick={() => setDayType(d)}>{d}</ChipButton>
              ))}
            </div>
          </Section>

          {/* Budget */}
          <Section label="Budget (₹)" emoji="💰">
            <div className="flex gap-2 flex-wrap">
              {BUDGET_PRESETS.map(b => (
                <ChipButton key={b} active={!isCustomBudget && budget === b}
                  onClick={() => { setBudget(b); setIsCustomBudget(false); }}>
                  ₹{b}
                </ChipButton>
              ))}
              <ChipButton active={isCustomBudget} onClick={() => setIsCustomBudget(true)}>Custom</ChipButton>
            </div>
            {isCustomBudget && (
              <input
                type="number"
                placeholder="Enter amount in ₹"
                value={customBudget}
                onChange={e => setCustomBudget(e.target.value)}
                className="mt-2 w-full border border-orange-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
                min={50}
                max={5000}
              />
            )}
          </Section>

          {/* Cooking Time */}
          <Section label="Cooking time per meal" emoji="⏱️">
            <div className="flex gap-2">
              {COOKING_TIMES.map(t => (
                <ChipButton key={t} active={cookingTime === t} onClick={() => setCookingTime(t)}>{t} min</ChipButton>
              ))}
            </div>
          </Section>

          {/* Diet */}
          <Section label="Diet preference" emoji="🥗">
            <div className="flex gap-2 flex-wrap">
              {DIETS.map(d => (
                <ChipButton key={d} active={diet === d} onClick={() => setDiet(d)}>{d}</ChipButton>
              ))}
            </div>
          </Section>

          {/* People */}
          <Section label="Number of people" emoji="👨‍👩‍👧">
            <div className="flex gap-2">
              {PEOPLE_OPTIONS.map(n => (
                <ChipButton key={n} active={peopleCount === n} onClick={() => setPeopleCount(n)}>{n}</ChipButton>
              ))}
            </div>
          </Section>

          {/* Ingredients */}
          <Section label="Ingredients at home" emoji="🧅">
            <input
              type="text"
              placeholder="rice, dal, onion, tomato, oil..."
              value={ingredientsRaw}
              onChange={e => setIngredientsRaw(e.target.value)}
              className="w-full border border-orange-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
            />
            <p className="text-xs text-gray-400 mt-1">Comma separated. Leave blank if none.</p>
          </Section>

          {/* Allergies */}
          <Section label="Allergies / dislikes" emoji="🚫">
            <input
              type="text"
              placeholder="peanuts, milk, paneer..."
              value={allergiesRaw}
              onChange={e => setAllergiesRaw(e.target.value)}
              className="w-full border border-orange-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
            />
            <p className="text-xs text-gray-400 mt-1">Comma separated. Leave blank if none.</p>
          </Section>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 active:scale-95 transition-all text-white font-semibold py-4 rounded-full text-lg shadow-lg shadow-orange-100"
          >
            {loading ? "Generating your plan..." : "Generate Cooking Plan 🍳"}
          </button>

        </form>
      </div>
    </div>
  );
}

function Section({ label, emoji, children }: { label: string; emoji: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-orange-50">
      <p className="text-sm font-semibold text-gray-700 mb-3">{emoji} {label}</p>
      {children}
    </div>
  );
}

function ChipButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
        active
          ? "bg-orange-500 text-white border-orange-500 shadow-sm"
          : "bg-gray-50 text-gray-600 border-gray-200 hover:border-orange-300"
      }`}
    >
      {children}
    </button>
  );
}
