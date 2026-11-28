"use strict";
// Lee el oro de los dos equipos desde el HUD de espectador de League.
// Captura la pantalla, recorta las dos regiones del oro, las amplia 4x, las binariza
// y las pasa por tesseract. Exporta start({ intervalMs, screen, onGold, onError }) -> stop().

const path = require("path");
const screenshot = require("screenshot-desktop");
const { PNG } = require("pngjs");
const { createWorker, PSM } = require("tesseract.js");

// Regiones en FRACCIONES de la pantalla (funcionan a 1080p, 1440p y 4K si el juego llena
// el monitor y el escalado de HUD esta por defecto). Ajustalas con agent/calibrate.js.
const REGIONS = {
  left:  { left: 0.245, top: 0.004, width: 0.085, height: 0.040 },
  right: { left: 0.670, top: 0.004, width: 0.085, height: 0.040 },
};

const UPSCALE = 4;     // el texto del oro mide ~15 px; a 4x tesseract lo lee mucho mejor
const THRESHOLD = 150; // luminancia a partir de la cual un pixel se considera texto (blanco)

// Recorta la region, la amplia por vecino mas cercano y la binariza en un solo paso.
// Binarizar evita que el fondo del HUD (degradados, iconos) confunda al OCR.
function preprocess(src, rect) {
  const x0 = Math.round(rect.left * src.width);
  const y0 = Math.round(rect.top * src.height);
  const w = Math.round(rect.width * src.width);
  const h = Math.round(rect.height * src.height);
  const out = new PNG({ width: w * UPSCALE, height: h * UPSCALE });

  for (let y = 0; y < out.height; y++) {
    const sy = Math.min(src.height - 1, y0 + Math.floor(y / UPSCALE));
    for (let x = 0; x < out.width; x++) {
      const sx = Math.min(src.width - 1, x0 + Math.floor(x / UPSCALE));
      const si = (sy * src.width + sx) << 2;
      const lum = 0.299 * src.data[si] + 0.587 * src.data[si + 1] + 0.114 * src.data[si + 2];
      const v = lum >= THRESHOLD ? 255 : 0;
      const di = (y * out.width + x) << 2;
      out.data[di] = v;
      out.data[di + 1] = v;
      out.data[di + 2] = v;
      out.data[di + 3] = 255;
    }
  }
  return out;
}

// "12.3k" -> 12300 | "12,300" -> 12300 | "12300" -> 12300 | basura -> null
function parseGold(text) {
  if (!text) return null;
  const s = String(text).replace(/\s+/g, "").replace(/[^0-9.,kK]/g, "");
  if (!s) return null;

  if (/[kK]/.test(s)) {
    const n = parseFloat(s.replace(/[kK]/g, "").replace(",", "."));
    return Number.isFinite(n) ? Math.round(n * 1000) : null;
  }
  const n = parseInt(s.replace(/[.,]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
}

// Un oro valido esta entre 500 (inicio) y 300k (partidas muy largas).
const validGold = n => Number.isFinite(n) && n >= 500 && n <= 300000;

function start(opts = {}) {
  const intervalMs = opts.intervalMs || 1000;
  const screen = opts.screen || 0;
  const onGold = typeof opts.onGold === "function" ? opts.onGold : () => {};
  const onError = typeof opts.onError === "function" ? opts.onError : () => {};

  let stopped = false;
  let timer = null;
  let busy = false;   // evita que dos lecturas se pisen si tesseract tarda mas que el intervalo
  let worker = null;

  async function init() {
    worker = await createWorker("eng", 1, {
      cachePath: path.join(__dirname, "..", "data", "tessdata"),
    });
    await worker.setParameters({
      tessedit_pageseg_mode: PSM.SINGLE_LINE,
      tessedit_char_whitelist: "0123456789.,kK",
    });
  }

  async function read() {
    if (busy || stopped || !worker) return;
    busy = true;
    try {
      const buf = await screenshot({ format: "png", screen });
      const png = PNG.sync.read(buf);

      const leftTxt = (await worker.recognize(PNG.sync.write(preprocess(png, REGIONS.left)))).data.text;
      const rightTxt = (await worker.recognize(PNG.sync.write(preprocess(png, REGIONS.right)))).data.text;

      const left = parseGold(leftTxt);
      const right = parseGold(rightTxt);

      // Solo se publica si AMBOS lados son validos: un lado mal leido daria una ventaja falsa.
      if (validGold(left) && validGold(right)) onGold({ left, right });
    } catch (e) {
      onError(e);
    } finally {
      busy = false;
    }
  }

  (async () => {
    try {
      await init();
    } catch (e) {
      onError(e); // casi siempre: no pudo descargar eng.traineddata (necesita internet la 1a vez)
      return;
    }
    if (stopped) return;

    const loop = async () => {
      if (stopped) return;
      await read();
      if (!stopped) timer = setTimeout(loop, intervalMs);
    };
    loop();
  })();

  return function stop() {
    stopped = true;
    clearTimeout(timer);
    const w = worker;
    worker = null;
    if (w) w.terminate().catch(() => {});
  };
}

module.exports = { start, parseGold, preprocess, REGIONS };
