import { ImageResponse } from "next/og";

export const alt = "Sujal Work — UI/UX & Product Designer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        color: "#202020",
        borderTop: "12px solid #ff8400",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 30,
          color: "#0255a7",
          marginBottom: 32,
        }}
      >
        SUJAL WORK
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 72,
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        Empathetic design.
        <br />
        Intuitive experiences.
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 28,
          marginTop: 40,
          color: "#606060",
        }}
      >
        Sujal Amreliya · UI/UX & Product Designer
      </div>
    </div>,
    size,
  );
}
