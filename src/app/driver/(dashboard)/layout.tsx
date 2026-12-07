import * as React from "react";
import { redirect } from "next/navigation";
import { DriverShell } from "@/components/driver/driver-shell";
import { VerificationHoldingScreen } from "@/components/shared/verification-holding-screen";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function DriverDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "driver") {
    redirect("/driver/login");
  }

  if (!isSupabaseConfigured()) {
    if (session.demoMeta?.isVerified === false) {
      return (
        <VerificationHoldingScreen
          role="driver"
          title={`${session.profile.full_name} · NIM ${session.demoMeta.studentId ?? "-"}`}
          subtitle={`Foto KTM Anda dari ${session.demoMeta.university ?? "kampus Anda"} sedang diperiksa oleh admin PADAMARA.`}
        />
      );
    }
    return (
      <DriverShell
        driverName={session.profile.full_name}
        driverAvatar={session.profile.avatar_url}
      >
        {children}
      </DriverShell>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data: driver } = await supabase
    .from("drivers")
    .select("id, student_id, university, is_verified, rejection_reason")
    .eq("id", session.userId)
    .single();

  if (!driver || !driver.is_verified) {
    return (
      <VerificationHoldingScreen
        role="driver"
        title={`${session.profile.full_name} · NIM ${driver?.student_id ?? "-"}`}
        subtitle={`Foto KTM Anda dari ${driver?.university ?? "kampus Anda"} sedang diperiksa oleh admin PADAMARA.`}
        rejectionReason={driver?.rejection_reason}
      />
    );
  }

  return (
    <DriverShell
      driverName={session.profile.full_name}
      driverAvatar={session.profile.avatar_url}
    >
      {children}
    </DriverShell>
  );
}
