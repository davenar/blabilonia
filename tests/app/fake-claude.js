/**
 * A stand-in for window.claude, put in the page before the app starts.
 * The database lives in localStorage; publishing goes to the local server.
 * options: teacher (answers in order: a text, or {code} to fail, after `text` if given; each waits for fake.teacher.go() when `hold` is set), voice ('own' plays at once, 'theirs' refuses until Claude's sound button is on, as documented for a page that gave that button a place), free (an account without Opus), seed (documents by path), name, mine, title (of the sign), publish (error code to answer), today
 */
export function fakeClaude(options) {
  const KEY = 'fake-db' + location.pathname, listeners = [], w = /** @type {any} */ (window);
  if (options.seed && !localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(options.seed));
  const all = () => JSON.parse(localStorage.getItem(KEY) || '{}');
  const inside = path => Object.entries(all()).filter(([p]) => p.startsWith(path + '/') && !p.slice(path.length + 1).includes('/'));
  const snap = path => ({ docs: inside(path).map(([p, d]) => ({ id: p.slice(path.length + 1), data: () => Object.freeze(structuredClone(d)) })), metadata: { fromCache: false, hasPendingWrites: false } });
  const tell = path => listeners.filter(l => path.slice(0, path.lastIndexOf('/')) === l.path).forEach(l => setTimeout(() => l.next(snap(l.path))));
  const check = (path, even) => { if (path.split('/').length % 2 !== (even ? 0 : 1) || !/^[\w\-.~:@+/]+$/.test(path)) throw new TypeError('bad path ' + path); };
  const db = {
    collection(path) { check(path, false); return { onSnapshot(next) { const l = { path, next }; listeners.push(l); setTimeout(() => next(snap(path)), 5); return () => listeners.splice(listeners.indexOf(l), 1); } }; },
    doc(path) {
      check(path, true);
      const change = f => { const d = all(); f(d); localStorage.setItem(KEY, JSON.stringify(d)); tell(path); return Promise.resolve(); };
      return { get: async () => { const d = all()[path]; return { id: path.split('/').at(-1), exists: !!d, data: () => d && Object.freeze(d) }; }, set: data => change(d => { d[path] = JSON.parse(JSON.stringify(data)); }), delete: () => change(d => { delete d[path]; }) };
    },
  };
  const log = w.fake = { downloads: [], published: 0, db: all };
  const caps = {
    db,
    downloads: { save: async f => { log.downloads.push(f); } },
    user: { isOwner: async () => options.mine ?? true, id: async () => 'u1', profiles: async () => ({ u1: { name: options.name ?? 'Prova Finta' } }) },
    artifact: {
      publish: async files => {
        if (options.publish) throw { code: options.publish, message: 'finto' };
        await fetch(location.pathname, { method: 'POST', body: JSON.stringify(files) });
        log.published++;
        return { version: '2' };
      },
      metadata: async ids => Object.fromEntries(ids.map(id => [id, { id, title: options.title ?? '', type: null }])),
    },
  };
  if (options.teacher) {
    const answers = [...options.teacher];
    /** What was asked, and the hand of time. */
    const t = w.fake.teacher = { asked: [], how: [], go: () => {} };
    caps.sample = (input, how = {}) => new Promise((done, fail) => {
      t.asked.push(structuredClone(input));
      t.how.push({ modelTier: how.modelTier, effort: how.effort, cache: how.cache });
      if (!Array.isArray(input) || input[0].role !== 'user' || input.at(-1).role !== 'user' || input.some(m => !m.content)) return fail({ code: 'invalid_request', message: 'turns' });
      const a = answers.shift() ?? { code: 'upstream_error' }, text = typeof a === 'string' ? a : a.text || '';
      let over = false;
      how.signal?.addEventListener('abort', () => { if (!over) { over = true; fail({ code: 'cancelled' }); } });
      // In two pieces, like an answer that is being written.
      const half = Math.ceil(text.length / 2), run = () => {
        if (over) return;
        if (text) how.onText?.({ text: text.slice(0, half), delta: text.slice(0, half) });
        setTimeout(() => {
          if (over) return;
          over = true;
          if (typeof a !== 'string') return fail({ code: a.code, message: 'finto', ...(a.reason ? { reason: a.reason } : {}) });
          how.onText?.({ text, delta: text.slice(half) });
          done({ text, truncated: false, modelTierApplied: options.free ? 'default' : how.modelTier });
        }, 20);
      };
      if (options.hold) t.go = run; else setTimeout(run, 10);
    });
  }
  if (options.voice) {
    const heard = [];
    let on = options.voice === 'own', end = null;
    /** What was read, where the sound button may go, and the hands of the user and of time. */
    const v = w.fake.voice = {
      read: [], place: null,
      sound: to => { on = to; heard.forEach(f => f({ drawn: on || !!v.place, on })); },
      finish: code => { const f = end; end = null; f?.(code); },
    };
    caps.tts = {
      speak: (text, how) => new Promise((done, fail) => {
        if (options.voiceFails) return fail({ code: options.voiceFails });
        v.finish('stopped');
        if (!on) return fail({ code: 'stopped' });
        end = code => code ? fail({ code }) : done({ playedMs: 500 });
        v.read.push({ text, ...how });
      }),
      stop: async () => v.finish('stopped'),
      soundButton: async slot => { v.place = slot?.id || null; if (options.voice === 'theirs') setTimeout(() => heard.forEach(f => f({ drawn: on || !!v.place, on }))); return options.voice === 'theirs'; },
      onSound: f => { heard.push(f); return () => {}; },
    };
  }
  w.claude = { use: async n => options.without?.includes(n) ? null : caps[n] ?? null };
}
