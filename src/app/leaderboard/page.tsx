"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api, LeaderboardItem, CATEGORY_LABELS, FALLBACK_CATEGORIES, MODE_LABELS } from "@/lib/api";
import { Trophy, Gamepad2, Crown, Users, Loader2, Play, Mic2, MicOff, Volume2, Sparkles } from "lucide-react";

function LeaderboardContent() {
  const searchParams = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "TOTAL");
  const [selectedMode, setSelectedMode] = useState(searchParams.get("mode") || "ALL");
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [globalStats, setGlobalStats] = useState<{ totalGames: number; highestScore: number; totalUsers: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const categories = [
    { id: "TOTAL", label: "รวมทุกหมวด" },
    { id: "ALL", label: "สูงสุดต่อรอบ" },
    ...FALLBACK_CATEGORIES.map((c) => ({ id: c.id, label: c.title })),
  ];

  const modes = [
    { id: "ALL", label: "ทุกโหมด", icon: Sparkles },
    { id: "disguised", label: "ดัดเสียงร้อง", icon: Mic2 },
    { id: "instrumental", label: "ตัดเสียงร้อง", icon: MicOff },
    { id: "normal", label: "เสียงต้นฉบับ", icon: Volume2 },
  ];

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      api.getLeaderboard(selectedCategory, 50, selectedMode),
      api.getGlobalStats(),
    ])
      .then(([lb, stats]) => {
        setLeaderboard(lb);
        setGlobalStats(stats);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [selectedCategory, selectedMode]);

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 flex-1">
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-300 text-xs font-semibold mb-2">
          <Trophy className="w-3.5 h-3.5 text-pink-400" />
          <span>Leaderboard</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">ตารางอันดับผู้นำ</h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          {selectedCategory === "TOTAL"
            ? "รวมคะแนนสูงสุดของแต่ละหมวดหมู่ที่ผู้เล่นทำได้"
            : "จัดอันดับผู้เล่นตามคะแนนสูงสุดและความเร็ว"}
        </p>
      </div>

      {globalStats && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/[0.08] text-center">
            <div className="flex items-center justify-center gap-1 text-zinc-400 text-xs mb-0.5">
              <Gamepad2 className="w-3.5 h-3.5 text-violet-400" />
              <span>การเล่นทั้งหมด</span>
            </div>
            <div className="text-lg font-bold text-white">{globalStats.totalGames.toLocaleString()}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-center">
            <div className="flex items-center justify-center gap-1 text-violet-300 text-xs mb-0.5">
              <Crown className="w-3.5 h-3.5 text-pink-400" />
              <span>สูงสุดต่อรอบ</span>
            </div>
            <div className="text-lg font-bold text-pink-400">{globalStats.highestScore.toLocaleString()}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/[0.08] text-center">
            <div className="flex items-center justify-center gap-1 text-zinc-400 text-xs mb-0.5">
              <Users className="w-3.5 h-3.5 text-pink-400" />
              <span>ผู้เล่นลงทะเบียน</span>
            </div>
            <div className="text-lg font-bold text-white">{globalStats.totalUsers.toLocaleString()}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        {modes.map((m) => {
          const Icon = m.icon;
          const active = selectedMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setSelectedMode(m.id)}
              className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                active
                  ? "bg-gradient-to-r from-violet-600 to-pink-500 border-transparent text-white"
                  : "bg-zinc-900/60 border-white/[0.08] text-zinc-400 hover:text-white hover:border-violet-500/40"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-6">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
              selectedCategory === c.id
                ? "bg-violet-500/15 border-violet-500 text-violet-300 font-semibold"
                : "bg-zinc-900/50 border-white/[0.08] text-zinc-400 hover:text-white hover:border-violet-500/40"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center">
          <Loader2 className="w-7 h-7 text-violet-400 animate-spin mb-2" />
          <p className="text-xs text-zinc-400">กำลังโหลดอันดับ...</p>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="p-10 rounded-2xl bg-zinc-900/50 border border-white/[0.08] text-center">
          <p className="text-sm font-medium text-zinc-300 mb-3">ยังไม่มีคะแนนในหมวด/โหมดนี้</p>
          <Link
            href={`/play?category=${selectedCategory === "ALL" || selectedCategory === "TOTAL" ? "THAI_HITS" : selectedCategory}&mode=${selectedMode === "ALL" ? "disguised" : selectedMode}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-semibold"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> เล่นเลย
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl bg-zinc-900/60 border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-3 bg-zinc-950/60 border-b border-white/[0.08] flex items-center justify-between text-xs font-semibold text-zinc-400">
            <span>อันดับ / ผู้เล่น</span>
            <div className="flex items-center gap-6">
              <span className="hidden sm:inline">{selectedCategory === "TOTAL" ? "จำนวนหมวด" : "หมวดหมู่"}</span>
              <span className="hidden sm:inline">เวลา</span>
              <span>คะแนน</span>
            </div>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {leaderboard.map((item) => (
              <div key={item.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-white/[0.03] transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                      item.rank === 1
                        ? "bg-gradient-to-tr from-violet-600 to-pink-500 text-white"
                        : item.rank <= 3
                        ? "bg-violet-500/20 text-violet-300"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {item.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-white truncate">{item.displayName}</div>
                    <div className="text-[11px] text-zinc-400">
                      {item.mode && item.mode !== "ALL" ? MODE_LABELS[item.mode] || item.mode : "ทุกโหมด"} · ถูก {item.correctCount}/{item.totalRounds}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 shrink-0">
                  <span className="text-xs text-zinc-400 hidden sm:inline">
                    {selectedCategory === "TOTAL"
                      ? `${item.categoriesCount || 1} หมวด`
                      : CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span className="text-xs text-zinc-400 hidden sm:inline tabular-nums">
                    {item.timeTakenSec.toFixed(1)}s
                  </span>
                  <div className="text-right min-w-[72px]">
                    <span className="font-bold text-sm text-pink-400 tabular-nums">
                      {item.score.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-zinc-500 ml-1">pts</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LeaderboardPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-violet-400 animate-spin" />
        </div>
      }
    >
      <LeaderboardContent />
    </Suspense>
  );
}
