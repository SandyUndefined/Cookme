"use client";

import { useState } from "react";
import { MealPlanResponse, MealPlanRequest } from "@/types/meal-plan";

interface Props {
  result: MealPlanResponse;
  request: MealPlanRequest;
  onReplan: () => void;
  onNewPlan: () => void;
  onCheaperPlan: () => void;
  cheaperLoading: boolean;
}

const TABS = [
  { id: "meals", label: "Meals", emoji: "🍽️" },
  { id: "todo", label: "To-Do", emoji: "✅" },
  { id: "grocery", label: "Grocery", emoji: "🛒" },
  { id: "subs", label: "Substitutions", emoji: "🔄" },
  { id: "budget", label: "Budget", emoji: "💰" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ResultTabs({ result, request, onReplan, onNewPlan, onCheaperPlan, cheaperLoading }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("meals");

  return (
    <div className="min-h-screen pb-8" style={{ background: "#fffbf5" }}>

      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-orange-100 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-orange-700">Your Cooking Plan</h2>
            <p className="text-xs text-gray-400">{request.diet} · {request.peopleCount} {request.peopleCount === 1 ? "person" : "people"} · ₹{request.budget}</p>
          </div>
          <button onClick={onNewPlan} className="text-xs text-orange-500 font-medium border border-orange-200 rounded-full px-3 py-1 hover:bg-orange-50">
            New Plan
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex overflow-x-auto max-w-lg mx-auto px-2 pb-2 gap-1 no-scrollbar">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-orange-500 text-white"
                  : "text-gray-500 hover:bg-orange-50"
              }`}
            >
              {tab.emoji} {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-6">
        {activeTab === "meals" && <MealsTab result={result} />}
        {activeTab === "todo" && <TodoTab result={result} />}
        {activeTab === "grocery" && <GroceryTab result={result} />}
        {activeTab === "subs" && <SubsTab result={result} />}
        {activeTab === "budget" && (
          <BudgetTab result={result} request={request} onCheaperPlan={onCheaperPlan} cheaperLoading={cheaperLoading} />
        )}
      </div>
    </div>
  );
}

/* ─── Meals Tab ─────────────────────────────────────────────── */
function MealsTab({ result }: { result: MealPlanResponse }) {
  const meals = [
    { label: "Breakfast", emoji: "🌅", data: result.breakfast },
    { label: "Lunch", emoji: "☀️", data: result.lunch },
    { label: "Dinner", emoji: "🌙", data: result.dinner },
  ];
  return (
    <div className="space-y-4">
      {meals.map(({ label, emoji, data }) => (
        <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-orange-50">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">{emoji}</span>
            <span className="text-xs font-semibold text-orange-400 uppercase tracking-wide">{label}</span>
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">{data.name}</h3>
          <p className="text-gray-500 text-sm mb-4">{data.description}</p>
          <div className="flex gap-4 text-sm">
            <Stat emoji="💰" label={`₹${data.estimatedCost}`} />
            <Stat emoji="⏱️" label={`${data.cookingTime} min`} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── To-Do Tab ─────────────────────────────────────────────── */
function TodoTab({ result }: { result: MealPlanResponse }) {
  const sections = [
    { label: "Morning", emoji: "🌅", items: result.cookingTodoList.morning },
    { label: "Afternoon", emoji: "☀️", items: result.cookingTodoList.afternoon },
    { label: "Evening", emoji: "🌙", items: result.cookingTodoList.evening },
  ];
  return (
    <div className="space-y-4">
      {sections.map(({ label, emoji, items }) => (
        <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-orange-50">
          <p className="font-semibold text-gray-700 mb-3">{emoji} {label}</p>
          <ul className="space-y-2">
            {items.map((item, i) => (
              <TodoItem key={i} text={item} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function TodoItem({ text }: { text: string }) {
  const [checked, setChecked] = useState(false);
  return (
    <li
      onClick={() => setChecked(c => !c)}
      className="flex items-start gap-3 cursor-pointer group"
    >
      <div className={`mt-0.5 w-5 h-5 flex-shrink-0 rounded-full border-2 flex items-center justify-center transition-all ${checked ? "bg-orange-400 border-orange-400" : "border-gray-300 group-hover:border-orange-300"}`}>
        {checked && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
      </div>
      <span className={`text-sm transition-all ${checked ? "line-through text-gray-400" : "text-gray-700"}`}>{text}</span>
    </li>
  );
}

/* ─── Grocery Tab ────────────────────────────────────────────── */
function GroceryTab({ result }: { result: MealPlanResponse }) {
  const byCategory = result.groceryList.reduce<Record<string, typeof result.groceryList>>((acc, item) => {
    const cat = item.category || "Other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const available = result.groceryList.filter(i => i.alreadyAvailable);
  const toBuy = result.groceryList.filter(i => !i.alreadyAvailable);
  const totalToBuy = toBuy.reduce((sum, i) => sum + i.estimatedPrice, 0);

  return (
    <div className="space-y-4">
      <div className="bg-orange-50 rounded-2xl p-4 flex justify-between items-center">
        <div className="text-sm">
          <p className="text-gray-500">Items to buy</p>
          <p className="font-bold text-gray-800">{toBuy.length} items</p>
        </div>
        <div className="text-sm text-right">
          <p className="text-gray-500">Estimated spend</p>
          <p className="font-bold text-orange-600">₹{totalToBuy}</p>
        </div>
      </div>

      {Object.entries(byCategory).map(([cat, items]) => (
        <div key={cat} className="bg-white rounded-2xl p-5 shadow-sm border border-orange-50">
          <p className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">{cat}</p>
          <ul className="space-y-2">
            {items.map((item, i) => (
              <li key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${item.alreadyAvailable ? "bg-green-400" : "bg-orange-400"}`} />
                  <span className="text-sm text-gray-700 capitalize">{item.name}</span>
                  {item.alreadyAvailable && <span className="text-xs text-green-500 bg-green-50 px-2 py-0.5 rounded-full">have it</span>}
                </div>
                {!item.alreadyAvailable && (
                  <span className="text-xs text-gray-500">₹{item.estimatedPrice}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}

      {available.length > 0 && (
        <p className="text-center text-xs text-green-600 bg-green-50 rounded-xl py-2">
          ✓ {available.length} ingredient{available.length > 1 ? "s" : ""} already at home
        </p>
      )}
    </div>
  );
}

/* ─── Substitutions Tab ──────────────────────────────────────── */
function SubsTab({ result }: { result: MealPlanResponse }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500 mb-4">Smart swaps if you're missing something:</p>
      {result.substitutions.length === 0 ? (
        <div className="bg-white rounded-2xl p-6 text-center text-gray-400 text-sm shadow-sm">
          No substitutions needed — you have everything!
        </div>
      ) : (
        result.substitutions.map((sub, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-orange-50 flex items-start gap-3">
            <span className="text-xl mt-0.5">🔄</span>
            <p className="text-sm text-gray-700 leading-relaxed">{sub}</p>
          </div>
        ))
      )}
    </div>
  );
}

/* ─── Budget Tab ─────────────────────────────────────────────── */
function BudgetTab({ result, request, onCheaperPlan, cheaperLoading }: {
  result: MealPlanResponse;
  request: MealPlanRequest;
  onCheaperPlan: () => void;
  cheaperLoading: boolean;
}) {
  const isFeasible = result.budgetStatus === "Feasible";
  const isSlightly = result.budgetStatus === "Slightly High";
  const savings = request.budget - result.estimatedCost;

  const statusColor = isFeasible ? "text-green-600" : isSlightly ? "text-yellow-600" : "text-red-500";
  const statusBg = isFeasible ? "bg-green-50 border-green-100" : isSlightly ? "bg-yellow-50 border-yellow-100" : "bg-red-50 border-red-100";
  const statusEmoji = isFeasible ? "✅" : isSlightly ? "⚠️" : "❌";

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl p-6 border ${statusBg}`}>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">{statusEmoji}</span>
          <span className={`font-bold text-lg ${statusColor}`}>{result.budgetStatus}</span>
        </div>

        <div className="space-y-3">
          <BudgetRow label="Your budget" value={`₹${request.budget}`} />
          <BudgetRow label="Estimated cost" value={`₹${result.estimatedCost}`} highlight />
          {savings >= 0
            ? <BudgetRow label="You save" value={`₹${savings}`} green />
            : <BudgetRow label="Over by" value={`₹${Math.abs(savings)}`} red />
          }
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-orange-50">
        <p className="text-sm text-gray-600 leading-relaxed">{result.reason}</p>
      </div>

      {!isFeasible && (
        <button
          onClick={onCheaperPlan}
          disabled={cheaperLoading}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 active:scale-95 transition-all text-white font-semibold py-4 rounded-full text-base shadow-md"
        >
          {cheaperLoading ? "Finding cheaper options..." : "Generate Cheaper Plan 💸"}
        </button>
      )}
    </div>
  );
}

function BudgetRow({ label, value, highlight, green, red }: {
  label: string; value: string; highlight?: boolean; green?: boolean; red?: boolean;
}) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={`font-semibold ${green ? "text-green-600" : red ? "text-red-500" : highlight ? "text-gray-800" : "text-gray-700"}`}>
        {value}
      </span>
    </div>
  );
}

function Stat({ emoji, label }: { emoji: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 bg-orange-50 rounded-full px-3 py-1">
      <span className="text-sm">{emoji}</span>
      <span className="text-xs font-medium text-gray-600">{label}</span>
    </div>
  );
}
