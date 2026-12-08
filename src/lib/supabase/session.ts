import { cookies } from "next/headers";
import { MEDIA } from "@/config/media";
import {
  DEMO_SESSION_COOKIE,
  parseDemoSession,
} from "@/lib/demo-auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export interface CurrentSession {
  userId: string;
  email: string | null;
  profile: ProfileRow;
  demoMeta?: {
    isVerified?: boolean;
    storeName?: string;
    studentId?: string;
    university?: string;
  };
}

export async function getCurrentUserSession(): Promise<CurrentSession | null> {
  const cookieStore = await cookies();
  const rawDemoCookie = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  const demo = parseDemoSession(rawDemoCookie);

  if (demo) {
    const now = new Date().toISOString();
    return {
      userId: demo.userId,
      email: demo.email,
      profile: {
        id: demo.userId,
        full_name: demo.fullName,
        username: demo.username || "pelanggan",
        phone: demo.phone,
        avatar_url: demo.avatarUrl || MEDIA.avatars.customer1.src,
        role: demo.role,
        is_suspended: false,
        notify_order_updates: demo.notifyOrderUpdates ?? true,
        notify_promos: demo.notifyPromos ?? true,
        created_at: now,
        updated_at: now,
      },
      demoMeta: {
        isVerified: demo.isVerified,
        storeName: demo.storeName,
        studentId: demo.studentId,
        university: demo.university,
      },
    };
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || profile.is_suspended) return null;

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: {
      ...profile,
      username:
        profile.username?.trim() ||
        profile.full_name.toLowerCase().replace(/[^a-z0-9_]/g, "_") ||
        "pelanggan",
      avatar_url: profile.avatar_url?.trim() || MEDIA.avatars.customer1.src,
    },
  };
}
