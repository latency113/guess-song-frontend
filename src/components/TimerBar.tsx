"use client";

interface TimerBarProps {
  timeLeft: number;
  totalTime: number;
}

export default function TimerBar({ timeLeft, totalTime }: TimerBarProps) {
  const percentage = Math.max(0, Math.min(100, (timeLeft / totalTime) * 100));
  const barColor =
    timeLeft <= 3
      ? "bg-rose-500"
      : timeLeft <= 5
      ? "bg-pink-500"
      : "bg-gradient-to-r from-violet-500 to-pink-500";
  const textColor =
    timeLeft <= 3 ? "text-rose-400" : timeLeft <= 5 ? "text-pink-400" : "text-violet-300";

  return (
    <div className="w-full max-w-xl mx-auto mb-3">
      <div className="flex items-center justify-between mb-1 text-xs">
        <span className="text-zinc-500">เวลา</span>
        <span className={`font-mono font-semibold tabular-nums ${textColor}`}>
          {timeLeft.toFixed(1)}s
        </span>
      </div>
      <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-100 ease-linear`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
