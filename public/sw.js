// Shows the admin's alerts on their iPhone. It stores no pages and never touches loading.
self.addEventListener("push", (event) => {
  const { title, body, tag } = event.data?.json() ?? {};
  // An iPhone stops the alerts of a site that receives one without showing it.
  event.waitUntil(
    self.registration.showNotification(title ?? "Gamespace", { body, tag, icon: "/app-icon-192.png" }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(open("/notifications"));
});

async function open(path) {
  const [page] = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  if (!page) return self.clients.openWindow(path);
  await page.focus();
  // Only a page this worker controls can be moved, so ask the page itself.
  page.postMessage({ open: path });
}
