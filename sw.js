const CACHE_NAME = "dr-adnan-kids-public-v2";
const APP_HOME = new URL("./", self.registration.scope).href;
const APP_SHELL = [
  APP_HOME,
  new URL("./login.html", self.registration.scope).href,
  new URL("./staff.html", self.registration.scope).href,
  new URL("./manifest.webmanifest", self.registration.scope).href,
  new URL("./assets/app-icon-192.png", self.registration.scope).href,
  new URL("./assets/app-icon-512.png", self.registration.scope).href
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("dr-adnan-kids-public-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch (error) {
      const cachedResponse = await cache.match(event.request);
      if (cachedResponse) return cachedResponse;
      if (event.request.mode === "navigate") {
        const homePage = await cache.match(APP_HOME);
        if (homePage) return homePage;
      }
      throw error;
    }
  })());
});
