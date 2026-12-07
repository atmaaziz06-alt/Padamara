import * as React from "react";
import { redirect } from "next/navigation";
import { OrdersTrackingList } from "@/components/customer/orders-tracking-list";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function CustomerOrdersPage() {
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "customer") {
    redirect("/login?next=/orders");
  }

  return <OrdersTrackingList isDemoMode={!isSupabaseConfigured()} />;
}
