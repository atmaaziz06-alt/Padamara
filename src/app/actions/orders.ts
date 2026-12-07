"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getPaymentProvider } from "@/lib/payments/provider";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserSession } from "@/lib/supabase/session";

const createOrderSchema = z.object({
  merchantId: z.string().min(1, "Toko tidak valid."),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        qty: z.number().int().min(1).max(99),
        notes: z.string().max(200).optional().nullable(),
      })
    )
    .min(1, "Keranjang pesanan tidak boleh kosong."),
  deliveryLabel: z.string().trim().min(1, "Pilih alamat pengantaran."),
  deliveryAddress: z.string().trim().min(5, "Alamat pengantaran wajib diisi."),
  deliveryLat: z.number().min(-90).max(90),
  deliveryLng: z.number().min(-180).max(180),
  deliveryNotes: z.string().max(200).optional().nullable(),
  paymentMethod: z.enum(["qris", "ewallet"], {
    errorMap: () => ({
      message: "Pembayaran hanya dapat dilakukan melalui QRIS atau Transfer E-Wallet.",
    }),
  }),
  ewalletProvider: z.string().optional().nullable(),
  notes: z.string().max(300).optional().nullable(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export async function createOrderAction(input: CreateOrderInput): Promise<{
  success: boolean;
  orderId?: string;
  orderNumber?: string;
  instructions?: string;
  error?: string;
}> {
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "customer") {
    return {
      success: false,
      error: "Silakan masuk sebagai Pelanggan terlebih dahulu untuk checkout.",
    };
  }

  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Data pesanan tidak valid.",
    };
  }

  let provider;
  try {
    provider = getPaymentProvider(parsed.data.paymentMethod);
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Metode pembayaran tidak tersedia.",
    };
  }

  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const supabase = await createServerSupabaseClient();

  const rpcItems = parsed.data.items.map((item) => ({
    menu_item_id: item.menuItemId,
    qty: item.qty,
    notes: item.notes ?? null,
  }));

  const { data: orderId, error } = await supabase.rpc("create_order", {
    p_merchant_id: parsed.data.merchantId,
    p_items: rpcItems,
    p_delivery_label: parsed.data.deliveryLabel,
    p_delivery_address: parsed.data.deliveryAddress,
    p_delivery_lat: parsed.data.deliveryLat,
    p_delivery_lng: parsed.data.deliveryLng,
    p_delivery_notes: parsed.data.deliveryNotes ?? null,
    p_payment_method: parsed.data.paymentMethod,
    p_notes: parsed.data.notes ?? null,
  });

  if (error || !orderId) {
    return {
      success: false,
      error: error?.message ?? "Gagal membuat pesanan. Silakan coba lagi.",
    };
  }

  const { data: orderRow } = await supabase
    .from("orders")
    .select("total, order_number")
    .eq("id", orderId)
    .single();

  const orderNumber = orderRow?.order_number ?? `PDM-${orderId.slice(0, 8).toUpperCase()}`;

  const paymentResult = await provider.initiatePayment({
    orderId,
    orderNumber,
    amount: orderRow?.total ?? 0,
    customerEmail: session.email,
    ewalletProvider: parsed.data.ewalletProvider ?? undefined,
  });

  revalidatePath("/orders");
  revalidatePath("/profile");
  revalidatePath("/merchant/orders");

  return {
    success: true,
    orderId,
    orderNumber,
    instructions: paymentResult.instructions,
  };
}
