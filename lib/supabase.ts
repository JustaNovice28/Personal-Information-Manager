import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, Session } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

// Reuse the stored session, or create an anonymous one on first launch.
let pendingSession: Promise<Session | null> | null = null;

// Reuse the stored session, or create an anonymous one on first launch.
// Concurrent callers share one sign-in instead of creating several users.
export function ensureSession(): Promise<Session | null> {
  if (!pendingSession) {
    pendingSession = (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) return data.session;

      const { data: created, error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      return created.session;
    })().finally(() => {
      pendingSession = null;
    });
  }
  return pendingSession;
}
