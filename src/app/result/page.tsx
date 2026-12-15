"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { api, CATEGORY_LABELS, MODE_LABELS } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Trophy, RotateCcw, Zap, Clock, CheckCircle, ShieldCheck, User, Loader2 } from "lucide-react";

interface GameResult {
  category: string;
  mode?: string;
  voice?: string;
  score: number;
  correctCount: number;
  totalRounds: number;
  timeTakenSec: number;
}

export default function ResultPage() {
  const router = useRouter();
  const { user, openAuthModal, refreshUser } = useAuth();

  const [result, setResult] = useState<GameResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [rank, setRank] = useState<number | null>(null);
  const [guestName, setGuestName] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const hasSavedRef = useRef(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("music_quiz_last_result");
    if (!raw) {
      router.push("/");
      return;
    }
    const parsed: GameResult = JSON.parse(raw);
    setResult(parsed);

    confetti({
      particleCount: 70,
      spread: 65,
      origin: { y: 0.6 },
      colors: ["#7c3aed", "#ec4899", "#a855f7", "#f472b6"],
    });

    if (user && !hasSavedRef.current) {
      hasSavedRef.current = true;
      saveScore(parsed);
    }
  }, [user]);

  const saveScore = async (dataToSave?: GameResult, overrideGuestName?: string) => {
    const data = dataToSave || result;
    if (!data || isSaving || isSaved) return;

    hasSavedRef.current = true;
    setIsSaving(true);
    try {
      const res = await api.finishGame({
        category: data.category,
        mode: data.mode || "disguised",
        score: data.score,
        correctCount: data.correctCount,
        totalRounds: data.totalRounds,
        timeTakenSec: data.timeTakenSec,
        guestName: overrideGuestName || (user ? undefined : guestName || "Guest Player"),
      });

      setIsSaved(true);
      if (res.rank) setRank(res.rank);
      setSaveMessage(res.message);
      if (user) await refreshUser();
    } catch (err: any) {
      setSaveMessage(err.message || "บันทึกคะแนนไม่สำเร็จ");
    } finally {
      setIsSaving(false);
    }
  };

  if (!result) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-7 h-7 text-violet-400 animate-spin" />
      </div>
    );
  }

  const accuracy = Math.round((result.correctCount / result.totalRounds) * 100);

  return (
    <div className="max-w-xl mx-auto w-full px-4 py-10 flex-1 flex flex-col justify-center">
      <div className="p-6 sm:p-8 rounded-2xl bg-zinc-900/70 border border-white/10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-500 text-white mx-auto mb-4 flex items-center justify-center">
          <Trophy className="w-7 h-7" />
        </div>

        <h1 className="text-2xl font-bold text-white">จบเกมแล้ว!</h1>
        <p className="text-xs text-zinc-400 mt-1">
          {CATEGORY_LABELS[result.category] || result.category}
          {result.mode ? ` · ${MODE_LABELS[result.mode] || result.mode}` : ""}
        </p>

        <div className="my-6 py-5 rounded-xl bg-violet-500/10 border border-violet-500/25">
          <div className="text-xs font-medium text-violet-300">คะแนนที่ได้</div>
          <div className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent my-1">
            {result.score.toLocaleString()}
          </div>
          {rank && <div className="text-xs font-semibold text-pink-400 mt-1">อันดับ #{rank} ในหมวดนี้</div>}
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-6">
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-white/[0.08]">
            <div className="flex items-center justify-center gap-1 text-emerald-400 text-xs mb-0.5">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>แม่นยำ</span>
            </div>
            <div className="font-bold text-base text-white">{accuracy}%</div>
            <div className="text-[11px] text-zinc-500">{result.correctCount}/{result.totalRounds}</div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950/60 border border-white/[0.08]">
            <div className="flex items-center justify-center gap-1 text-violet-400 text-xs mb-0.5">
              <Clock className="w-3.5 h-3.5" />
              <span>เวลา</span>
            </div>
            <div className="font-bold text-base text-white">{result.timeTakenSec}s</div>
            <div className="text-[11px] text-zinc-500">{(result.timeTakenSec / result.totalRounds).toFixed(1)}s/ข้อ</div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950/60 border border-white/[0.08]">
            <div className="flex items-center justify-center gap-1 text-pink-400 text-xs mb-0.5">
              <Zap className="w-3.5 h-3.5" />
              <span>เฉลี่ย/ข้อ</span>
            </div>
            <div className="font-bold text-base text-white">
              {result.correctCount > 0 ? Math.round(result.score / result.correctCount) : 0}
            </div>
            <div className="text-[11px] text-zinc-500">pts</div>
          </div>
        </div>

        {user ? (
          <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-violet-300 text-xs mb-6 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>บันทึกคะแนนเข้าบัญชี <strong className="text-white">{user.displayName}</strong> แล้ว</span>
          </div>
        ) : isSaved ? (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs mb-6 flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>{saveMessage || "บันทึกคะแนนเรียบร้อยแล้ว"}</span>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-zinc-950/60 border border-white/[0.08] mb-6 text-left">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold text-zinc-200">บันทึกคะแนนลง Leaderboard</span>
              <button
                onClick={() => openAuthModal("login")}
                className="text-xs font-semibold text-violet-400 hover:text-pink-400"
              >
                เข้าสู่ระบบ
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (guestName.trim()) saveScore(undefined, guestName.trim());
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="กรอกชื่อของคุณ"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                />
                <User className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
              </div>
              <button
                type="submit"
                disabled={isSaving || !guestName.trim()}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold text-xs disabled:opacity-40"
              >
                {isSaving ? "..." : "ส่ง"}
              </button>
            </form>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={() => {
              const params = new URLSearchParams({
                category: result.category,
                rounds: String(result.totalRounds),
                mode: result.mode || "disguised",
              });
              if (result.voice) params.set("voice", result.voice);
              router.push(`/play?${params.toString()}`);
            }}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95"
          >
            <RotateCcw className="w-4 h-4" /> เล่นอีกครั้ง
          </button>
          <button
            onClick={() => router.push("/leaderboard?category=TOTAL")}
            className="flex-1 py-3 rounded-xl border border-white/10 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Trophy className="w-4 h-4 text-pink-400" /> ดูอันดับรวม
          </button>
        </div>
      </div>
    </div>
  );
}
