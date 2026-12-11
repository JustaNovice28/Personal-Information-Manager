import { supabase } from "../../lib/supabase";
import { StudentProfile } from "../../types";

// Shape of a row as it exists in the Supabase "profiles" table
interface ProfileRow {
  name: string;
  course: string;
  year: string;
  student_id: string;
  avatar_uri: string | null;
  last_verified_lat: number | null;
  last_verified_lng: number | null;
  last_verified_at: string | null;
}

// database row -> app object
const fromRow = (r: ProfileRow): StudentProfile => ({
  name: r.name,
  course: r.course,
  year: r.year,
  studentId: r.student_id,
  avatarUri: r.avatar_uri ?? undefined,
  lastVerifiedLocation:
    r.last_verified_lat !== null &&
    r.last_verified_lng !== null &&
    r.last_verified_at
      ? {
          latitude: r.last_verified_lat,
          longitude: r.last_verified_lng,
          timestamp: new Date(r.last_verified_at).getTime(),
        }
      : undefined,
});

// app object -> database row
const toRow = (p: StudentProfile) => ({
  name: p.name,
  course: p.course,
  year: p.year,
  student_id: p.studentId,
  avatar_uri: p.avatarUri ?? null,
  last_verified_lat: p.lastVerifiedLocation?.latitude ?? null,
  last_verified_lng: p.lastVerifiedLocation?.longitude ?? null,
  last_verified_at: p.lastVerifiedLocation
    ? new Date(p.lastVerifiedLocation.timestamp).toISOString()
    : null,
  updated_at: new Date().toISOString(),
});

export const profileApi = {
  // READ: RLS already limits this to your own row
  async fetch(): Promise<StudentProfile | null> {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? fromRow(data as ProfileRow) : null;
  },

  // CREATE or UPDATE: one profile per user
  async save(profile: StudentProfile): Promise<StudentProfile> {
    const { data, error } = await supabase
      .from("profiles")
      .upsert(toRow(profile), { onConflict: "user_id" })
      .select()
      .single();
    if (error) throw error;
    return fromRow(data as ProfileRow);
  },

  // DELETE
  async remove(): Promise<void> {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) throw new Error("No active session");
    const { error } = await supabase
      .from("profiles")
      .delete()
      .eq("user_id", userId);
    if (error) throw error;
  },
};
