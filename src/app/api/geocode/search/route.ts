import { NextResponse } from "next/server";

interface NominatimSearchItem {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  name?: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();

  if (query.length < 3) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("q", query);
    url.searchParams.set("countrycodes", "id");
    url.searchParams.set("limit", "5");
    url.searchParams.set("accept-language", "id");

    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "PADAMARA-CampusDelivery/1.0 (halo@padamara.id)",
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ results: [] });
    }

    const items = (await response.json()) as NominatimSearchItem[];
    const results = items.map((item) => ({
      id: String(item.place_id),
      name: item.name || item.display_name.split(",")[0] || item.display_name,
      address: item.display_name,
      lat: Number(item.lat),
      lng: Number(item.lon),
    }));

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}

