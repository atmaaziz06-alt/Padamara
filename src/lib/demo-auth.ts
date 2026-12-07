import { MEDIA } from "@/config/media";
import type { UserRole } from "@/types/database.types";

export const DEMO_SESSION_COOKIE = "padamara_demo_session_v1";

export interface DemoSessionPayload {
  userId: string;
  email: string;
  fullName: string;
  username: string;
  phone: string;
  avatarUrl: string;
  role: UserRole;
  isVerified?: boolean;
  storeName?: string;
  studentId?: string;
  university?: string;
  notifyOrderUpdates?: boolean;
  notifyPromos?: boolean;
}

interface BuiltinDemoAccount extends DemoSessionPayload {
  password: string;
}

export const BUILTIN_DEMO_ACCOUNTS: BuiltinDemoAccount[] = [
  {
    userId: "20000000-0000-0000-0000-000000000001",
    email: "nadia@mahasiswa.id",
    password: "Padamara123!",
    fullName: "Nadia Kusuma",
    username: "nadia_kusuma",
    phone: "081234560001",
    avatarUrl: MEDIA.avatars.customer1.src,
    role: "customer",
    notifyOrderUpdates: true,
    notifyPromos: true,
  },
  {
    userId: "20000000-0000-0000-0000-000000000002",
    email: "bima@mahasiswa.id",
    password: "Padamara123!",
    fullName: "Bima Pratama",
    username: "bima_pratama",
    phone: "081234560002",
    avatarUrl: MEDIA.avatars.customer2.src,
    role: "customer",
    notifyOrderUpdates: true,
    notifyPromos: false,
  },
  {
    userId: "40000000-0000-0000-0000-000000000001",
    email: "kelontong@padamara.id",
    password: "Padamara123!",
    fullName: "Ibu Sari",
    username: "ibu_sari",
    phone: "081234560101",
    avatarUrl: MEDIA.avatars.merchantOwner.src,
    role: "merchant",
    isVerified: true,
    storeName: "Toko Kelontong Padamara",
  },
  {
    userId: "40000000-0000-0000-0000-000000000002",
    email: "sembako@padamara.id",
    password: "Padamara123!",
    fullName: "Pak Budi",
    username: "pak_budi",
    phone: "081234560102",
    avatarUrl: MEDIA.avatars.merchantOwner.src,
    role: "merchant",
    isVerified: true,
    storeName: "Warung Sembako Berkah",
  },
  {
    userId: "40000000-0000-0000-0000-000000000003",
    email: "kios@padamara.id",
    password: "Padamara123!",
    fullName: "Mas Joko",
    username: "mas_joko",
    phone: "081234560103",
    avatarUrl: MEDIA.avatars.merchantOwner.src,
    role: "merchant",
    isVerified: true,
    storeName: "Kios Harian Kampus",
  },
  {
    userId: "40000000-0000-0000-0000-000000000006",
    email: "minimart@padamara.id",
    password: "Padamara123!",
    fullName: "Raka Asrama",
    username: "raka_asrama",
    phone: "081234560106",
    avatarUrl: MEDIA.avatars.merchantOwner.src,
    role: "merchant",
    isVerified: true,
    storeName: "Minimart Asrama Mahasiswa",
  },
  {
    userId: "30000000-0000-0000-0000-000000000001",
    email: "dimas.driver@mahasiswa.id",
    password: "Padamara123!",
    fullName: "Dimas Saputra",
    username: "dimas_driver",
    phone: "081234560011",
    avatarUrl: MEDIA.drivers.driver1.src,
    role: "driver",
    isVerified: true,
    studentId: "210678912",
    university: "Universitas Padamara",
  },
  {
    userId: "30000000-0000-0000-0000-000000000002",
    email: "farhan.driver@mahasiswa.id",
    password: "Padamara123!",
    fullName: "Farhan Hakim",
    username: "farhan_driver",
    phone: "081234560012",
    avatarUrl: MEDIA.drivers.driver2.src,
    role: "driver",
    isVerified: false,
    studentId: "220681234",
    university: "Universitas Padamara",
  },
  {
    userId: "10000000-0000-0000-0000-000000000001",
    email: "admin@padamara.id",
    password: "Padamara123!",
    fullName: "Admin Padamara",
    username: "admin_padamara",
    phone: "081234560000",
    avatarUrl: MEDIA.avatars.adminUser.src,
    role: "admin",
  },
];

export function serializeDemoSession(payload: DemoSessionPayload): string {
  return encodeURIComponent(JSON.stringify(payload));
}

export function parseDemoSession(
  rawCookieValue: string | undefined
): DemoSessionPayload | null {
  if (!rawCookieValue) return null;
  try {
    const parsed = JSON.parse(
      decodeURIComponent(rawCookieValue)
    ) as DemoSessionPayload;
    if (!parsed || !parsed.userId || !parsed.role) return null;
    return {
      ...parsed,
      username:
        parsed.username?.trim() ||
        parsed.fullName.toLowerCase().replace(/[^a-z0-9_]/g, "_") ||
        "pelanggan",
      avatarUrl: parsed.avatarUrl?.trim() || MEDIA.avatars.customer1.src,
    };
  } catch {
    return null;
  }
}

export function findBuiltinDemoAccount(
  email: string,
  password: string
): DemoSessionPayload | null {
  const normalizedEmail = email.trim().toLowerCase();
  const match = BUILTIN_DEMO_ACCOUNTS.find(
    (acc) =>
      acc.email.toLowerCase() === normalizedEmail && acc.password === password
  );
  if (!match) return null;
  const { password: _ignored, ...sessionPayload } = match;
  void _ignored;
  return sessionPayload;
}

