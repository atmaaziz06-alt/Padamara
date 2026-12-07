import * as React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "admin") {
    redirect("/admin/login");
  }

  return (
    <AdminShell adminName={session.profile.full_name}>{children}</AdminShell>
  );
}
