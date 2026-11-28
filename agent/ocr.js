"use strict";
// Lee el oro de los dos equipos desde el HUD de espectador de League of Legends.
//
// Como funciona: captura el monitor del juego, recorta las dos regiones donde el HUD
// muestra el oro, las amplia 4x por vecino mas cercano, las binariza (blanco/negro) y
// pasa cada una por tesseract en modo "una sola linea". Devuelve { left, right } en oro
// absoluto, o no publica nada si alguna lectura no es creible.
//
// Requiere: npm i tesseract.js screenshot-desktop pngjs
//
// Uso:
//   const ocr = require("./ocr");
//   const stop = ocr.start({ intervalMs: 1000, screen: 0,
//     onGold: ({ left, right }) => { ... },
//     onError: e => { ... } });
//   stop(); // detiene el bucle y libera el worker

const path = require("path");
const screenshot = require("screenshot-desktop");
const { PNG } = require("pngjs");
const { createWorker, PSM } = require("tesseract.js");

// ---- Regiones del HUD, en FRACCIONES de la pantalla ----
// Funcionan a 1080p, 1440p y 4K mientras el juego llene el monitor y el escalado de HUD
// este por defecto. Si tu HUD esta escalado o el juego no ocupa toda la pantalla,
// corre agent/calibrate.js y pega aqui los valores que te devuelva.
const REGIONS = {
  left:  { left: 0.245, top: 0.004, width: 0.085, height: 0.040 },
  right: { left: 0.670, top: 0.004, width: 0.085, height: 0.040 },
};

const UPSCALE = 4;      // el texto del oro mide ~15 px de alto; a 4x tesseract acierta mucho mas
const THRESHOLD = 150;  // luminancia (0-255) a partir de la cual un pixel cuenta como texto

// ---- Preprocesado ----
// Recorta, amplia por vecino mas cercano y binariza en un solo recorrido.
// La binarizacion es lo que hace la diferencia: el fondo del HUD tiene degradados e iconos
// que confunden al OCR, pero el texto del oro es casi blanco puro.
function preprocess(src, rect) {
  const x0 = Math.round(rect.left * src.width);
  const y0 = Math.round(rect.top * src.height);
  const w = Math.max(1, Math.round(rect.width * src.width));
  const h = Math.max(1, Math.round(rect.height * src.height));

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

// ---- Interpretacion del texto ----
// "12.3k" -> 12300 | "12,300" -> 12300 | "12300" -> 12300 | "1 2.3k" -> 12300 | basura -> null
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

// Un oro plausible: entre 500 (oro inicial de un equipo) y 300k (partida eterna).
const validGold = n => Number.isFinite(n) && n >= 500 && n <= 300000;

// ---- Motor ----
function start(opts = {}) {
  const intervalMs = opts.intervalMs || 1000;
  const screen = opts.screen || 0;
  const onGold = typeof opts.onGold === "function" ? opts.onGold : () => {};
  const onError = typeof opts.onError === "function" ? opts.onError : () => {};

  let stopped = false;
  let timer = null;
  let busy = false;   // si tesseract tarda mas que el intervalo, se salta la lectura en vez de encolar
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

      // Solo se publica si AMBOS lados son validos. Un lado mal leido inventaria una
      // ventaja de oro falsa, que es peor que no mostrar nada y caer en la estimacion.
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
      // Lo mas comun aqui: no pudo descargar eng.traineddata (la primera vez necesita internet).
      onError(e);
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
