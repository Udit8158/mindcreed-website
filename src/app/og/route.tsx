import { ImageResponse } from "next/og";
import { SITE } from "@/config/site";

/** Share image for every page: the title on an OMR sheet. */
export function GET(req: Request) {
  const title = (new URL(req.url).searchParams.get("title") ?? SITE.tagline).slice(0, 110);
  const filled = new Set([2, 9, 17, 21, 30, 38]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fff", padding: 56 }}>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", border: "3px solid #d9577b", borderRadius: 14, padding: 48 }}>
          <div style={{ display: "flex", fontSize: title.length > 60 ? 58 : 70, lineHeight: 1.12, fontWeight: 700, color: "#161a2e", letterSpacing: -1.5 }}>{title}</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontSize: 34, color: "#1f3fb8", fontWeight: 700 }}>{SITE.name}</div>
            <div style={{ display: "flex", flexWrap: "wrap", width: 440, gap: 10 }}>
              {Array.from({ length: 40 }, (_, i) => <div key={i} style={{ width: 34, height: 34, borderRadius: 17, border: "2.5px solid #d9577b", background: filled.has(i) ? "#1f3fb8" : "#fff" }} />)}
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, s-maxage=31536000" } },
  );
}
