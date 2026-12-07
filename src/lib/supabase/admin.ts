import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import {
  getSupabasePublicEnv,
  getSupabaseServiceRoleKey,
} from "@/lib/supabase/env";

/**
 * Server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Strictly used for privileged operations like assigning merchant/driver roles
 * during registration and generating admin signed URLs. Never import in client files.
 */
export function createAdminSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("Admin Supabase client hanya boleh dijalankan di server.");
  }

  const env = getSupabasePublicEnv();
  const serviceKey = getSupabaseServiceRoleKey();

  if (!env || !serviceKey) {
    throw new Error(
      "Konfigurasi SUPABASE_SERVICE_ROLE_KEY belum diatur di .env.local."
    );
  }

  return createClient<Database>(env.url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

