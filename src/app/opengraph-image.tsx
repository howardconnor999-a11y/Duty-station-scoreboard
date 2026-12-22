import { ImageResponse } from "next/og";

export const alt = "Duty Station Scoreboard — Army posts rated by military families";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#1b2a4a",
          color: "#f6f3ec",
          padding: "64px",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#c5b48a",
          }}
        >
          Military family PCS guide
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05 }}>
            Duty Station Scoreboard
          </div>
          <div style={{ fontSize: 30, color: "#d9e0ea" }}>
            35 U.S. Army posts · family reviews · wish-list compare
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#c5b48a" }}>
          Scores appear only after approved family reviews
        </div>
      </div>
    ),
    size,
  );
}
