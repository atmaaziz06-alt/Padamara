import * as React from "react";
import { redirect } from "next/navigation";
import { OrderTrackingDetail } from "@/components/customer/order-tracking-detail";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "customer") {
    redirect(`/login?next=${encodeURIComponent(`/orders/${id}`)}`);
  }

  return (
    <OrderTrackingDetail orderId={id} isDemoMode={!isSupabaseConfigured()} />
  );
}

