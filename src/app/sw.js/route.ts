// Bildirimleri ekran kapaliyken de gosteren service worker.
const SCRIPT = `
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "Cofengo", {
      body: data.body || "",
      icon: "/servis-icon/192",
      vibrate: [300, 150, 300, 150, 300],
      requireInteraction: true,
      // Ayni etiketli ikinci bildirim listede tek kalir ama yeniden ses verir.
      ...(data.tag ? { tag: data.tag, renotify: true } : {}),
    })
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const open = list.find((client) => new URL(client.url).pathname === "/admin/servis");
      return open ? open.focus() : self.clients.openWindow("/admin/servis");
    })
  );
});
`;

export function GET() {
  return new Response(SCRIPT, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
