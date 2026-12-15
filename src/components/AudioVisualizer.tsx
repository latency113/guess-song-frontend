"use client";

import { Disc3 } from "lucide-react";

interface AudioVisualizerProps {
  isPlaying: boolean;
  artworkUrl?: string;
  roundIndex: number;
  totalRounds: number;
  isRevealed?: boolean;
}

export default function AudioVisualizer({
  isPlaying,
  artworkUrl,
  isRevealed = false,
}: AudioVisualizerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-3">
      <div
        className={`relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-zinc-950 p-2 border border-violet-500/30 flex items-center justify-center ${
          isPlaying ? "animate-spin-slow" : ""
        }`}
      >
        <div className="absolute inset-4 rounded-full border border-white/[0.05] pointer-events-none" />
        <div className="absolute inset-8 rounded-full border border-white/[0.05] pointer-events-none" />

        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-violet-600 to-pink-500 p-0.5 flex items-center justify-center relative overflow-hidden">
          {artworkUrl ? (
            <img
              src={artworkUrl}
              alt="Album Cover"
              className={`w-full h-full object-cover rounded-full transition-all duration-300 ${
                isRevealed ? "filter-none scale-100" : "filter blur-[10px] scale-110"
              }`}
            />
          ) : (
            <Disc3 className="w-7 h-7 text-white" />
          )}
          <div className="absolute w-3 h-3 rounded-full bg-zinc-950 border border-zinc-500" />
        </div>
      </div>

      <div className="flex items-end gap-1 h-5 mt-3">
        {[24, 52, 78, 90, 60, 85, 42, 95, 68, 36, 75, 48].map((_, i) => (
          <div
            key={i}
            className={`w-1 rounded-full transition-all duration-200 ${
              isPlaying ? "bg-gradient-to-t from-violet-500 to-pink-400" : "bg-zinc-800 h-1"
            }`}
            style={
              isPlaying
                ? {
                    animation: `equalizer-bar ${0.45 + (i % 4) * 0.15}s ease-in-out infinite`,
                    animationDelay: `${i * 0.05}s`,
                  }
                : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}
