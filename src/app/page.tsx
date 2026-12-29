"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ArtistItem, Category, LeaderboardItem, MODE_LABELS } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import CategoryCard from "@/components/CategoryCard";
import { Trophy, ArrowRight, Mic2, MicOff, Volume2, Headphones, Zap, Disc3, Play, Search, User } from "lucide-react";

const MODES = [
  { id: "disguised" as const, label: "ดัดเสียงร้อง", desc: "เปลี่ยนโทนเสียงร้องให้จำยาก", icon: Mic2 },
  { id: "instrumental" as const, label: "ตัดเสียงร้อง", desc: "เหลือเฉพาะเสียงดนตรี", icon: MicOff },
  { id: "normal" as const, label: "เสียงต้นฉบับ", desc: "เปิดเพลงแบบไม่ดัดเสียง", icon: Volume2 },
];

const VOICES = [
  { id: "random" as const, label: "สุ่มทุกข้อ" },
  { id: "chipmunk" as const, label: "ชิปมังก์" },
  { id: "monster" as const, label: "มอนสเตอร์" },
  { id: "radio" as const, label: "วิทยุ" },
];

export default function HomePage() {
  const router = useRouter();
  const { user, openAuthModal } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectionTab, setSelectionTab] = useState<"category" | "artist">("category");
  const [selectedCategory, setSelectedCategory] = useState("THAI_HITS");
  const [artists, setArtists] = useState<ArtistItem[]>([]);
  const [artistQuery, setArtistQuery] = useState("");
  const [selectedArtist, setSelectedArtist] = useState<ArtistItem | null>(null);
  const [roundsCount, setRoundsCount] = useState(10);
  const [gameMode, setGameMode] = useState<"disguised" | "instrumental" | "normal">("disguised");
  const [voiceStyle, setVoiceStyle] = useState<"random" | "chipmunk" | "monster" | "radio">("random");
  const [leaderboardMode, setLeaderboardMode] = useState("ALL");
  const [topScores, setTopScores] = useState<LeaderboardItem[]>([]);

  useEffect(() => {
    const savedMode = localStorage.getItem("music_quiz_last_mode");
    if (savedMode === "disguised" || savedMode === "instrumental" || savedMode === "normal") setGameMode(savedMode);
    const savedVoice = localStorage.getItem("music_quiz_last_voice");
    if (savedVoice === "random" || savedVoice === "chipmunk" || savedVoice === "monster" || savedVoice === "radio") setVoiceStyle(savedVoice);
    const savedCat = localStorage.getItem("music_quiz_last_category");
    if (savedCat) setSelectedCategory(savedCat);
  }, []);

  useEffect(() => {
    Promise.all([api.getCategories(), api.getLeaderboard("TOTAL", 3, leaderboardMode)])
      .then(([cats, lb]) => {
        setCategories(cats);
        setTopScores(lb);
      })
      .catch(() => {});
  }, [leaderboardMode]);

  useEffect(() => {
    if (selectionTab !== "artist") return;
    const t = setTimeout(() => {
      api.getArtists(artistQuery).then((list) => {
        setArtists(list);
        if (!selectedArtist && list.length > 0) setSelectedArtist(list[0]);
      });
    }, 200);
    return () => clearTimeout(t);
  }, [selectionTab, artistQuery]);

  const handleStartGame = () => {
    localStorage.setItem("music_quiz_last_mode", gameMode);
    localStorage.setItem("music_quiz_last_category", selectedCategory);
    localStorage.setItem("music_quiz_last_voice", voiceStyle);
    if (selectionTab === "artist" && selectedArtist) {
      const cat = selectedArtist.category || "THAI_HITS";
      router.push(
        `/play?artist=${encodeURIComponent(selectedArtist.name)}&category=${cat}&rounds=${roundsCount}&mode=${gameMode}&voice=${voiceStyle}`
      );
      return;
    }
    router.push(`/play?category=${selectedCategory}&rounds=${roundsCount}&mode=${gameMode}&voice=${voiceStyle}`);
  };

  const thaiCategories = categories.filter((c) => c.group === "THAI" || c.id.startsWith("THAI"));
  const globalCategories = categories.filter((c) => c.group === "GLOBAL" || c.id.startsWith("GLOBAL"));

  const isInvalidRounds = !Number.isInteger(roundsCount) || roundsCount < 1 || roundsCount > 30;
  const artistNotEnoughSongs =
    selectionTab === "artist" && selectedArtist !== null && roundsCount > selectedArtist.songCount;
  const canStart =
    !isInvalidRounds &&
    !artistNotEnoughSongs &&
    (selectionTab === "category" || selectedArtist !== null);

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 pt-10 pb-20">
      {/* Music Quiz Hero */}
      <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 rounded-2xl bg-gradient-to-br from-violet-950/50 via-zinc-900/80 to-pink-950/30 border border-violet-500/20">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-semibold mb-3">
            <Headphones className="w-3.5 h-3.5 text-pink-400" />
            <span>เกมทายเพลงจากเสียงดนตรี</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            ทายเพลงจาก<span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">ท่อนฮิต</span>
          </h1>
          <p className="mt-2 text-sm text-zinc-300">
            ฟังท่อนเพลง 15 วินาที ยิ่งทายเร็วยิ่งได้คะแนนเยอะ สะสมคะแนนรวมทุกหมวดหมู่
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-violet-400" /> 1. ฟังท่อนฮิต
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-pink-400" /> 2. ตอบให้ไว
            </span>
            <span className="flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-violet-400" /> 3. เก็บแต้มรวมทุกหมวด
            </span>
          </div>
        </div>

        {/* Spinning Vinyl Accent */}
        <div className="hidden sm:flex flex-col items-center shrink-0 pr-2">
          <div className="w-24 h-24 rounded-full bg-zinc-950 border-2 border-violet-500/40 p-2 flex items-center justify-center animate-spin-slow">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center">
              <Disc3 className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-end gap-1 h-4 mt-2.5">
            {[35, 80, 55, 95, 45, 75, 40].map((_, i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-gradient-to-t from-violet-500 to-pink-400"
                style={{
                  animation: `equalizer-bar ${0.5 + (i % 3) * 0.15}s ease-in-out infinite`,
                  animationDelay: `${i * 0.08}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Mode Selection */}
      <section className="mb-9">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
          โหมดการทายเพลง
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = gameMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setGameMode(m.id);
                  localStorage.setItem("music_quiz_last_mode", m.id);
                }}
                className={`text-left p-4 rounded-xl border transition-all ${
                  active
                    ? "bg-violet-500/15 border-violet-500 ring-1 ring-violet-500/30"
                    : "bg-zinc-900/50 border-white/[0.08] hover:border-violet-500/40 hover:bg-zinc-900"
                }`}
              >
                <div className="flex items-center gap-2.5 mb-1">
                  <Icon className={`w-4 h-4 ${active ? "text-violet-400" : "text-zinc-400"}`} />
                  <span className="font-semibold text-sm text-white">{m.label}</span>
                </div>
                <p className="text-xs text-zinc-400">{m.desc}</p>
              </button>
            );
          })}
        </div>

        {gameMode === "disguised" && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-zinc-500 mr-1">เสียง:</span>
            {VOICES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setVoiceStyle(v.id);
                  localStorage.setItem("music_quiz_last_voice", v.id);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  voiceStyle === v.id
                    ? "bg-pink-500 text-white border-pink-500"
                    : "bg-zinc-900/60 text-zinc-400 border-white/[0.08] hover:border-pink-500/40 hover:text-white"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Categories / Artist Section */}
      <section className="mb-9">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1 bg-zinc-900 p-0.5 rounded-lg border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setSelectionTab("category")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                selectionTab === "category" ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              แนวเพลง
            </button>
            <button
              type="button"
              onClick={() => setSelectionTab("artist")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                selectionTab === "artist" ? "bg-pink-500 text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              ศิลปินรายบุคคล
            </button>
          </div>
          <div className="flex items-center gap-1.5 bg-zinc-900 p-0.5 rounded-lg border border-white/[0.08]">
            {[5, 10, 15, 20].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setRoundsCount(count)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  roundsCount === count
                    ? "bg-violet-600 text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {count}
              </button>
            ))}
            <div className="flex items-center gap-1 pl-1 pr-1.5 border-l border-white/10">
              <input
                type="number"
                min={1}
                max={30}
                value={Number.isNaN(roundsCount) ? "" : roundsCount}
                onChange={(e) => setRoundsCount(parseInt(e.target.value, 10))}
                className="w-11 py-0.5 px-1.5 rounded bg-zinc-950 border border-white/10 text-xs text-center text-white outline-none focus:border-violet-500"
                aria-label="กำหนดจำนวนข้อเอง"
              />
              <span className="text-[11px] text-zinc-400">ข้อ</span>
            </div>
          </div>
        </div>

        {selectionTab === "category" ? (
          <div className="space-y-4">
            {thaiCategories.length > 0 && (
              <div>
                <div className="text-[11px] font-medium text-zinc-500 mb-2">เพลงไทย (Thai)</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {thaiCategories.map((cat) => (
                    <CategoryCard
                      key={cat.id}
                      category={cat}
                      isSelected={selectedCategory === cat.id}
                      onSelect={(id) => {
                        setSelectedCategory(id);
                        localStorage.setItem("music_quiz_last_category", id);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {globalCategories.length > 0 && (
              <div>
                <div className="text-[11px] font-medium text-zinc-500 mb-2">เพลงสากล (Global)</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {globalCategories.map((cat) => (
                    <CategoryCard
                      key={cat.id}
                      category={cat}
                      isSelected={selectedCategory === cat.id}
                      onSelect={(id) => {
                        setSelectedCategory(id);
                        localStorage.setItem("music_quiz_last_category", id);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={artistQuery}
                onChange={(e) => setArtistQuery(e.target.value)}
                placeholder="ค้นหาศิลปิน เช่น ILLSLICK, Three Man Down, Bodyslam, Taylor Swift..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900 border border-white/[0.08] focus:border-violet-500 text-sm text-white placeholder-zinc-500 outline-none"
              />
            </div>

            {artists.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4 text-center">ไม่พบศิลปินที่ค้นหา</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-64 overflow-y-auto pr-1">
                {artists.map((a) => {
                  const active = selectedArtist?.name === a.name;
                  return (
                    <button
                      key={a.name}
                      type="button"
                      onClick={() => setSelectedArtist(a)}
                      className={`text-left p-3 rounded-xl border transition-all flex items-center gap-2.5 ${
                        active
                          ? "bg-gradient-to-br from-violet-500/20 to-pink-500/10 border-pink-500 ring-1 ring-pink-500/30"
                          : "bg-zinc-900/50 border-white/[0.08] hover:border-violet-500/40"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-zinc-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {a.artworkUrl ? (
                          <img src={a.artworkUrl} alt={a.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-4 h-4 text-zinc-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{a.name}</div>
                        <div className="text-[11px] text-zinc-400">{a.songCount} เพลง</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {(isInvalidRounds || artistNotEnoughSongs) && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              {isInvalidRounds
                ? "กรุณากำหนดจำนวนข้อระหว่าง 1 ถึง 30 ข้อ"
                : `ศิลปิน "${selectedArtist?.name}" มีเพลงในระบบ ${selectedArtist?.songCount} เพลง (ไม่พอสำหรับ ${roundsCount} ข้อ)`}
            </span>
            {artistNotEnoughSongs && selectedArtist && (
              <button
                type="button"
                onClick={() => setRoundsCount(Math.min(selectedArtist.songCount, 30))}
                className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-white font-semibold"
              >
                ตั้งเป็น {Math.min(selectedArtist.songCount, 30)} ข้อ
              </button>
            )}
          </div>
        )}

        <div className="mt-7 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            disabled={!canStart}
            onClick={handleStartGame}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold text-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>เริ่มทายเพลง ({Number.isNaN(roundsCount) ? 0 : roundsCount} ข้อ)</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {!user && (
            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl border border-white/10 bg-zinc-900/50 text-zinc-300 text-sm font-medium hover:border-violet-500/40 hover:text-white transition-colors"
            >
              สมัครสมาชิกเพื่อเก็บสถิติ
            </button>
          )}
        </div>
      </section>

      {/* Top 3 Total Score Leaderboard */}
      <section className="pt-6 border-t border-white/[0.08]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Trophy className="w-4 h-4 text-pink-400" />
            <span>คะแนนรวมทุกหมวดหมู่สูงสุด</span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {[
              { id: "ALL", label: "ทั้งหมด" },
              { id: "disguised", label: "ดัดเสียง" },
              { id: "instrumental", label: "ตัดเสียง" },
              { id: "normal", label: "ปกติ" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLeaderboardMode(m.id)}
                className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                  leaderboardMode === m.id
                    ? "bg-violet-500/20 text-violet-300 font-semibold"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {m.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => router.push(`/leaderboard?category=TOTAL&mode=${leaderboardMode}`)}
              className="ml-2 text-xs font-medium text-violet-400 hover:text-pink-400 flex items-center gap-1"
            >
              ดูทั้งหมด <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {topScores.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4">ยังไม่มีสถิติในโหมดนี้</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {topScores.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-zinc-900/50 border border-white/[0.08] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-bold text-violet-400">#{item.rank}</span>
                    <span className="text-[11px] text-zinc-500">
                      {item.categoriesCount ? `${item.categoriesCount} หมวด` : MODE_LABELS[item.mode || "disguised"]}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white truncate">{item.displayName}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-pink-400">{item.score.toLocaleString()}</div>
                  <div className="text-[11px] text-zinc-500">
                    {item.correctCount}/{item.totalRounds} เพลง
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
