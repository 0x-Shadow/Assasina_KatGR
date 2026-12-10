"use strict";

// Bump this name whenever the offline shell or any precached asset changes.
var CACHE_NAME = "assasina-static-v2";
var PRECACHE_URLS = [
  "/",
  "/404.html",
  "/manifest.webmanifest",
  "/src/assasina.mp4",
  "/src/assasina.png",
  "/src/apple-touch-icon.png",
  "/src/clips/crash.jpg",
  "/src/clips/fall-dmg.jpg",
  "/src/clips/headshot.jpg",
  "/src/clips/time-travelers.jpg",
  "/src/favicon-32.png",
  "/src/hero.jpg",
  "/src/icon-192.png",
  "/src/icon-512.png",
  "/src/og.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(PRECACHE_URLS);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key !== CACHE_NAME && key.indexOf("assasina-static-") === 0) {
            return caches.delete(key);
          }
          return Promise.resolve();
        }));
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  var url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  var cacheKey = request.mode === "navigate" ? "/" : request;
  var update = fetch(request).then(function (response) {
    if (response.status === 200) {
      var cacheUpdate = caches.open(CACHE_NAME).then(function (cache) {
        return cache.put(cacheKey, response.clone());
      });
      event.waitUntil(cacheUpdate.catch(function (error) {
        console.error("Service worker cache update failed:", error);
      }));
    }
    return response;
  });

  event.respondWith(
    update.catch(function () {
      return caches.match(request).then(function (cached) {
        if (cached) return cached;
        if (request.mode === "navigate") {
          return caches.match("/").then(function (home) {
            return home || caches.match("/404.html");
          });
        }
        return Response.error();
      });
    })
  );
});
