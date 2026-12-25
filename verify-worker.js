// Checks a reading against the phrases it should be: the Qur'an model scores how well the recording fits each
// expected phrase (word by word), instead of writing down what it heard and comparing spellings.
import { AutoProcessor, WhisperForConditionalGeneration, Tensor, env } from './lib/transformers.min.js';
const TINY = 'omartariq612/tarteel-ai-whisper-tiny-ar-quran-onnx', BASE = 'TMSH75/whisper-base-ar-quran-onnx';   // Accurate = the larger Tarteel 'base' Qur'an model
let MODEL = TINY;
// website: the models come from Hugging Face (zax1972/tilaawah-quran-models), not from this site, to save its bandwidth;
// once downloaded they stay in the browser's cache
env.allowLocalModels = false; env.allowRemoteModels = true;
env.remoteHost = 'https://huggingface.co/'; env.remotePathTemplate = 'zax1972/tilaawah-quran-models/resolve/main/{model}/';
env.backends.onnx.wasm.wasmPaths = new URL('./lib/', self.location).href;
let proc = null, model = null, prompt = null;
const post = (m) => self.postMessage(m);
const progress = (e) => { if (e.status === 'progress') post({ type: 'progress', file: e.file, loaded: e.loaded, total: e.total }); };
async function feats(audio) { const len = Math.min(480000, Math.ceil((audio.length + 9600) / 320) * 320); try { return (await proc.feature_extractor(audio, { max_length: len })).input_features; } catch (e) { return (await proc.feature_extractor(audio)).input_features; } }
function logsoftmaxAt(logits, t, V, id) { const o = t * V; let mx = -Infinity; for (let i = 0; i < V; i++) if (logits[o + i] > mx) mx = logits[o + i]; let s = 0; for (let i = 0; i < V; i++) s += Math.exp(logits[o + i] - mx); return logits[o + id] - mx - Math.log(s); }
async function score(F, ids) {   // average log-probability of the phrase's tokens given the recording
  const dec = new Tensor('int64', BigInt64Array.from([...prompt, ...ids].map(BigInt)), [1, prompt.length + ids.length]);
  const out = await model(F.dims ? { input_features: F, decoder_input_ids: dec } : { input_features: F.f, encoder_outputs: F.h, decoder_input_ids: dec }), L = out.logits, V = L.dims[2], d = L.data;
  let s = 0; for (let j = 0; j < ids.length; j++) s += logsoftmaxAt(d, prompt.length - 1 + j, V, ids[j]);
  return { avg: s / Math.max(1, ids.length), min: 0 };
}
const enc = (t) => proc.tokenizer.encode(t, { add_special_tokens: false });
self.onmessage = async (ev) => {
  const m = ev.data;
  if (m.type === 'load') {
    env.backends.onnx.wasm.numThreads = self.crossOriginIsolated && m.threads !== 1 ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
    try {
      MODEL = m.quality === 'accurate' ? BASE : TINY;
      proc = await AutoProcessor.from_pretrained(MODEL, { progress_callback: progress });
      model = await WhisperForConditionalGeneration.from_pretrained(MODEL, { device: 'wasm', dtype: { encoder_model: 'q8', decoder_model_merged: MODEL === BASE || m.quality === 'accurate' ? 'q8' : 'q4' }, progress_callback: progress });
      const T = proc.tokenizer.model.tokens_to_ids; prompt = ['<|startoftranscript|>', '<|ar|>', '<|transcribe|>', '<|notimestamps|>'].map((k) => T.get(k));
      post({ type: 'ready' });
    } catch (e) { post({ type: 'error', message: String(e && e.message || e) }); }
  } else if (m.type === 'align') {   // Duaas by heart: how well each expected word fits, and how far into the text the reading went. m.tries: lists of words, one for each place the reading may have started
    try {
      const F0 = await feats(m.audio), sec = m.audio.length / 16000, T = proc.tokenizer.model.tokens_to_ids, EOT = T.get('<|endoftext|>');
      const pr = new Tensor('int64', BigInt64Array.from(prompt.map(BigInt)), [1, prompt.length]);
      const h = (await model({ input_features: F0, decoder_input_ids: pr })).encoder_outputs;
      const gen = await model.generate({ inputs: F0, encoder_outputs: h, language: 'ar', task: 'transcribe', max_new_tokens: Math.min(120, Math.ceil(sec * 14) + 10) });
      const text = (proc.batch_decode(gen, { skip_special_tokens: true })[0] || '').trim(), F = { f: F0, h };
      const free = text ? (await score(F, enc(text))).avg : -9, out = [];
      for (const words of m.tries) {
        const ids = [], ends = []; words.forEach((w, i) => { ids.push(...enc((i ? ' ' : '') + w)); ends.push(ids.length); });
        const dec = new Tensor('int64', BigInt64Array.from([...prompt, ...ids].map(BigInt)), [1, prompt.length + ids.length]);
        const L = (await model({ input_features: F0, encoder_outputs: h, decoder_input_ids: dec })).logits, V = L.dims[2], d = L.data, P = prompt.length - 1;
        const w = [], e = [logsoftmaxAt(d, P, V, EOT)]; let j = 0;
        ends.forEach((x) => { const t = []; for (; j < x; j++) t.push(logsoftmaxAt(d, P + j, V, ids[j])); w.push(t); e.push(logsoftmaxAt(d, P + j, V, EOT)); });
        out.push({ w, e });
      }
      post({ type: 'checked', id: m.id, text, free, tries: out });
    } catch (e) { post({ type: 'checked', id: m.id, text: '', free: -9, tries: null, error: String(e && e.message || e) }); }
  } else if (m.type === 'check') {
    try {
      const F0 = await feats(m.audio), sec = m.audio.length / 16000;
      // the recording is encoded once and every phrase is scored against that (the encoder is the slow half)
      const pr = new Tensor('int64', BigInt64Array.from(prompt.map(BigInt)), [1, prompt.length]);
      const F = { f: F0, h: (await model({ input_features: F0, decoder_input_ids: pr })).encoder_outputs };
      const gen = await model.generate({ inputs: F0, encoder_outputs: F.h, language: 'ar', task: 'transcribe', max_new_tokens: Math.min(120, Math.ceil(sec * 14) + 10) });
      const text = proc.batch_decode(gen, { skip_special_tokens: true })[0] || '';
      const free = text.trim() ? (await score(F, enc(text.trim()))).avg : -9;
      const out = []; for (const c of m.cands) out.push((await score(F, enc(c))).avg);
      post({ type: 'checked', id: m.id, text, free, scores: out });
    } catch (e) { post({ type: 'checked', id: m.id, text: '', free: -9, scores: m.cands.map(() => -9), error: String(e) }); }
  }
};
