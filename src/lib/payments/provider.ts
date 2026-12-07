export type AllowedCustomerPaymentMethod = "qris" | "ewallet";

export interface PaymentOptionMeta {
  method: AllowedCustomerPaymentMethod;
  label: string;
  description: string;
  available: true;
  badge: string;
}

export interface EwalletDestination {
  id: "dana" | "ovo" | "gopay" | "shopeepay";
  name: string;
  accountNumber: string;
  accountHolder: string;
}

export const EWALLET_DESTINATIONS: EwalletDestination[] = [
  {
    id: "dana",
    name: "DANA",
    accountNumber: "0812-3456-7890",
    accountHolder: "PADAMARA KAMPUS",
  },
  {
    id: "ovo",
    name: "OVO",
    accountNumber: "0812-3456-7890",
    accountHolder: "PADAMARA KAMPUS",
  },
  {
    id: "gopay",
    name: "GoPay",
    accountNumber: "0812-3456-7890",
    accountHolder: "PADAMARA KAMPUS",
  },
  {
    id: "shopeepay",
    name: "ShopeePay",
    accountNumber: "0812-3456-7890",
    accountHolder: "PADAMARA KAMPUS",
  },
];

export interface PaymentInitRequest {
  orderId: string;
  orderNumber: string;
  amount: number;
  customerEmail?: string | null;
  ewalletProvider?: string;
}

export interface PaymentInitResult {
  success: boolean;
  paymentStatus: "paid";
  referenceCode: string;
  instructions: string;
}

export interface PaymentProvider {
  readonly method: AllowedCustomerPaymentMethod;
  readonly isAvailable: boolean;
  initiatePayment(req: PaymentInitRequest): Promise<PaymentInitResult>;
}

export class QrisPaymentProvider implements PaymentProvider {
  readonly method: AllowedCustomerPaymentMethod = "qris";
  readonly isAvailable = true;

  async initiatePayment(req: PaymentInitRequest): Promise<PaymentInitResult> {
    return {
      success: true,
      paymentStatus: "paid",
      referenceCode: `QRIS-${req.orderNumber}`,
      instructions: `Pembayaran QRIS sebesar Rp ${new Intl.NumberFormat("id-ID").format(req.amount)} berhasil dikonfirmasi untuk kode pesanan ${req.orderNumber}.`,
    };
  }
}

export class EwalletTransferPaymentProvider implements PaymentProvider {
  readonly method: AllowedCustomerPaymentMethod = "ewallet";
  readonly isAvailable = true;

  async initiatePayment(req: PaymentInitRequest): Promise<PaymentInitResult> {
    const walletLabel = (req.ewalletProvider ?? "E-Wallet").toUpperCase();
    return {
      success: true,
      paymentStatus: "paid",
      referenceCode: `TF-${walletLabel}-${req.orderNumber}`,
      instructions: `Transfer ke ${walletLabel} sebesar Rp ${new Intl.NumberFormat("id-ID").format(req.amount)} berhasil dikonfirmasi untuk kode pesanan ${req.orderNumber}.`,
    };
  }
}

/**
 * Customer checkout strictly supports QRIS and Transfer ke E-Wallet.
 */
export const PAYMENT_OPTIONS: PaymentOptionMeta[] = [
  {
    method: "qris",
    label: "QRIS (Scan Instan)",
    description:
      "Scan kode QRIS resmi PADAMARA dari aplikasi m-banking atau e-wallet mana pun.",
    available: true,
    badge: "Instan",
  },
  {
    method: "ewallet",
    label: "Transfer ke E-Wallet",
    description:
      "Transfer langsung ke nomor resmi DANA, OVO, GoPay, atau ShopeePay PADAMARA.",
    available: true,
    badge: "Populer",
  },
];

const PROVIDERS: Record<AllowedCustomerPaymentMethod, PaymentProvider> = {
  qris: new QrisPaymentProvider(),
  ewallet: new EwalletTransferPaymentProvider(),
};

export function getPaymentProvider(
  method: string
): PaymentProvider {
  if (method !== "qris" && method !== "ewallet") {
    throw new Error(
      "Pembayaran hanya dapat dilakukan melalui QRIS atau Transfer E-Wallet."
    );
  }
  return PROVIDERS[method];
}
