import { useEffect, useRef } from "react";
import { useAudio } from "@/context/AudioContext";

export type VoicePresetStyle = "chipmunk" | "monster" | "radio" | "normal";
export type GameMode = "disguised" | "instrumental" | "normal";

export function useGameAudio(mode: GameMode) {
  const { effectiveVolume, toggleMute, increaseVolume, decreaseVolume } = useAudio();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const diffGainRef = useRef<GainNode | null>(null);
  const bassGainRef = useRef<GainNode | null>(null);
  const normalGainRef = useRef<GainNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = effectiveVolume;
    if (masterGainRef.current && audioCtxRef.current) {
      try {
        masterGainRef.current.gain.setValueAtTime(effectiveVolume, audioCtxRef.current.currentTime);
      } catch {}
    }
  }, [effectiveVolume]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        toggleMute();
      } else if (e.key === "ArrowUp" || e.key === "+" || e.key === "=") {
        e.preventDefault();
        increaseVolume(0.1);
      } else if (e.key === "ArrowDown" || e.key === "-") {
        e.preventDefault();
        decreaseVolume(0.1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleMute, increaseVolume, decreaseVolume]);

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close();
        } catch {}
      }
    };
  }, []);

  const setupAudioNodes = () => {
    if (!audioRef.current || audioCtxRef.current) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaElementSource(audioRef.current);

      // Center vocal canceler branch (L - R)
      const splitter = ctx.createChannelSplitter(2);
      const inverter = ctx.createGain();
      inverter.gain.value = -1;
      const diffGain = ctx.createGain();
      diffGain.gain.value = mode === "instrumental" ? 1 : 0;
      diffGainRef.current = diffGain;

      source.connect(splitter);
      splitter.connect(diffGain, 0);
      splitter.connect(inverter, 1);
      inverter.connect(diffGain);

      // Low-pass bass/kick fallback so mono tracks are never completely silent in instrumental mode
      const bassFilter = ctx.createBiquadFilter();
      bassFilter.type = "lowpass";
      bassFilter.frequency.setValueAtTime(240, ctx.currentTime);
      const bassGain = ctx.createGain();
      bassGain.gain.value = mode === "instrumental" ? 0.85 : 0;
      bassGainRef.current = bassGain;
      source.connect(bassFilter);
      bassFilter.connect(bassGain);

      // Normal / disguised branch
      const filter = ctx.createBiquadFilter();
      filter.type = "allpass";
      filterNodeRef.current = filter;

      const normalGain = ctx.createGain();
      normalGain.gain.value = mode === "instrumental" ? 0 : 1;
      normalGainRef.current = normalGain;

      source.connect(filter);
      filter.connect(normalGain);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(effectiveVolume, ctx.currentTime);
      masterGainRef.current = masterGain;

      diffGain.connect(masterGain);
      bassGain.connect(masterGain);
      normalGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    } catch (e) {
      console.warn("Web Audio init warning:", e);
    }
  };

  const setBranch = (branch: "instrumental" | "normal") => {
    if (!diffGainRef.current || !normalGainRef.current) return;
    diffGainRef.current.gain.value = branch === "instrumental" ? 1 : 0;
    if (bassGainRef.current) bassGainRef.current.gain.value = branch === "instrumental" ? 0.85 : 0;
    normalGainRef.current.gain.value = branch === "instrumental" ? 0 : 1;
  };

  const applyVoiceDisguise = (style: VoicePresetStyle) => {
    const audio = audioRef.current as any;
    if (!audio) return;
    const setPitchPreserve = (val: boolean) => {
      audio.preservesPitch = val;
      audio.mozPreservesPitch = val;
      audio.webkitPreservesPitch = val;
    };

    try {
      if (style === "chipmunk") {
        setPitchPreserve(false);
        audio.playbackRate = 1.33;
        if (filterNodeRef.current) filterNodeRef.current.type = "allpass";
      } else if (style === "monster") {
        setPitchPreserve(false);
        audio.playbackRate = 0.82;
        if (filterNodeRef.current) filterNodeRef.current.type = "allpass";
      } else if (style === "radio") {
        setPitchPreserve(true);
        audio.playbackRate = 1.0;
        if (filterNodeRef.current && audioCtxRef.current) {
          filterNodeRef.current.type = "bandpass";
          filterNodeRef.current.frequency.setValueAtTime(1300, audioCtxRef.current.currentTime);
          filterNodeRef.current.Q.setValueAtTime(2.2, audioCtxRef.current.currentTime);
        }
      } else {
        setPitchPreserve(true);
        audio.playbackRate = 1.0;
        if (filterNodeRef.current) filterNodeRef.current.type = "allpass";
      }
    } catch {}
  };

  const resumeContext = () => {
    if (audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
  };

  return {
    audioRef,
    effectiveVolume,
    setupAudioNodes,
    setBranch,
    applyVoiceDisguise,
    resumeContext,
  };
}
