import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/map-preview?lat=...&lng=...&zoom=15&w=1200&h=630
 *
 * Returns a styled Google Static Maps image URL (Apple Maps look)
 * for use as an Open Graph preview when sharing locations on Social Plus.
 *
 * If the `redirect` query param is set, responds with a 302 redirect
 * to the image so it can be used directly in <meta og:image>.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const lat = sp.get("lat");
  const lng = sp.get("lng");
  if (!lat || !lng) {
    return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
  }

  const zoom = sp.get("zoom") || "15";
  const width = sp.get("w") || "1200";
  const height = sp.get("h") || "630";
  const shouldRedirect = sp.has("redirect");

  const apiKey =
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    "";

  if (!apiKey) {
    return NextResponse.json({ error: "No Maps API key configured" }, { status: 500 });
  }

  // Apple Maps–inspired styling for the static map
  const styles = [
    "feature:poi|visibility:off",
    "feature:road|element:geometry|color:0xffffff",
    "feature:road|element:geometry.stroke|color:0xdcdcdc",
    "feature:road.highway|element:geometry|color:0xffd666",
    "feature:water|element:geometry|color:0xc6e4f0",
    "feature:landscape.natural|element:geometry|color:0xe8e8e8",
    "feature:landscape.man_made|element:geometry|color:0xeeeeee",
    "element:labels.icon|visibility:off",
    "feature:poi.park|element:geometry|color:0xc8e6c0",
    "feature:administrative|element:geometry.stroke|color:0xc8c8c8|weight:1",
  ]
    .map((s) => `&style=${encodeURIComponent(s)}`)
    .join("");

  // Custom Apple-style red marker
  const marker = `&markers=color:red|${lat},${lng}`;

  const url =
    `https://maps.googleapis.com/maps/api/staticmap` +
    `?center=${lat},${lng}` +
    `&zoom=${zoom}` +
    `&size=${width}x${height}` +
    `&scale=2` +
    `&maptype=roadmap` +
    marker +
    styles +
    `&key=${apiKey}`;

  if (shouldRedirect) {
    return NextResponse.redirect(url, 302);
  }

  return NextResponse.json(
    { url, width: Number(width), height: Number(height) },
    {
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
