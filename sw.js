"use strict";

// Tăng VERSION khi phát hành để trình duyệt tải trọn bộ tài nguyên mới.
const VERSION = "1.2.0";
const BASE = self.registration.scope;
const PREFIX = "bang-tuan-hoan:" + BASE + ":";
const CACHE = PREFIX + VERSION;
const ASSETS = [
  "./", "manifest.json", "icons/icon-192.png", "icons/icon-512.png",
  "icons/maskable-512.png", "icons/apple-touch-icon.png"
].map(path => new URL(path, BASE).href);

// addAll chỉ ghi khi toàn bộ yêu cầu thành công. Giữ bản cũ đến khi kích hoạt.
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(ASSETS.map(url => new Request(url, {cache:"reload"})))
  ));
});

self.addEventListener("message", event => {
  if (event.data === "APPLY_UPDATE") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  url.hash = "";
  const key = url.href === new URL("index.html", BASE).href ? BASE : url.href;
  if (!ASSETS.includes(key)) return;
  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(key);
      if (cached) return cached;
      const response = await fetch(key, {cache:"reload"});
      if (response.ok) await cache.put(key, response.clone()).catch(() => {});
      return response;
    } catch {
      // Trình duyệt có thể đã xóa dữ liệu của trang.
      return fetch(request).catch(() => new Response("Chưa có bản ngoại tuyến. Hãy kết nối Internet và tải lại trang.", {
        status:503, headers:{"Content-Type":"text/plain; charset=utf-8"}
      }));
    }
  })());
});
