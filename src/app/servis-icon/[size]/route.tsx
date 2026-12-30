import { ImageResponse } from "next/og";

// Ana ekran ve bildirim simgesi.
export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = (await params).size === "512" ? 512 : 192;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#3b2a20",
          color: "#f6e7c8",
          fontSize: size * 0.6,
        }}
      >
        C
      </div>
    ),
    { width: size, height: size }
  );
}
