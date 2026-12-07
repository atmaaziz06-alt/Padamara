import { NextResponse } from "next/server";

interface NominatimAddress {
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  village?: string;
  city_district?: string;
  town?: string;
  city?: string;
  county?: string;
  state?: string;
  postcode?: string;
  amenity?: string;
  building?: string;
}

interface NominatimReverseResponse {
  display_name?: string;
  name?: string;
  address?: NominatimAddress;
}

function buildIndonesianAddress(
  data: NominatimReverseResponse,
  lat: number,
  lng: number
): { formattedAddress: string; shortArea: string } {
  const addr = data.address;
  if (!addr) {
    const fallback =
      data.display_name?.trim() ||
      `Titik Lokasi (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    return { formattedAddress: fallback, shortArea: fallback.slice(0, 40) };
  }

  const primary = [
    data.name || addr.amenity || addr.building,
    addr.road,
    addr.neighbourhood || addr.suburb || addr.village,
    addr.city_district,
    addr.city || addr.town || addr.county,
    addr.state,
  ]
    .filter((part): part is string => Boolean(part && part.trim().length > 0))
    .filter((val, idx, arr) => arr.indexOf(val) === idx);

  const formattedAddress =
    primary.length > 0
      ? primary.join(", ")
      : data.display_name || `Titik Lokasi (${lat.toFixed(5)}, ${lng.toFixed(5)})`;

  const shortArea =
    addr.road ||
    data.name ||
    addr.suburb ||
    addr.village ||
    addr.city ||
    `Lokasi (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

  return { formattedAddress, shortArea };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { error: "Koordinat lintang dan bujur tidak valid." },
      { status: 400 }
    );
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("lat", String(lat));
    url.searchParams.set("lon", String(lng));
    url.searchParams.set("zoom", "18");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("accept-language", "id");

    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "PADAMARA-CampusDelivery/1.0 (halo@padamara.id)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(`Nominatim status ${response.status}`);
    }

    const data = (await response.json()) as NominatimReverseResponse;
    const { formattedAddress, shortArea } = buildIndonesianAddress(
      data,
      lat,
      lng
    );

    return NextResponse.json({
      lat,
      lng,
      formattedAddress,
      shortArea,
    });
  } catch {
    return NextResponse.json({
      lat,
      lng,
      formattedAddress: `Lokasi GPS (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
      shortArea: `Lokasi (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      fallback: true,
    });
  }
}

