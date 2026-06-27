"use client";

interface Props {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
      style={{ background: "linear-gradient(135deg, #fff8f0 0%, #fff3e0 50%, #fce4ec 100%)" }}>

      <div className="mb-6 text-6xl">🍛</div>

      <h1 className="text-4xl font-bold text-orange-700 mb-2 tracking-tight">
        CookList AI
      </h1>
      <p className="text-lg text-orange-500 font-medium mb-6">
        Your personal Indian meal planner
      </p>

      <p className="text-gray-600 max-w-sm mb-10 leading-relaxed">
        Tell us about your day and budget. We'll generate a full meal plan,
        grocery list, cooking to-do, substitutions, and budget check — instantly.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-10 max-w-xs text-sm text-gray-600">
        <div className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-2">
          <span className="text-xl">🥘</span><span>Breakfast · Lunch · Dinner</span>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-2">
          <span className="text-xl">🛒</span><span>Smart grocery list</span>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-2">
          <span className="text-xl">✅</span><span>Cooking to-do list</span>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-2">
          <span className="text-xl">💰</span><span>Budget feasibility</span>
        </div>
      </div>

      <button
        onClick={onStart}
        className="bg-orange-500 hover:bg-orange-600 active:scale-95 transition-all text-white font-semibold px-10 py-4 rounded-full text-lg shadow-lg shadow-orange-200"
      >
        Start Planning →
      </button>
    </div>
  );
}
