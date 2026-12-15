"use client";

import { Category } from "@/lib/api";
import { Disc3, Flame, Guitar, Headphones, Music2, Radio, Crown } from "lucide-react";

interface CategoryCardProps {
  category: Category;
  onSelect: (categoryId: string) => void;
  isSelected?: boolean;
}

const CATEGORY_ICONS: Record<string, typeof Music2> = {
  THAI_HITS: Flame,
  THAI_POP: Music2,
  THAI_ROCK: Guitar,
  THAI_INDIE: Headphones,
  GLOBAL_POP: Radio,
  GLOBAL_ROCK: Disc3,
  GLOBAL_CLASSIC: Crown,
};

export default function CategoryCard({ category, onSelect, isSelected }: CategoryCardProps) {
  const Icon = CATEGORY_ICONS[category.id] || Music2;

  return (
    <button
      type="button"
      onClick={() => onSelect(category.id)}
      className={`group text-left w-full p-4 rounded-xl border transition-all duration-150 ${
        isSelected
          ? "bg-gradient-to-br from-violet-500/20 to-pink-500/10 border-violet-500 ring-1 ring-violet-500/30"
          : "bg-zinc-900/50 border-white/[0.08] hover:border-violet-500/40 hover:bg-zinc-900"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
            isSelected
              ? "bg-gradient-to-tr from-violet-600 to-pink-500 text-white"
              : "bg-white/[0.05] text-zinc-400 group-hover:text-violet-300"
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>

        {isSelected ? (
          <div className="flex items-end gap-0.5 h-3.5">
            {[45, 90, 60].map((h, i) => (
              <span
                key={i}
                className="w-0.5 rounded-full bg-pink-400"
                style={{
                  height: `${h}%`,
                  animation: `equalizer-bar ${0.5 + i * 0.15}s ease-in-out infinite`,
                }}
              />
            ))}
          </div>
        ) : (
          <span className="w-2 h-2 rounded-full bg-zinc-700 group-hover:bg-violet-400/60 transition-colors" />
        )}
      </div>

      <div className={`font-semibold text-sm ${isSelected ? "text-white" : "text-zinc-100"}`}>
        {category.title}
      </div>
      <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
        {category.subtitle || category.description}
      </p>
    </button>
  );
}
