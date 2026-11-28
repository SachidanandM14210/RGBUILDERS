import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-project') &&
  !supabaseAnonKey.includes('your-anon-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Subscribe to realtime Postgres changes on any table in the public schema.
 * Calls callback whenever an INSERT, UPDATE, or DELETE happens.
 */
export function subscribeToRealtimeChanges(
  tables: string[],
  callback: (payload: { table: string; eventType: string; new: any; old: any }) => void
): (() => void) | null {
  if (!supabase) return null;

  const channel = supabase.channel('rg-public-realtime-sync');

  for (const table of tables) {
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      (payload) => {
        callback({
          table,
          eventType: payload.eventType,
          new: payload.new,
          old: payload.old,
        });
      }
    );
  }

  channel.subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
