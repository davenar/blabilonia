/**
 * The only file that talks to Claude: database, publishing, downloads, account.
 * Every function copes with a capability that is missing (null).
 */

/** Artifact whose title carries the number of the latest version. */
export const SIGN = '875238c1-dcdc-4c4b-b7a4-c52db6f96056';

/** @type {{db?: any, artifact?: any, downloads?: any, user?: any, tts?: any, sample?: any}} */
const caps = {};
const use = name => Promise.resolve(/** @type {any} */ (window).claude?.use(name)).catch(() => null);

/** Ask for the capabilities the app needs at start. The others light up later. */
export async function connect() {
  for (const n of ['artifact', 'downloads', 'user', 'tts', 'sample']) caps[n] = use(n);
  caps.db = await use('db');
  return !!caps.db;
}

/** False only when Claude says this copy belongs to someone else. */
export async function isMine() {
  const u = await caps.user;
  return (await u?.isOwner?.().catch(() => null)) !== false;
}

/** The name on the Claude account, '' when it is not known. */
export async function accountName() {
  try {
    const u = await caps.user, id = await u?.id();
    return id ? (await u.profiles([id]))[id]?.name || '' : '';
  } catch { return ''; }
}

/* ---- database ---- */
/**
 * Follow a collection. `next` gets the documents by id and whether the store confirmed them.
 * @param {string} path @param {(docs: Record<string, any>, confirmed: boolean) => void} next @param {(code: string) => void} fail
 */
export const watch = (path, next, fail) => caps.db.collection(path).onSnapshot(s => {
  const o = {};
  s.docs.forEach(d => o[d.id] = { ...d.data() });
  next(o, !s.metadata.fromCache);
}, e => fail(e?.code || 'sconosciuto'));

/** Read a collection once. @param {string} path @returns {Promise<Record<string, any>>} */
export const readOnce = path => new Promise((done, fail) => {
  let stop = () => {}, over = false;
  const end = f => { over = true; stop(); f(); };
  const off = watch(path, (docs, confirmed) => { if (confirmed && !over) end(() => done(docs)); }, code => { if (!over) end(() => fail(new Error(code))); });
  if (over) off(); else stop = off;
});

/** One document, undefined when it is not there. @param {string} path @returns {Promise<any>} */
export const readDoc = async path => { const d = (await caps.db.doc(path).get()).data(); return d && { ...d }; };

const write = (path, data) => data ? caps.db.doc(path).set(data) : caps.db.doc(path).delete();
/** Write a whole document, or delete it when data is null. One retry if the store is briefly away. */
export const save = (path, data) => write(path, data).catch(e => e?.code === 'unavailable'
  ? new Promise(r => setTimeout(r, 700 + Math.random() * 600)).then(() => write(path, data)) : Promise.reject(e));

/* ---- files ---- */
/** @returns {Promise<'ok'|'declined'|'failed'|'missing'>} */
export async function download(filename, text) {
  const d = await caps.downloads;
  if (!d) return 'missing';
  try { await d.save({ filename, data: text }); return 'ok'; } catch (e) { return e?.code === 'declined' ? 'declined' : 'failed'; }
}

/* ---- teacher ---- */
/** Claude as the teacher. ask() never throws: it gives the text or the error code. */
export const teacher = {
  ready: async () => !!await caps.sample,
  /**
   * @param {{role: 'user'|'assistant', content: string}[]} turns
   * @param {{opus?: boolean, effort?: 'low'|'high', signal: AbortSignal, onText: (text: string) => void}} how `opus` asks for the most capable family
   * @returns {Promise<{text?: string, code?: string, lower?: boolean, usedUp?: boolean}>} `lower`: this account got a smaller model; `usedUp`: its usage is over
   */
  async ask(turns, { opus, effort, signal, onText }) {
    const sample = await caps.sample;
    if (!sample) return { code: 'not_granted' };
    try {
      const { text, modelTierApplied: got } = await sample(turns, { modelTier: opus ? 'complex' : 'default', cache: false, signal, onText: e => onText(e.text), ...(effort ? { effort } : {}) });
      return { text, lower: !!opus && !!got && got !== 'complex' };
    } catch (e) { return { code: e?.code || 'upstream_error', usedUp: e?.reason === 'usage_limit' }; }
  },
};

/* ---- voice ---- */
/** Reading aloud. Nothing here throws: speak() gives '' or the error code. */
export const voice = {
  ready: async () => !!await caps.tts,
  /** @param {string} text @param {{language: string, rate: number, voice?: string}} how @returns {Promise<string>} */
  async speak(text, how) {
    const t = await caps.tts;
    if (!t) return 'not_granted';
    try { await t.speak(text, how); return ''; } catch (e) { return e?.code || 'upstream_error'; }
  },
  stop: () => { caps.tts?.then(t => t?.stop()).catch(() => {}); },
  /** Where Claude may draw its sound button, null for nowhere. True when this browser needs that button. */
  place: async slot => { try { return !!await (await caps.tts)?.soundButton?.(slot); } catch { return false; } },
  /** @param {(e: {drawn: boolean, on: boolean}) => void} next */
  onSound: next => { caps.tts?.then(t => t?.onSound?.(next)).catch(() => {}); },
};

/* ---- versions ---- */
/**
 * Publish new files over this copy of the app. Files that are not named stay as they are.
 * @param {Record<string, string>} files @returns {Promise<{ok: boolean, code?: string}>}
 */
export async function publishSelf(files) {
  const a = await caps.artifact;
  if (!a) return { ok: false, code: 'missing' };
  try { await a.publish(files); return { ok: true }; } catch (e) { return { ok: false, code: e?.code || 'unknown' }; }
}

/** Title of the sign, '' when it cannot be read. */
export async function signTitle() {
  try {
    const a = await caps.artifact;
    return a && 'metadata' in a ? (await a.metadata([SIGN]))[SIGN]?.title || '' : '';
  } catch { return ''; }
}

/* ---- a new version reloads the open page: keep the state across it ---- */
/** @param {() => any} state @param {(kept: any) => void} start */
export function keepAcrossVersions(state, start) {
  const hot = /** @type {any} */ (window).claude?.hot;
  hot?.snapshot?.(state);
  if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
