"use client";

import { useState, useRef, useEffect } from "react";
import { useAudio } from "@/context/AudioContext";
import { Volume2, Volume1, VolumeX, Minus, Plus } from "lucide-react";

interface VolumeControlProps {
  variant?: "compact" | "full" | "panel";
  className?: string;
  showShortcutsHint?: boolean;
}

export default function VolumeControl({
  variant = "full",
  className = "",
  showShortcutsHint = false,
}: VolumeControlProps) {
  const { volume, isMuted, effectiveVolume, setVolume, toggleMute, increaseVolume, decreaseVolume } =
    useAudio();
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [isOpen]);

  const percent = Math.round(effectiveVolume * 100);
  const sliderBg = `linear-gradient(to right, #7c3aed 0%, #ec4899 ${percent}%, #27272a ${percent}%, #27272a 100%)`;

  const VolumeIcon = ({ size = "w-4 h-4" }: { size?: string }) =>
    isMuted || volume === 0 ? (
      <VolumeX className={`${size} text-rose-400`} />
    ) : volume < 0.5 ? (
      <Volume1 className={`${size} text-zinc-300`} />
    ) : (
      <Volume2 className={`${size} text-violet-400`} />
    );

  if (variant === "compact") {
    return (
      <div
        ref={popoverRef}
        className={`relative flex items-center ${className}`}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <button
          type="button"
          onClick={toggleMute}
          className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] hover:border-violet-500/40 transition-colors relative"
          title={isMuted ? "เปิดเสียง" : `ปิดเสียง (${percent}%)`}
        >
          <VolumeIcon />
          {isMuted && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-500" />}
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full mt-2 z-50 flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 shadow-xl w-44">
            <button type="button" onClick={toggleMute} className="p-1 rounded hover:bg-white/10">
              <VolumeIcon size="w-3.5 h-3.5" />
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={effectiveVolume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-pink-500"
              style={{ background: sliderBg }}
            />
            <span className="text-[11px] font-mono font-semibold text-zinc-300 w-8 text-right">{percent}%</span>
          </div>
        )}
      </div>
    );
  }

  if (variant === "panel") {
    return (
      <div className={`p-4 rounded-xl bg-zinc-950/70 border border-white/[0.08] ${className}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleMute} className="p-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08]">
              <VolumeIcon />
            </button>
            <span className="text-xs font-semibold text-zinc-200">ระดับเสียงเพลง</span>
          </div>
          <span className="text-xs font-mono font-semibold text-pink-400">
            {isMuted ? "ปิดเสียง" : `${percent}%`}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => decreaseVolume(0.1)}
            disabled={effectiveVolume <= 0}
            className="p-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-zinc-300 disabled:opacity-40"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={effectiveVolume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-pink-500"
            style={{ background: sliderBg }}
          />
          <button
            type="button"
            onClick={() => increaseVolume(0.1)}
            disabled={effectiveVolume >= 1}
            className="p-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-zinc-300 disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {showShortcutsHint && (
          <div className="mt-2 text-[10px] text-zinc-500 text-center">
            คีย์ลัด: <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10">M</kbd> ปิดเสียง ·{" "}
            <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10">↑</kbd>{" "}
            <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10">↓</kbd> ปรับเสียง
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/[0.08] ${className}`}>
      <button type="button" onClick={toggleMute} className="p-1 rounded-lg hover:bg-white/10">
        <VolumeIcon />
      </button>
      <button
        type="button"
        onClick={() => decreaseVolume(0.1)}
        disabled={effectiveVolume <= 0}
        className="p-1 rounded-lg text-zinc-400 hover:bg-white/10 disabled:opacity-30"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={effectiveVolume}
        onChange={(e) => setVolume(parseFloat(e.target.value))}
        className="w-20 sm:w-28 h-1.5 rounded-lg appearance-none cursor-pointer accent-pink-500"
        style={{ background: sliderBg }}
      />
      <button
        type="button"
        onClick={() => increaseVolume(0.1)}
        disabled={effectiveVolume >= 1}
        className="p-1 rounded-lg text-zinc-400 hover:bg-white/10 disabled:opacity-30"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      <span className="text-[11px] font-mono font-semibold text-pink-400 w-8 text-right">
        {isMuted ? "MUTE" : `${percent}%`}
      </span>
    </div>
  );
}
