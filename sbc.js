/* sbc.js - small Supabase client (auth + rest + storage + poll-based change feed)
   Same call surface as supabase-js for the calls this app makes. ~7KB instead of 222KB. */
(function (g) {
  var mem = {};
  function LS() { try { return g.localStorage; } catch (e) { return null; } }
  function get(k) { var l = LS(); return l ? l.getItem(k) : (mem[k] || null); }
  function set(k, v) { var l = LS(); if (l) l.setItem(k, v); else mem[k] = v; }
  function del(k) { var l = LS(); if (l) l.removeItem(k); else delete mem[k]; }

  function createClient(url, key) {
    url = String(url).replace(/\/+$/, '');
    var ref = url.replace(/^https?:\/\//, '').split('.')[0];
    var SKEY = 'sb-' + ref + '-auth-token';
    var sess = null, refreshing = null;

    function load() {
      if (sess) return sess;
      var raw = get(SKEY); if (!raw) return null;
      try { sess = JSON.parse(raw); } catch (e) { sess = null; }
      if (sess && sess.currentSession) sess = sess.currentSession;
      return sess;
    }
    function save(s) {
      sess = s;
      set(SKEY, JSON.stringify(s));
      return s;
    }
    function toSession(j) {
      if (!j || !j.access_token) return null;
      return {
        access_token: j.access_token, refresh_token: j.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600) - 10,
        expires_in: j.expires_in, token_type: j.token_type || 'bearer',
        user: j.user || null
      };
    }
    function headers(extra) {
      var h = { apikey: key, 'Content-Type': 'application/json' };
      var s = load();
      if (s && s.access_token) h.Authorization = 'Bearer ' + s.access_token;
      if (extra) for (var k in extra) h[k] = extra[k];
      return h;
    }
    async function req(path, opt) {
      opt = opt || {};
      var r = await fetch(url + path, { method: opt.method || 'GET', headers: headers(opt.headers), body: opt.body });
      var txt = await r.text(), data = null;
      try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
      if (!r.ok) return { data: null, error: { message: (data && (data.message || data.msg || data.error_description || data.error)) || ('HTTP ' + r.status), status: r.status, details: data } };
      return { data: data, error: null };
    }

    async function ensureSession() {
      var s = load();
      if (!s) return null;
      if (s.expires_at && s.expires_at * 1000 - Date.now() > 60000) return s;
      if (!s.refresh_token) return s;
      if (refreshing) return refreshing;
      refreshing = (async function () {
        var r = await fetch(url + '/auth/v1/token?grant_type=refresh_token', {
          method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: s.refresh_token })
        });
        var j = await r.json().catch(function () { return null; });
        refreshing = null;
        if (!r.ok || !j || !j.access_token) return s;
        var ns = toSession(j);
        if (!ns.user) ns.user = s.user;
        return save(ns);
      })();
      return refreshing;
    }

    var auth = {
      getSession: async function () {
        var s = load();
        if (s) { var n = await ensureSession(); return { data: { session: n }, error: null }; }
        return { data: { session: null }, error: null };
      },
      signInAnonymously: async function () {
        var r = await fetch(url + '/auth/v1/signup', {
          method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: {}, gotrue_meta_security: {} })
        });
        var j = await r.json().catch(function () { return null; });
        if (!r.ok || !j || !j.access_token) return { data: { session: null, user: null }, error: { message: (j && (j.msg || j.message || j.error_description)) || ('HTTP ' + r.status) } };
        var s = save(toSession(j));
        return { data: { session: s, user: s.user }, error: null };
      },
      signInWithPassword: async function (credentials) {
        var r = await fetch(url + '/auth/v1/token?grant_type=password', {
          method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: credentials.email, password: credentials.password })
        });
        var j = await r.json().catch(function () { return null; });
        if (!r.ok || !j || !j.access_token) return { data: { session: null, user: null }, error: { message: (j && (j.msg || j.message || j.error_description)) || ('HTTP ' + r.status), status: r.status } };
        var s = save(toSession(j));
        return { data: { session: s, user: s.user }, error: null };
      },
      signOut: async function () { del(SKEY); sess = null; return { error: null }; }
    };

    function enc(v) { return encodeURIComponent(v); }

    function from(table) {
      var q = { table: table, op: 'select', sel: '*', ret: null, filters: [], orders: [], limit: null, body: null, single: false, maybe: false };
      async function run() {
        var qs = [];
        var sel = q.op === 'select' ? q.sel : q.ret;
        if (sel) qs.push('select=' + enc(sel));
        q.filters.forEach(function (f) { qs.push(f); });
        if (q.orders.length) qs.push('order=' + enc(q.orders.join(',')));
        if (q.limit) qs.push('limit=' + q.limit);
        var path = '/rest/v1/' + table + (qs.length ? '?' + qs.join('&') : '');
        var opt = { method: 'GET' };
        var extra = {};
        if (q.op === 'insert') { opt.method = 'POST'; opt.body = JSON.stringify(q.body); extra.Prefer = q.ret ? 'return=representation' : 'return=minimal'; }
        else if (q.op === 'upsert') { opt.method = 'POST'; opt.body = JSON.stringify(q.body); extra.Prefer = 'resolution=merge-duplicates' + (q.ret ? ',return=representation' : ',return=minimal'); }
        else if (q.op === 'update') { opt.method = 'PATCH'; opt.body = JSON.stringify(q.body); extra.Prefer = q.ret ? 'return=representation' : 'return=minimal'; }
        else if (q.op === 'delete') { opt.method = 'DELETE'; extra.Prefer = q.ret ? 'return=representation' : 'return=minimal'; }
        opt.headers = extra;
        await ensureSession();
        var r = await req(path, opt);
        if (r.error) return r;
        var d = r.data;
        if (q.single) {
          if (Array.isArray(d)) d = d.length ? d[0] : null;
          if (!d && q.maybe) return { data: null, error: null };
          if (!d) return { data: null, error: { message: 'no rows', code: 'PGRST116' } };
        }
        return { data: d, error: null };
      }
      var api = {
        select: function (s) { if (q.op === 'select') q.sel = s || '*'; else q.ret = s || '*'; return api; },
        insert: function (b) { q.op = 'insert'; q.body = b; return api; },
        upsert: function (b) { q.op = 'upsert'; q.body = b; return api; },
        update: function (b) { q.op = 'update'; q.body = b; return api; },
        delete: function () { q.op = 'delete'; return api; },
        eq: function (k, v) { q.filters.push(enc(k) + '=eq.' + enc(v)); return api; },
        neq: function (k, v) { q.filters.push(enc(k) + '=neq.' + enc(v)); return api; },
        gt: function (k, v) { q.filters.push(enc(k) + '=gt.' + enc(v)); return api; },
        in: function (k, v) { q.filters.push(enc(k) + '=in.(' + v.map(enc).join(',') + ')'); return api; },
        order: function (k, o) { q.orders.push(k + '.' + (o && o.ascending === false ? 'desc' : 'asc')); return api; },
        limit: function (n) { q.limit = n; return api; },
        single: function () { q.single = true; return api; },
        maybeSingle: function () { q.single = true; q.maybe = true; return api; },
        then: function (res, rej) { return run().then(res, rej); }
      };
      return api;
    }

    var storage = {
      from: function (bucket) {
        return {
          upload: async function (path, blob, o) {
            o = o || {};
            await ensureSession();
            var h = { 'Content-Type': o.contentType || 'application/octet-stream', 'x-upsert': o.upsert ? 'true' : 'false' };
            var r = await fetch(url + '/storage/v1/object/' + bucket + '/' + path.split('/').map(enc).join('/'), { method: 'POST', headers: headers(h), body: blob });
            var j = await r.json().catch(function () { return null; });
            if (!r.ok) return { data: null, error: { message: (j && (j.message || j.error)) || ('HTTP ' + r.status), status: r.status } };
            return { data: Object.assign({ path: path }, j || {}), error: null };
          },
          createSignedUrl: async function (path, secs) {
            await ensureSession();
            var r = await req('/storage/v1/object/sign/' + bucket + '/' + path.split('/').map(enc).join('/'), { method: 'POST', body: JSON.stringify({ expiresIn: secs }) });
            if (r.error) return r;
            var u = r.data && (r.data.signedURL || r.data.signedUrl);
            return { data: u ? { signedUrl: url + '/storage/v1' + u } : null, error: u ? null : { message: 'no url' } };
          },
          remove: async function (paths) {
            await ensureSession();
            return await req('/storage/v1/object/' + bucket, { method: 'DELETE', body: JSON.stringify({ prefixes: paths }) });
          },
          getPublicUrl: function (path) { return { data: { publicUrl: url + '/storage/v1/object/public/' + bucket + '/' + path } }; }
        };
      }
    };

    /* change feed: the realtime socket is replaced by a light poll of the newest rows.
       Fires the same 'postgres_changes' callbacks with a {new: row} payload. */
    var channels = {};
    var POLL = 5000;
    function channel(name) {
      var subs = [], timer = null, stopped = false, seen = {};
      var api = {
        on: function (type, filter, cb) {
          if (type === 'postgres_changes' && filter && filter.table) subs.push({ table: filter.table, filter: filter.filter || '', cb: cb, primed: false });
          return api;
        },
        subscribe: function () {
          if (timer || stopped) return api;
          var busy = false;
          var tick = async function () {
            if (stopped || busy || (g.document && g.document.hidden)) return;
            busy = true;
            for (var i = 0; i < subs.length; i++) {
              var s = subs[i];
              var qs = 'select=*&order=created_at.desc&limit=3';
              if (s.filter) { var m = s.filter.match(/^(\w+)=eq\.(.+)$/); if (m) qs += '&' + m[1] + '=eq.' + enc(m[2]); }
              var r = await req('/rest/v1/' + s.table + '?' + qs, {});
              if (r.error || !r.data) continue;
              for (var k = r.data.length - 1; k >= 0; k--) {
                var row = r.data[k], id = row.id || row.created_at;
                var key = s.table + ':' + id;
                if (seen[key]) continue;
                seen[key] = 1;
                if (s.primed) { try { s.cb({ new: row, eventType: 'INSERT', table: s.table }); } catch (e) {} }
              }
              s.primed = true;
            }
          };
          tick();
          timer = setInterval(tick, POLL);
          if (g.document) g.document.addEventListener('visibilitychange', function () { if (!g.document.hidden) tick(); });
          return api;
        },
        unsubscribe: function () { stopped = true; if (timer) clearInterval(timer); timer = null; delete channels[name]; return Promise.resolve('ok'); }
      };
      channels[name] = api;
      return api;
    }
    function removeChannel(ch) { if (ch && ch.unsubscribe) return ch.unsubscribe(); return Promise.resolve('ok'); }

    return { auth: auth, from: from, rpc: function (fn, args) { return req('/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args || {}) }); }, storage: storage, channel: channel, removeChannel: removeChannel };
  }
  g.supabase = { createClient: createClient };
})(typeof window !== 'undefined' ? window : globalThis);
