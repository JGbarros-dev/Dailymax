"use strict";
// Permite abrir o app sem internet. Com internet, sempre busca a versão mais nova.
const PREFIXO = "metas-e-rotina-";
const CACHE = PREFIXO + "v2";
const ARQUIVOS = ["./", "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-mascara-512.png", "icones/apple-touch-icon.png",
  // Leitor de PDF (pdf.js 6.5.438)
  "pdfjs/pdf.min.mjs", "pdfjs/pdf.worker.min.mjs", "pdfjs/wasm/jbig2.wasm",
  "pdfjs/wasm/openjpeg.wasm", "pdfjs/wasm/qcms_bg.wasm", "pdfjs/standard_fonts/FoxitDingbats.pfb",
  "pdfjs/standard_fonts/FoxitFixed.pfb", "pdfjs/standard_fonts/FoxitFixedBold.pfb", "pdfjs/standard_fonts/FoxitFixedBoldItalic.pfb",
  "pdfjs/standard_fonts/FoxitFixedItalic.pfb", "pdfjs/standard_fonts/FoxitSerif.pfb", "pdfjs/standard_fonts/FoxitSerifBold.pfb",
  "pdfjs/standard_fonts/FoxitSerifBoldItalic.pfb", "pdfjs/standard_fonts/FoxitSerifItalic.pfb", "pdfjs/standard_fonts/FoxitSymbol.pfb",
  "pdfjs/standard_fonts/LiberationSans-Bold.ttf", "pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf", "pdfjs/standard_fonts/LiberationSans-Italic.ttf",
  "pdfjs/standard_fonts/LiberationSans-Regular.ttf"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    // Apaga só os caches antigos deste app: outros sites do mesmo usuário dividem o domínio.
    for (const nome of await caches.keys()) {
      if (nome.startsWith(PREFIXO) && nome !== CACHE) await caches.delete(nome);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const chave = e.request.mode === "navigate" ? "./" : e.request;
    try {
      const resposta = await fetch(e.request.url, { cache: "no-cache" });
      if (resposta.ok) await cache.put(chave, resposta.clone());
      return resposta;
    } catch (erro) {
      return (await cache.match(chave)) || Response.error();
    }
  })());
});
