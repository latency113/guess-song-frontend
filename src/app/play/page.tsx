"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, CATEGORY_LABELS, GameRound, GameChoice } from "@/lib/api";
import { soundEngine } from "@/lib/audio";
import { useGameAudio, GameMode, VoicePresetStyle } from "@/hooks/useGameAudio";
import VolumeControl from "@/components/VolumeControl";
import AudioVisualizer from "@/components/AudioVisualizer";
import TimerBar from "@/components/TimerBar";
import { Flame, CheckCircle2, XCircle, Play, RotateCcw, Loader2, RotateCw, Mic2 } from "lucide-react";

const ROUND_TIME_SEC = 15;

const VOICE_PRESETS: { id: string; label: string; style: VoicePresetStyle }[] = [
  { id: "chipmunk", label: "ชิปมังก์", style: "chipmunk" },
  { id: "monster", label: "มอนสเตอร์", style: "monster" },
  { id: "radio", label: "วิทยุ", style: "radio" },
];

function GamePlayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") || "THAI_HITS";
  const artist = searchParams.get("artist") || undefined;
  const roundsCount = parseInt(searchParams.get("rounds") || "10", 10);

  const rawMode = searchParams.get("mode");
  const mode: GameMode =
    rawMode === "disguised" || rawMode === "instrumental" || rawMode === "normal" ? rawMode : "disguised";
  const voiceParam = searchParams.get("voice") || "random";

  const [rounds, setRounds] = useState<GameRound[]>([]);
  const [currentRoundIdx, setCurrentRoundIdx] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [timeLeft, setTimeLeft] = useState(ROUND_TIME_SEC);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [activeVoice, setActiveVoice] = useState(VOICE_PRESETS[0]);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [lastRoundScore, setLastRoundScore] = useState<number | null>(null);

  const { audioRef, effectiveVolume, setupAudioNodes, setBranch, applyVoiceDisguise, resumeContext } =
    useGameAudio(mode);

  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const nextRoundTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const roundStartTimeRef = useRef(0);
  const isAnsweredRef = useRef(false);
  const currentRoundIdxRef = useRef(0);
  const scoreRef = useRef(0);
  const correctCountRef = useRef(0);
  const streakRef = useRef(0);
  const totalTimeSpentRef = useRef(0);
  const roundsRef = useRef<GameRound[]>([]);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    api
      .createGameSession(category, roundsCount, artist)
      .then((session) => {
        if (!session.rounds?.length) throw new Error("ไม่มีข้อมูลเพลงในหมวดหมู่นี้");
        setRounds(session.rounds);
        roundsRef.current = session.rounds;
      })
      .catch((err: any) => setError(err.message || "ไม่สามารถโหลดข้อมูลเกมได้"))
      .finally(() => setIsLoading(false));
  }, [category, roundsCount, artist]);

  useEffect(() => () => stopTimersAndAudio(), []);

  const stopTimersAndAudio = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (nextRoundTimeoutRef.current) clearTimeout(nextRoundTimeoutRef.current);
    timerIntervalRef.current = null;
    nextRoundTimeoutRef.current = null;
    audioRef.current?.pause();
    setIsPlayingAudio(false);
  };

  const getRoundVoice = (idx: number) => {
    if (mode !== "disguised") {
      return { id: mode, label: mode === "instrumental" ? "ตัดเสียงร้อง" : "ต้นฉบับ", style: "normal" as const };
    }
    return VOICE_PRESETS.find((v) => v.id === voiceParam) || VOICE_PRESETS[idx % VOICE_PRESETS.length];
  };

  const playAudioWithMode = (style: VoicePresetStyle) => {
    if (!audioRef.current) return;
    resumeContext();
    setBranch(mode === "instrumental" && !isAnsweredRef.current ? "instrumental" : "normal");
    audioRef.current.volume = effectiveVolume;
    applyVoiceDisguise(style);
    audioRef.current
      .play()
      .then(() => {
        applyVoiceDisguise(style);
        setIsPlayingAudio(true);
      })
      .catch(() => {});
  };

  const startRound = (round: GameRound, idx: number) => {
    stopTimersAndAudio();
    currentRoundIdxRef.current = idx;
    setCurrentRoundIdx(idx);
    isAnsweredRef.current = false;
    setIsAnswered(false);
    setSelectedChoiceId(null);
    setLastRoundScore(null);
    setAudioError(false);
    setTimeLeft(ROUND_TIME_SEC);

    const voice = getRoundVoice(idx);
    setActiveVoice(voice);

    if (audioRef.current) {
      audioRef.current.src = round.previewUrl;
      audioRef.current.currentTime = 0;
      playAudioWithMode(voice.style);
    }

    roundStartTimeRef.current = Date.now();
    timerIntervalRef.current = setInterval(() => {
      if (isAnsweredRef.current) return;
      const elapsed = (Date.now() - roundStartTimeRef.current) / 1000;
      const remaining = Math.max(0, ROUND_TIME_SEC - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 3 && Math.floor(remaining * 10) % 10 === 0 && remaining > 0) soundEngine.playTick();
      if (remaining <= 0) handleTimeOut();
    }, 100);
  };

  const advanceRound = (delayMs: number) => {
    nextRoundTimeoutRef.current = setTimeout(() => {
      const nextIdx = currentRoundIdxRef.current + 1;
      if (nextIdx < roundsRef.current.length) {
        startRound(roundsRef.current[nextIdx], nextIdx);
      } else {
        stopTimersAndAudio();
        soundEngine.playFanfare();
        sessionStorage.setItem(
          "music_quiz_last_result",
          JSON.stringify({
            category,
            mode,
            voice: voiceParam,
            score: scoreRef.current,
            correctCount: correctCountRef.current,
            totalRounds: roundsRef.current.length,
            timeTakenSec: parseFloat(totalTimeSpentRef.current.toFixed(1)),
          })
        );
        router.push("/result");
      }
    }, delayMs);
  };

  const handleTimeOut = () => {
    if (isAnsweredRef.current) return;
    isAnsweredRef.current = true;
    setIsAnswered(true);
    stopTimersAndAudio();
    streakRef.current = 0;
    setStreak(0);
    setLastRoundScore(0);
    soundEngine.playWrong();
    setBranch("normal");
    applyVoiceDisguise("normal");
    totalTimeSpentRef.current += ROUND_TIME_SEC;
    advanceRound(2000);
  };

  const handleSelectChoice = (choice: GameChoice) => {
    if (isAnsweredRef.current) return;
    isAnsweredRef.current = true;
    setIsAnswered(true);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    const roundDuration = Math.min((Date.now() - roundStartTimeRef.current) / 1000, ROUND_TIME_SEC);
    totalTimeSpentRef.current += roundDuration;
    setSelectedChoiceId(choice.id);

    const currentRound = roundsRef.current[currentRoundIdxRef.current];
    if (choice.id === currentRound?.correctSongId) {
      soundEngine.playCorrect();
      const remaining = Math.max(0, ROUND_TIME_SEC - roundDuration);
      const earned = Math.max(100, Math.round(1500 * (remaining / ROUND_TIME_SEC))) + streakRef.current * 50;
      scoreRef.current += earned;
      setScore(scoreRef.current);
      streakRef.current += 1;
      setStreak(streakRef.current);
      correctCountRef.current += 1;
      setLastRoundScore(earned);
    } else {
      soundEngine.playWrong();
      streakRef.current = 0;
      setStreak(0);
      setLastRoundScore(0);
    }

    setBranch("normal");
    applyVoiceDisguise("normal");
    audioRef.current?.play().then(() => setIsPlayingAudio(true)).catch(() => {});
    advanceRound(2100);
  };

  const handleStartFirstRound = () => {
    setHasStarted(true);
    setupAudioNodes();
    scoreRef.current = 0;
    correctCountRef.current = 0;
    streakRef.current = 0;
    totalTimeSpentRef.current = 0;
    if (roundsRef.current.length > 0) startRound(roundsRef.current[0], 0);
  };

  const audioEl = (
    <audio
      ref={audioRef}
      crossOrigin="anonymous"
      preload="auto"
      className="hidden"
      onError={() => {
        setIsPlayingAudio(false);
        setAudioError(true);
      }}
      onPlay={() => {
        if (!isAnsweredRef.current && mode === "disguised") applyVoiceDisguise(activeVoice.style);
      }}
    />
  );

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-7 h-7 text-violet-400 animate-spin mb-3" />
        <p className="text-sm text-zinc-400">กำลังโหลดเพลง...</p>
      </div>
    );
  }

  if (error || rounds.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <XCircle className="w-10 h-10 text-rose-400 mb-3" />
        <p className="text-sm text-zinc-300 mb-4">{error || "ไม่พบเพลงในหมวดหมู่ที่เลือก"}</p>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" /> กลับหน้าแรก
        </button>
      </div>
    );
  }

  if (!hasStarted) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        {audioEl}
        <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-zinc-900/70 border border-white/10 text-center">
          <div className="inline-block px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-semibold text-violet-300 mb-3">
            {artist ? `ศิลปิน: ${artist}` : CATEGORY_LABELS[category] || category} · {rounds.length} ข้อ
          </div>
          <h2 className="text-xl font-bold text-white mb-2">พร้อมเริ่มหรือยัง?</h2>
          <p className="text-xs text-zinc-400 mb-6">
            ฟังเสียง {ROUND_TIME_SEC} วินาทีต่อข้อ ยิ่งตอบเร็วยิ่งได้คะแนนสูง
          </p>
          <div className="mb-6 text-left">
            <VolumeControl variant="panel" showShortcutsHint={true} />
          </div>
          <button
            onClick={handleStartFirstRound}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold text-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>เริ่มเล่น</span>
          </button>
        </div>
      </div>
    );
  }

  const currentRound = rounds[currentRoundIdx];

  return (
    <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col justify-between">
      {audioEl}

      <div className="flex items-center justify-between py-2.5 px-4 rounded-xl bg-zinc-900/70 border border-white/[0.08] mb-4">
        <div className="text-sm font-semibold text-white">
          {currentRoundIdx + 1} <span className="text-zinc-500 font-normal">/ {rounds.length}</span>
        </div>

        <div className="flex items-center gap-2">
          {streak > 1 && (
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-300 text-xs font-semibold">
              <Flame className="w-3.5 h-3.5" /> x{streak}
            </span>
          )}
          <span className="px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-medium text-violet-300">
            {isAnswered ? "เฉลย" : activeVoice.label}
          </span>
        </div>

        <div className="text-sm font-bold text-pink-400 tabular-nums">{score.toLocaleString()} pts</div>
      </div>

      <div className="relative my-2">
        <AudioVisualizer
          isPlaying={isPlayingAudio}
          artworkUrl={isAnswered ? currentRound.choices.find((c) => c.id === currentRound.correctSongId)?.artworkUrl : undefined}
          roundIndex={currentRoundIdx + 1}
          totalRounds={rounds.length}
          isRevealed={isAnswered}
        />
        {lastRoundScore !== null && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none">
            <div
              className={`px-4 py-2 rounded-xl text-sm font-bold text-white shadow-lg ${
                lastRoundScore > 0 ? "bg-emerald-600" : "bg-rose-600"
              }`}
            >
              {lastRoundScore > 0 ? `+${lastRoundScore}` : "0"} pts
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2.5 my-3">
        <button
          type="button"
          disabled={isAnswered}
          onClick={() => {
            if (isAnsweredRef.current || !audioRef.current) return;
            setAudioError(false);
            audioRef.current.currentTime = 0;
            playAudioWithMode(activeVoice.style);
          }}
          className="py-2 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/[0.08] text-xs font-medium text-zinc-200 flex items-center gap-2 disabled:opacity-40 transition-colors"
        >
          <RotateCw className={`w-3.5 h-3.5 text-violet-400 ${isPlayingAudio ? "animate-spin" : ""}`} />
          <span>{audioError ? "ลองใหม่" : "ฟังซ้ำ"}</span>
        </button>
        <VolumeControl variant="full" />
      </div>

      <TimerBar timeLeft={timeLeft} totalTime={ROUND_TIME_SEC} />

      {currentRound.artistName && (
        <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-zinc-400">
          <Mic2 className="w-3.5 h-3.5 text-pink-400" />
          <span>ศิลปิน:</span>
          <span className="text-white font-semibold">{currentRound.artistName}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3 mb-4">
        {currentRound.choices.map((choice, idx) => {
          const isSelected = selectedChoiceId === choice.id;
          const isCorrect = choice.id === currentRound.correctSongId;

          let style = "bg-zinc-900/60 border-white/[0.08] hover:bg-violet-500/10 hover:border-violet-500/50 text-white";
          if (isAnswered) {
            if (isCorrect) style = "bg-emerald-500/15 border-emerald-500/60 text-emerald-200";
            else if (isSelected) style = "bg-rose-500/15 border-rose-500/60 text-rose-200";
            else style = "bg-zinc-900/30 border-white/[0.04] opacity-40";
          }

          return (
            <button
              key={choice.id}
              disabled={isAnswered}
              onClick={() => handleSelectChoice(choice)}
              className={`text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 active:scale-[0.99] ${style}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-violet-500/10 border border-violet-500/20 shrink-0 flex items-center justify-center overflow-hidden">
                  {isAnswered && choice.artworkUrl ? (
                    <img src={choice.artworkUrl} alt={choice.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs font-mono font-bold text-violet-300">0{idx + 1}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-sm truncate">{choice.title}</div>
                  {isAnswered && <div className="text-xs text-zinc-400 truncate">{choice.artist}</div>}
                </div>
              </div>

              {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function GamePlayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-7 h-7 text-violet-400 animate-spin" />
        </div>
      }
    >
      <GamePlayContent />
    </Suspense>
  );
}
