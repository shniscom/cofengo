export function GET() {
  return Response.json(
    {
      name: "Cofengo Servis",
      short_name: "Servis",
      start_url: "/admin/servis",
      display: "standalone",
      background_color: "#faf5ee",
      theme_color: "#3b2a20",
      icons: [
        { src: "/servis-icon/192", sizes: "192x192", type: "image/png" },
        { src: "/servis-icon/512", sizes: "512x512", type: "image/png" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } }
  );
}
