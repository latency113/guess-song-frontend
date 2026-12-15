"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import VolumeControl from "@/components/VolumeControl";
import { Music, Trophy, User, LogOut } from "lucide-react";

export default function Navbar() {
  const { user, stats, logout, openAuthModal } = useAuth();

  return (
    <nav className="sticky top-0 z-40 w-full bg-zinc-950/85 backdrop-blur-md border-b border-white/[0.08] px-4 md:px-8 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center">
            <Music className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-base text-white leading-none block">
              Tune<span className="text-violet-400">Quiz</span>
            </span>
            <span className="text-[10px] text-zinc-500 hidden sm:block">เกมทายเพลง</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          <Link
            href="/"
            className="px-3 py-1.5 text-sm font-medium text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors"
          >
            เล่นเกม
          </Link>
          <Link
            href="/leaderboard"
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors"
          >
            <Trophy className="w-3.5 h-3.5 text-pink-400" />
            อันดับ
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <VolumeControl variant="compact" />

          <Link
            href="/leaderboard"
            className="md:hidden p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-pink-400"
          >
            <Trophy className="w-4 h-4" />
          </Link>

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/profile"
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.08] hover:border-violet-500/40 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-zinc-800 overflow-hidden flex items-center justify-center">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.displayName} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-violet-400" />
                  )}
                </div>
                <span className="text-xs font-medium text-zinc-200 truncate max-w-[100px] hidden sm:inline">
                  {user.displayName}
                </span>
                {stats && (
                  <span className="text-[11px] font-semibold text-violet-400 hidden sm:inline">
                    · {(stats.combinedCategoryScore ?? stats.highestScore).toLocaleString()}
                  </span>
                )}
              </Link>
              <button
                onClick={logout}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-white/[0.05] transition-colors"
                title="ออกจากระบบ"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => openAuthModal("login")}
                className="px-3 py-1.5 text-xs font-medium rounded-lg text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                เข้าสู่ระบบ
              </button>
              <button
                onClick={() => openAuthModal("register")}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-violet-600 to-pink-500 text-white hover:opacity-95 transition-opacity"
              >
                สมัครสมาชิก
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
