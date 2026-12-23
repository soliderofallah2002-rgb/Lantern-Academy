// Speech-recognition worker: runs the Qur'an-tuned Whisper model off the main thread.
// Speed: the model's audio encoder has been adjusted (models/.../encoder_model_quantized.onnx)
// to process only the audio actually recited instead of a fixed 30 seconds.
import { AutoProcessor, WhisperForConditionalGeneration, env } from './lib/transformers.min.js';

const TINY = 'omartariq612/tarteel-ai-whisper-tiny-ar-quran-onnx', BASE = 'TMSH75/whisper-base-ar-quran-onnx';   // Accurate = the larger Tarteel 'base' Qur'an model
let MODEL = TINY;
// website: the models come from Hugging Face (zax1972/tilaawah-quran-models), not from this site, to save its bandwidth;
// once downloaded they stay in the browser's cache
env.allowLocalModels = false; env.allowRemoteModels = true;
env.remoteHost = 'https://huggingface.co/'; env.remotePathTemplate = 'zax1972/tilaawah-quran-models/resolve/main/{model}/';
if (self.location.protocol === 'app:') env.useBrowserCache = false;   // PC version: files are already on disk           // anything missing is fetched once from Hugging Face
env.backends.onnx.wasm.wasmPaths = new URL('./lib/', self.location).href;

let proc = null, model = null, trimOK = true, stage = '';
// voice tuning: a per-band correction (80 mel bands) that brings your microphone and voice closer to how
// the reciters the model learnt from sound. The app only switches it on once tests show it helps you.
let bias = null, biasOn = false;
function voiced(F, frames) {                          // average of each band over the louder 60% of the frames
  const [, B, T] = F.dims, d = F.data, n = Math.min(T, frames), e = new Float32Array(n);
  for (let t = 0; t < n; t++) { let x = 0; for (let b = 0; b < B; b++) x += d[b * T + t]; e[t] = x / B; }
  const thr = Float32Array.from(e).sort()[Math.floor(n * 0.4)] ?? 0, sum = new Array(B).fill(0); let c = 0;
  for (let t = 0; t < n; t++) if (e[t] >= thr) { c++; for (let b = 0; b < B; b++) sum[b] += d[b * T + t]; }
  return { sum, c };
}
function tune(F, frames) {
  if (!bias) return; const [, B, T] = F.dims, d = F.data, n = Math.min(T, frames);
  for (let b = 0; b < B; b++) { const v = bias[b]; if (v) for (let t = 0; t < n; t++) d[b * T + t] += v; }
}
const post = (m) => self.postMessage(m);
const progress = (e) => { if (e.status === 'progress') post({ type: 'progress', file: e.file, loaded: e.loaded, total: e.total }); };

// how: 'plain' | 'tuned' | 'both' (returns both, for the app's own test of whether tuning helps). stats: also return band averages
async function transcribe(audio, how = biasOn ? 'tuned' : 'plain', stats = false) {
  const sec = audio.length / 16000, frames = Math.ceil(audio.length / 160);
  const opts = { language: 'ar', task: 'transcribe', max_new_tokens: Math.min(220, Math.ceil(sec * 14) + 12) };
  const feats = async () => {
    if (trimOK) {
      try {   // audio + 0.6 s of silence, rounded to an even number of frames
        const len = Math.min(480000, Math.ceil((audio.length + 9600) / 320) * 320);
        return (await proc.feature_extractor(audio, { max_length: len })).input_features;
      } catch (e) { trimOK = false; }
    }
    return (await proc.feature_extractor(audio)).input_features;
  };
  const gen = async (F) => {
    try { return proc.batch_decode(await model.generate({ inputs: F, ...opts }), { skip_special_tokens: true })[0] || ''; }
    catch (e) { if (!trimOK) throw e; trimOK = false; return gen((await proc.feature_extractor(audio)).input_features); }   // original (unadjusted) encoder: 30 s padding
  };
  const F = await feats(), st = stats ? voiced(F, frames) : null;
  if (how === 'plain' || !bias) return { text: await gen(F), st };
  if (how === 'tuned') { tune(F, frames); return { text: await gen(F), st }; }
  const plain = await gen(F); const F2 = await feats(); tune(F2, frames);
  return { text: plain, alt: await gen(F2), st };
}

async function build(device, quality) {
  const dtype = device === 'webgpu'
    ? { encoder_model: 'fp32', decoder_model_merged: 'q4' }
    : { encoder_model: 'q8', decoder_model_merged: quality === 'accurate' ? 'q8' : 'q4' };
  MODEL = quality === 'accurate' ? BASE : TINY;
  if (MODEL === BASE) { dtype.encoder_model = 'q8'; dtype.decoder_model_merged = 'q8'; }
  stage = 'reading the text tables';
  proc = await AutoProcessor.from_pretrained(MODEL, { progress_callback: progress });
  stage = 'loading the model';
  model = await WhisperForConditionalGeneration.from_pretrained(MODEL, { device, dtype, progress_callback: progress });
  stage = 'first test phrase';
  const z = new Float32Array(16000);
  await transcribe(z, 'plain');                         // warm-up so the first real phrase is fast
  const t = performance.now(); await transcribe(z, 'plain');
  if (device === 'webgpu' && performance.now() - t > 1500) throw new Error('graphics chip slower than processor');
}

self.onmessage = async (ev) => {
  const m = ev.data;
  if (m.type === 'load') {
    // threads: several processor cores when the page allows it; the app retries with 1 if that fails
    const cores = Math.min(4, navigator.hardwareConcurrency || 2);
    env.backends.onnx.wasm.numThreads = self.crossOriginIsolated && m.threads !== 1 ? cores : 1;
    try {
      let device = 'wasm';
      if (m.device !== 'wasm' && self.navigator.gpu) {
        try { const a = await navigator.gpu.requestAdapter(); if (a) device = 'webgpu'; } catch (e) {}
      }
      post({ type: 'trying', device });
      try { await build(device, m.quality); }
      catch (e) { if (device === 'webgpu') { device = 'wasm'; post({ type: 'trying', device }); await build('wasm', m.quality); } else throw e; }
      post({ type: 'ready', device, trimmed: trimOK, threads: env.backends.onnx.wasm.numThreads });
    } catch (e) {
      const msg = typeof e === 'number' ? `engine error ${e}` : String(e && e.message || e);
      post({ type: 'error', message: `${msg} (while ${stage}, ${env.backends.onnx.wasm.numThreads} core${env.backends.onnx.wasm.numThreads > 1 ? 's' : ''})` });
    }
  } else if (m.type === 'tune') {
    bias = m.bias ? Float32Array.from(m.bias) : null; biasOn = !!(m.on && bias);
  } else if (m.type === 'run') {
    if (!model) return post({ type: 'result', id: m.id, text: '', ms: 0 });
    const t = performance.now();
    try { const r = await transcribe(m.audio, m.how, !!m.stats); post({ type: 'result', id: m.id, text: r.text, alt: r.alt, st: r.st, ms: Math.round(performance.now() - t) }); }
    catch (e) { post({ type: 'result', id: m.id, text: '', ms: 0, error: String(e) }); }
  }
};
