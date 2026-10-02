import { NextResponse, after } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { POLAND_BOUNDS } from "@/config/constants";
import { LAYER_CONFIG, layerFromSlug } from "@/config/layers";
import { Layer } from "@/lib/enums";
import { LAYER_FETCH_FUNCTIONS } from "@/lib/services";
import { syncSheltersIfStale } from "@/lib/services/shelters";
import type { Viewport } from "@/types/app";

const longitude = z.coerce.number().min(-180).max(180);
const latitude = z.coerce.number().min(-90).max(90);

const ViewportSchema = z.object({
  west: longitude.default(POLAND_BOUNDS.west),
  south: latitude.default(POLAND_BOUNDS.south),
  east: longitude.default(POLAND_BOUNDS.east),
  north: latitude.default(POLAND_BOUNDS.north),
  zoom: z.coerce.number().min(0).max(22).default(6),
  lat: latitude.default((POLAND_BOUNDS.south + POLAND_BOUNDS.north) / 2),
  lng: longitude.default((POLAND_BOUNDS.west + POLAND_BOUNDS.east) / 2),
});

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/layers/[layer]">,
) {
  const { layer: slug } = await params;
  const layer = layerFromSlug(slug);
  if (layer == null) {
    return NextResponse.json({ error: "Unknown layer" }, { status: 404 });
  }

  const query = ViewportSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!query.success) {
    return NextResponse.json({ error: "Invalid viewport" }, { status: 400 });
  }

  const { west, south, east, north, zoom, lat, lng } = query.data;
  const viewport: Viewport = {
    bounds: { nw: { lat: north, lng: west }, se: { lat: south, lng: east } },
    zoom,
    center: { lat, lng },
  };

  if (layer === Layer.Shelters) {
    after(syncSheltersIfStale);
  }

  try {
    const data = await LAYER_FETCH_FUNCTIONS[layer](viewport);
    return NextResponse.json(data, {
      headers: { "Cache-Control": LAYER_CONFIG[layer].cacheControl },
    });
  } catch (error) {
    console.error(`Failed to fetch layer ${layer}:`, error);
    return NextResponse.json(
      { error: "Failed to fetch layer data" },
      { status: 502 },
    );
  }
}
