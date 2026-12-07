import * as React from "react";
import { redirect } from "next/navigation";
import { DriverProfileView } from "@/components/driver/driver-profile-view";
import { MEDIA } from "@/config/media";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function DriverProfilePage() {
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "driver") {
    redirect("/driver/login");
  }

  let studentId = session.demoMeta?.studentId ?? "210678912";
  let university = session.demoMeta?.university ?? "Universitas Padamara";

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data: driverRow } = await supabase
      .from("drivers")
      .select("student_id, university")
      .eq("id", session.userId)
      .single();
    if (driverRow) {
      studentId = driverRow.student_id;
      university = driverRow.university;
    }
  }

  return (
    <DriverProfileView
      identity={{
        fullName: session.profile.full_name || "Driver Mahasiswa",
        email: session.email,
        avatarUrl: session.profile.avatar_url || MEDIA.drivers.driver1.src,
        studentId,
        university,
        phone: session.profile.phone ?? "081234560011",
      }}
    />
  );
}

