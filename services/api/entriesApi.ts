import { supabase } from "../../lib/supabase";
import { InfoEntry, NewInfoEntry } from "../../types";

interface EntryRow {
  id: string;
  title: string;
  category: string;
  value: string;
  created_at: string;
}

const fromRow = (r: EntryRow): InfoEntry => ({
  id: r.id,
  title: r.title,
  category: r.category,
  value: r.value,
  createdAt: r.created_at,
});

export const entriesApi = {
  // READ all, newest first
  async list(): Promise<InfoEntry[]> {
    const { data, error } = await supabase
      .from("info_entries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as EntryRow[]).map(fromRow);
  },

  // CREATE
  async add(entry: NewInfoEntry): Promise<InfoEntry> {
    const { data, error } = await supabase
      .from("info_entries")
      .insert(entry)
      .select()
      .single();
    if (error) throw error;
    return fromRow(data as EntryRow);
  },

  // DELETE
  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("info_entries").delete().eq("id", id);
    if (error) throw error;
  },
};
