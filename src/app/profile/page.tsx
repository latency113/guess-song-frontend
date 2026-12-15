"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CATEGORY_LABELS } from "@/lib/api";
import { User, Trophy, Gamepad2, Sparkles, CheckCircle, Play, LogOut, Calendar } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, stats, isLoading, openAuthModal, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center flex-1 flex flex-col justify-center">
        <div className="p-8 rounded-2xl bg-zinc-900/70 border border-white/10">
          <div className="w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-500/30 mx-auto mb-4 flex items-center justify-center text-violet-400">
            <User className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-white mb-1">ยังไม่ได้เข้าสู่ระบบ</h2>
          <p className="text-xs text-zinc-400 mb-6">
            เข้าสู่ระบบเพื่อดูประวัติการเล่นและคะแนนรวมทุกหมวดหมู่ของคุณ
          </p>
          <div className="space-y-2.5">
            <button
              onClick={() => openAuthModal("login")}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold text-xs hover:opacity-95"
            >
              เข้าสู่ระบบ
            </button>
            <button
              onClick={() => openAuthModal("register")}
              className="w-full py-3 rounded-xl border border-white/10 text-zinc-300 font-semibold text-xs hover:bg-white/5"
            >
              สมัครสมาชิกใหม่
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 flex-1">
      <div className="p-6 rounded-2xl bg-zinc-900/70 border border-white/[0.08] mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-500 p-0.5 overflow-hidden shrink-0">
            <img
              src={user.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
              alt={user.displayName}
              className="w-full h-full object-cover rounded-[14px] bg-zinc-950"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">{user.displayName}</h1>
            <p className="text-xs text-zinc-400 font-mono">@{user.username}</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="px-4 py-2 rounded-xl border border-white/10 text-xs font-medium text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10 transition-colors flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" /> ออกจากระบบ
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30 text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-violet-300 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>คะแนนรวมทุกหมวด</span>
          </div>
          <div className="text-xl font-bold text-pink-400">
            {(stats?.combinedCategoryScore ?? 0).toLocaleString()}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/[0.08] text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-zinc-400 mb-1">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>สูงสุดต่อรอบ</span>
          </div>
          <div className="text-xl font-bold text-white">
            {(stats?.highestScore ?? 0).toLocaleString()}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/[0.08] text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-zinc-400 mb-1">
            <Gamepad2 className="w-3.5 h-3.5 text-violet-400" />
            <span>จำนวนเกม</span>
          </div>
          <div className="text-xl font-bold text-white">{stats?.totalGames ?? 0}</div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/[0.08] text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-zinc-400 mb-1">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>ความแม่นยำ</span>
          </div>
          <div className="text-xl font-bold text-emerald-400">{stats?.accuracy ?? 0}%</div>
        </div>
      </div>

      {stats?.categoryScores && stats.categoryScores.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-white mb-3">คะแนนสูงสุดแต่ละหมวดหมู่</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {stats.categoryScores.map((cs) => (
              <div key={cs.category} className="p-3 rounded-xl bg-zinc-900/50 border border-white/[0.08]">
                <div className="text-xs text-zinc-400 truncate">{CATEGORY_LABELS[cs.category] || cs.category}</div>
                <div className="text-base font-bold text-violet-400 mt-0.5">{cs.bestScore.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-3">
        <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-pink-400" />
          ประวัติการเล่นล่าสุด
        </h2>
        <button
          onClick={() => router.push("/")}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold text-xs flex items-center gap-1.5 hover:opacity-95"
        >
          <Play className="w-3.5 h-3.5 fill-current" /> เล่นเกมใหม่
        </button>
      </div>

      {stats?.recentGames?.length ? (
        <div className="rounded-xl bg-zinc-900/60 border border-white/[0.08] divide-y divide-white/[0.06]">
          {stats.recentGames.map((game: any) => (
            <div key={game.id} className="p-3.5 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white block">
                  {CATEGORY_LABELS[game.category] || game.category}
                </span>
                <span className="text-[11px] text-zinc-400">
                  ถูก {game.correctCount}/{game.totalRounds} ข้อ ({game.timeTakenSec.toFixed(1)}s)
                </span>
              </div>
              <span className="text-sm font-bold text-pink-400">+{game.score.toLocaleString()} pts</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl p-8 text-center bg-zinc-900/50 border border-white/[0.08] text-xs text-zinc-400">
          ยังไม่มีประวัติการเล่น
        </div>
      )}
    </div>
  );
}
