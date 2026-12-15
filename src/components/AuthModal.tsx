"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { X, Lock, User, ArrowRight, Loader2, Eye, EyeOff, Music2 } from "lucide-react";

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalTab, openAuthModal, login, register } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (authModalTab === "login") {
        await login(username.trim(), password);
      } else {
        await register(username.trim(), password, displayName.trim());
      }
      setUsername("");
      setPassword("");
      setDisplayName("");
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={closeAuthModal}
    >
      <div
        className="relative w-full max-w-md p-6 sm:p-8 rounded-2xl bg-zinc-900 border border-white/10 shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-violet-600 to-pink-500 text-white mb-3">
            <Music2 className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-white">
            {authModalTab === "login" ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            {authModalTab === "login"
              ? "บันทึกสถิติและรวมคะแนนจากทุกหมวดหมู่"
              : "สร้างบัญชีเพื่อเก็บคะแนนและไต่อันดับ"}
          </p>

          <div className="grid grid-cols-2 p-1 bg-zinc-950 rounded-xl border border-white/[0.08] mt-4">
            <button
              type="button"
              onClick={() => {
                setError(null);
                openAuthModal("login");
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                authModalTab === "login"
                  ? "bg-gradient-to-r from-violet-600 to-pink-500 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                openAuthModal("register");
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                authModalTab === "register"
                  ? "bg-gradient-to-r from-violet-600 to-pink-500 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              สมัครสมาชิก
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {authModalTab === "register" && (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">ชื่อที่แสดงในเกม</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="เช่น DJ Pilot"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-sm text-white placeholder-zinc-500 outline-none transition-all"
                />
                <User className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">ชื่อผู้ใช้ (Username)</label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="ภาษาอังกฤษหรือตัวเลข"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-sm text-white placeholder-zinc-500 outline-none transition-all"
              />
              <User className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">รหัสผ่าน</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-zinc-950 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-sm text-white placeholder-zinc-500 outline-none transition-all"
              />
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-2.5 p-0.5 text-zinc-500 hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold text-sm hover:opacity-95 active:scale-[0.99] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                กำลังดำเนินการ...
              </>
            ) : (
              <>
                <span>{authModalTab === "login" ? "เข้าสู่ระบบ" : "สร้างบัญชี"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
