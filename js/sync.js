/* MORNING STAR — keeps study history with the signed-in account (table user_progress, database/progress_sync.sql).
   This device stays the working copy; the account holds the shared one. Each round is a three-way merge of
   "what both had last time", "this device" and "the account", so two devices add to each other instead of overwriting,
   and something deleted on one stays deleted. Guests stay on the device only.
   API: MSSync.start(client, user, onFirstSync) · MSSync.flush() */
window.MSSync = (function () {
  const KEYS = ['ms_dash_v1', 'ms_study_v1', 'ms_dw1', 'ms_stm1', 'ms_mt1'], OWNER = 'ms_sync_owner', EVERY = 20000;
  let sb = null, uid = '', running = null, timer = 0, told = false, onFirst = null;

  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* private mode */ } };
  const parse = (s) => { if (s == null) return undefined; try { return JSON.parse(s); } catch (e) { return s; } };
  const snapshot = () => { const o = {}; KEYS.forEach((k) => { const v = parse(get(k)); if (v !== undefined) o[k] = v; }); return o; };

  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const byId = (v) => Array.isArray(v) && v.every((x) => isObj(x) && x.id != null);
  const same = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]))) ||
    (isObj(a) && isObj(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k])));

  function merge(base, mine, theirs) {
    if (same(mine, theirs)) return mine;
    if (same(mine, base)) return theirs;
    if (same(theirs, base)) return mine;
    if (mine === undefined) return theirs;      // deleted on one side but changed on the other: keep it
    if (theirs === undefined) return mine;
    if (byId(mine) && byId(theirs)) {
      const map = (l) => { const m = new Map(); (byId(l) ? l : []).forEach((x) => m.set(x.id, x)); return m; };
      const B = map(base), M = map(mine), T = map(theirs), out = [];
      new Set([...T.keys(), ...M.keys()]).forEach((id) => { const r = merge(B.get(id), M.get(id), T.get(id)); if (r !== undefined) out.push(r); });
      return out;
    }
    if (isObj(mine) && isObj(theirs)) {
      const b = isObj(base) ? base : {}, out = {};
      new Set([...Object.keys(theirs), ...Object.keys(mine)]).forEach((k) => { const r = merge(b[k], mine[k], theirs[k]); if (r !== undefined) out[k] = r; });
      return out;
    }
    if (typeof mine === 'number' && typeof theirs === 'number') return Math.max(mine, theirs);
    return mine;
  }

  /* write the merged result and tell the open page (dash.js / study.js already listen for 'storage') */
  function apply(data) {
    KEYS.forEach((k) => {
      if (data[k] === undefined || same(parse(get(k)), data[k])) return;
      const v = typeof data[k] === 'string' ? data[k] : JSON.stringify(data[k]);
      put(k, v);
      window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: v }));
    });
  }

  /* another account signed in on this browser: set the previous one's history aside (never mixed, never lost) */
  function changeOwner() {
    const prev = get(OWNER);
    if (prev === uid) return;
    if (prev) {
      put('ms_stash_' + prev, JSON.stringify(snapshot()));
      const mine = parse(get('ms_stash_' + uid)) || {};
      KEYS.forEach((k) => put(k, null));
      apply(mine);
      put('ms_sync_base', null);
    }
    put(OWNER, uid);
  }

  async function round() {
    const got = await sb.from('user_progress').select('data').eq('user_id', uid).maybeSingle();
    if (got.error) throw got.error;                       // offline or table not created yet: try again later
    const remote = (got.data && got.data.data) || {}, base = parse(get('ms_sync_base')) || {};
    const data = merge(base, snapshot(), remote) || {};   // read the device after the request, so nothing typed meanwhile is lost
    apply(data);
    if (!got.data || !same(remote, data)) {
      const put2 = await sb.from('user_progress').upsert({ user_id: uid, data, updated_at: new Date().toISOString() });
      if (put2.error) throw put2.error;
    }
    put('ms_sync_base', JSON.stringify(data));
    if (!told) { told = true; if (onFirst) onFirst(); }
  }
  function flush() {
    if (!sb || !uid) return Promise.resolve();
    if (!running) running = round().catch((e) => console.warn('sync:', (e && e.message) || e)).then(() => { running = null; });
    return running;
  }
  function start(client, user, first) {
    clearInterval(timer);
    if (!user) { sb = null; uid = ''; return; }
    sb = client; uid = user.id; onFirst = first || null;
    changeOwner();
    timer = setInterval(() => { if (document.visibilityState === 'visible') flush(); }, EVERY);
    setTimeout(flush, 0);   // not inside the auth callback: supabase-js holds its lock there
  }
  document.addEventListener('visibilitychange', () => { flush(); });
  window.addEventListener('online', () => { flush(); });
  return { start, flush, merge };
})();
