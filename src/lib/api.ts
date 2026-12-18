const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001").replace(/\/+$/, "");

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
}

export interface UserStats {
  totalGames: number;
  totalScore: number;
  highestScore: number;
  combinedCategoryScore?: number;
  categoryScores?: { category: string; bestScore: number }[];
  accuracy: number;
  recentGames: any[];
}

export interface Category {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  group?: "THAI" | "GLOBAL";
}

export interface ArtistItem {
  name: string;
  songCount: number;
  artworkUrl?: string;
  category?: string;
}

export const FALLBACK_CATEGORIES: Category[] = [
  { id: "THAI_HITS", title: "Thai Hits", subtitle: "เพลงไทยฮิตติดชาร์ต", group: "THAI" },
  { id: "THAI_POP", title: "Thai Pop", subtitle: "ป๊อปฟังสบาย ร้องตามได้", group: "THAI" },
  { id: "THAI_ROCK", title: "Thai Rock", subtitle: "ร็อกไทยระดับตำนาน", group: "THAI" },
  { id: "THAI_INDIE", title: "Thai Indie", subtitle: "อินดี้ป๊อป เอกลักษณ์เฉพาะตัว", group: "THAI" },
  { id: "GLOBAL_POP", title: "Global Pop", subtitle: "เพลงสากลฮิตติด Billboard", group: "GLOBAL" },
  { id: "GLOBAL_ROCK", title: "Global Rock", subtitle: "ร็อกและอัลเทอร์เนทีฟระดับโลก", group: "GLOBAL" },
  { id: "GLOBAL_CLASSIC", title: "Global Classics", subtitle: "ตำนานยุค 80s–2000s", group: "GLOBAL" },
];

export const CATEGORY_LABELS: Record<string, string> = {
  ALL: "ทั้งหมด",
  TOTAL: "รวมทุกหมวด",
  THAI_HITS: "Thai Hits",
  THAI_POP: "Thai Pop",
  THAI_ROCK: "Thai Rock",
  THAI_INDIE: "Thai Indie",
  THAI_INDIE_ROCK: "Thai Indie & Rock",
  GLOBAL_POP: "Global Pop",
  GLOBAL_ROCK: "Global Rock",
  GLOBAL_CLASSIC: "Global Classics",
};

export const MODE_LABELS: Record<string, string> = {
  disguised: "ดัดเสียงร้อง",
  instrumental: "ตัดเสียงร้อง",
  normal: "เสียงต้นฉบับ",
};

export interface GameChoice {
  id: string;
  title: string;
  artist: string;
  artworkUrl?: string;
}

export interface GameRound {
  roundIndex: number;
  previewUrl: string;
  youtubeId?: string;
  correctSongId: string;
  artistName?: string;
  choices: GameChoice[];
}

export interface GameSession {
  sessionId: string;
  category: string;
  totalRounds: number;
  timePerRoundSec: number;
  rounds: GameRound[];
}

export interface LeaderboardItem {
  rank: number;
  id: string;
  userId?: string;
  displayName: string;
  username?: string;
  category: string;
  categoriesCount?: number;
  mode?: string;
  score: number;
  correctCount: number;
  totalRounds: number;
  timeTakenSec: number;
  createdAt: string;
}

class ApiClient {
  private getToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem("music_quiz_token");
    }
    return null;
  }

  private getHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = this.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  }

  async getCategories(): Promise<Category[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/game/categories`);
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      return data.categories || [];
    } catch (err) {
      console.error(err);
      return FALLBACK_CATEGORIES;
    }
  }

  async getArtists(q?: string): Promise<ArtistItem[]> {
    try {
      const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
      const res = await fetch(`${API_BASE_URL}/api/game/artists${qs}`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.artists || [];
    } catch {
      return [];
    }
  }

  async createGameSession(category: string, roundsCount: number = 10, artist?: string): Promise<GameSession> {
    const res = await fetch(`${API_BASE_URL}/api/game/create-session`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({ category, roundsCount, ...(artist ? { artist } : {}) }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "ไม่สามารถสร้างรอบเกมได้");
    }
    return await res.json();
  }

  async finishGame(data: {
    category: string;
    mode?: string;
    score: number;
    correctCount: number;
    totalRounds: number;
    timeTakenSec: number;
    guestName?: string;
  }): Promise<{ message: string; record: any; rank?: number }> {
    const res = await fetch(`${API_BASE_URL}/api/game/finish`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "บันทึกคะแนนไม่สำเร็จ");
    }
    return await res.json();
  }

  async getLeaderboard(category?: string, limit: number = 25, mode?: string): Promise<LeaderboardItem[]> {
    try {
      const url = new URL(`${API_BASE_URL}/api/leaderboard`);
      if (category && category !== "ALL") {
        url.searchParams.set("category", category);
      }
      if (mode && mode !== "ALL") {
        url.searchParams.set("mode", mode);
      }
      url.searchParams.set("limit", String(limit));

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      const data = await res.json();
      return data.leaderboard || [];
    } catch (err) {
      console.error(err);
      return [];
    }
  }

  async getGlobalStats(): Promise<{ totalGames: number; highestScore: number; totalUsers: number }> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/leaderboard/stats`);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return await res.json();
    } catch (err) {
      console.error(err);
      return { totalGames: 0, highestScore: 0, totalUsers: 0 };
    }
  }

  async register(data: { username: string; password: string; displayName?: string }) {
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "สมัครสมาชิกไม่สำเร็จ");
    }
    return result;
  }

  async login(data: { username: string; password: string }) {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "เข้าสู่ระบบไม่สำเร็จ");
    }
    return result;
  }

  async getMe(): Promise<{ user: UserProfile; stats: UserStats }> {
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: "GET",
      headers: this.getHeaders(),
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Session หมดอายุ");
    }
    return result;
  }
}

export const api = new ApiClient();
