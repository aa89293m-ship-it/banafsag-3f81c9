/* Semsemty — مساحة بين اتنين. Supabase: anonymous auth + pairing link + private bucket. */
(function () {
  'use strict';

  var SB_URL = 'https://obcdndfgipnwdrqgiptr.supabase.co';
  var SB_KEY = 'sb_publishable_AvZuOolYh-cSWNg0SvtcMw_OSlXRQfy';
  var SNAP_KEY = 'semsemty.snap';
  var db = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  var D = window.GIFT_DATA || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function linkBase() {
    return location.protocol === 'file:' ? 'https://aa89293m-ship-it.github.io/banafsag-3f81c9/' : (location.origin + location.pathname);
  }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function pad(n) { return String(n).padStart(2, '0'); }

  var S = {
    me: null, accountEmail: null, space: null, member: null, members: [], posts: [], dates: [], albums: [],
    urls: {}, tab: 'home', pin: '', tick: null, chan: null, seen: {}, album: 'all', mediaTab: 'all',
    tick: null, rec: null, audio: null, badge: 0, notif: true, studioTab: 'themes', preview: null
  };

  /* ================= boot ================= */
  boot();

  async function boot() {
    try {
      var mm0 = localStorage.getItem('semsemty.mood') || 'dusk';
      document.documentElement.setAttribute('data-mood', mm0);
      document.body.setAttribute('data-mood', mm0);
    } catch (e) {}
    var _idle = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
    _idle(function () { try { paintParticles(); } catch (e) {} });
    applyAccent(localStorage.getItem('semsemty.accent') || 'a');
    setTimeout(function () {
      try { paintTheme(savedTheme()); } catch (e) {}
      try { paintMotion(); } catch (e) {}
      try { paintMood(moodNow()); } catch (e) {}
      try {
        var fxSaved = localStorage.getItem('semsemty.fx');
        if (fxSaved != null) document.body.setAttribute('data-fx', fxSaved);
        document.body.setAttribute('data-pframe', localStorage.getItem('semsemty.pframe') || 'p0');
        document.body.setAttribute('data-glowb', localStorage.getItem('semsemty.glowb') === '1' ? '1' : '0');
        if (localStorage.getItem('semsemty.dust') === '0') { var dd = document.querySelector('.dust'); if (dd) dd.style.display = 'none'; }
      } catch (e) {}
    }, 0);
    applyWall(localStorage.getItem('semsemty.wall') || 'w0');
    applyFrame(localStorage.getItem('semsemty.frame') || 'f0');
    S.notif = localStorage.getItem('semsemty.notif') !== '0';
    startTicks();
    S.t0 = Date.now();
    setTimeout(hideSplash, 2600);
    bindLock(); bindShell();
    setTimeout(function () { try { startLockOrb(); } catch (e) {} }, 0);

    var pre = null;
    try { pre = JSON.parse(localStorage.getItem('semsemty.space') || 'null'); } catch (e) {}
    var pair = (location.hash.match(/pair=([A-Za-z0-9]+)/) || [])[1];
    var savedUser = cachedAuthUser();
    S.fast = !!(pre && pre.space_id && savedUser && localStorage.getItem('semsemty.on') === '1' && !pair && cacheMatchesUser(pre.space_id, savedUser.id));
    if (S.fast) {
      S.space = pre; S.me = savedUser.id; S.accountEmail = savedUser.email || null;
      hydrateSnap(); toLock();
      revalidateCachedSession(savedUser.id);
      return;
    }
    try {
      var s = await db.auth.getSession();
      if (!s.data.session) { var r = await db.auth.signInAnonymously(); if (r.error) throw r.error; s = await db.auth.getSession(); }
      S.me = s.data.session.user.id;
      S.accountEmail = s.data.session.user.email || null;
    } catch (e) { toast('مش قادر أوصل دلوقتي'); }

    if (pair) {
      var ok = await redeem(pair);
      history.replaceState(null, '', location.pathname + location.search);
      if (ok) { localStorage.setItem('semsemty.on', '1'); return toLock(); }
      toast('اللينك مش شغال أو مستعمل قبل كده');
    }
    var sp = await mySpace();
    if (sp) { S.space = sp; localStorage.setItem('semsemty.on', '1'); cacheSpace(); return toLock(); }
    if (localStorage.getItem('semsemty.on') === '1') return firstRun(true);
    firstRun(false);
  }

  /* ---------- cinematic intro (once per cold launch) ---------- */
  function soundOn() { return localStorage.getItem('semsemty.sound') !== '0'; }

  function chime() {
    if (!soundOn()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = window.__ac || (window.__ac = new AC());
      var play = function () {
        var now = ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = i === 3 ? 'sine' : 'triangle';
          o.frequency.value = f;
          var t = now + i * 0.085;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(i === 3 ? 0.10 : 0.075, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
          o.connect(g); g.connect(ctx.destination);
          o.start(t); o.stop(t + 1.4);
        });
        var sub = ctx.createOscillator(), sg = ctx.createGain();
        sub.type = 'sine'; sub.frequency.value = 130.81;
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.exponentialRampToValueAtTime(0.05, now + 0.12);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
        sub.connect(sg); sg.connect(ctx.destination);
        sub.start(now); sub.stop(now + 2.2);
      };
      if (ctx.state === 'suspended') {
        var resume = function () {
          ctx.resume().then(play).catch(function () {});
          window.removeEventListener('pointerdown', resume);
          window.removeEventListener('keydown', resume);
        };
        window.addEventListener('pointerdown', resume, { once: true });
        window.addEventListener('keydown', resume, { once: true });
      } else play();
    } catch (e) {}
  }

  function playIntro() {
    var box = $('#intro');
    if (!box) return;
    var word = $('#introWord');
    if (word && !word.childNodes.length) {
      'SEMSMETY'.split('').forEach(function (ch, i) {
        var sp = document.createElement('span');
        sp.textContent = ch;
        sp.style.animationDelay = (0.12 + i * 0.075).toFixed(3) + 's';
        word.appendChild(sp);
      });
    }
    if (sessionStorage.getItem('semsemty.intro') === '1') { box.remove(); return; }
    sessionStorage.setItem('semsemty.intro', '1');
    document.documentElement.classList.add('intro-on');
    box.classList.add('is-live');
    chime();
    var end = function () {
      box.classList.add('is-out');
      document.documentElement.classList.remove('intro-on');
      setTimeout(function () { if (box.parentNode) box.remove(); }, 700);
    };
    var t = setTimeout(end, 2750);
    box.addEventListener('pointerdown', function () { clearTimeout(t); end(); });
  }

  playIntro();

  function hideSplash() {
    var sp = $('#splash');
    if (!sp || sp.hidden || sp.classList.contains('is-out')) return;
    sp.classList.add('is-out');
    setTimeout(function () { sp.hidden = true; }, 600);
  }
  function readySplash() {
    var floor = S.fast ? 260 : 650;
    var wait = Math.max(0, floor - (Date.now() - (S.t0 || Date.now())));
    setTimeout(hideSplash, wait);
  }

  function cacheSpace() {
    try { if (S.space) localStorage.setItem('semsemty.space', JSON.stringify(S.space)); } catch (e) {}
  }

  function cachedAuthUser() {
    try {
      var ref = SB_URL.replace(/^https?:\/\//, '').split('.')[0];
      var saved = JSON.parse(localStorage.getItem('sb-' + ref + '-auth-token') || 'null');
      if (saved && saved.currentSession) saved = saved.currentSession;
      if (saved && saved.session) saved = saved.session;
      return saved && saved.user && saved.user.id ? saved.user : null;
    } catch (e) { return null; }
  }

  function cacheMatchesUser(spaceId, userId) {
    try {
      var snap = JSON.parse(localStorage.getItem(SNAP_KEY) || 'null');
      return !!(snap && snap.sid === spaceId && (snap.members || []).some(function (m) { return m.user_id === userId; }));
    } catch (e) { return false; }
  }

  function revalidateCachedSession(userId) {
    (async function () {
      try {
        var auth = await db.auth.getSession();
        var session = auth && auth.data && auth.data.session;
        if (!session) {
          var anon = await db.auth.signInAnonymously();
          session = anon && anon.data && anon.data.session;
        }
        if (!session || !session.user) return;
        if (session.user.id !== userId) {
          S.fast = false; S.space = null; S.me = session.user.id;
          localStorage.removeItem('semsemty.space'); localStorage.removeItem('semsemty.on');
          firstRun(false); return;
        }
        S.me = session.user.id; S.accountEmail = session.user.email || null;
        var result = await db.rpc('my_space');
        if (result.error) return;
        var fresh = result.data && result.data.length ? result.data[0] : null;
        if (fresh) {
          S.space = await hydrateSpace(fresh);
          cacheSpace();
          if (!$('#app').hidden) {
            await loadAll();
            if (S.tab === 'msgs') renderMsgs();
          }
        }
        else {
          S.fast = false; S.space = null;
          localStorage.removeItem('semsemty.space'); localStorage.removeItem('semsemty.on');
          firstRun(true);
        }
      } catch (e) { /* cached home remains available offline */ }
    })();
  }

  /* ---------- offline-first cache: last known data + signed media urls ---------- */
  function saveSnap() {
    if (!S.space) return;
    try {
      localStorage.setItem(SNAP_KEY, JSON.stringify({
        t: Date.now(), sid: S.space.space_id,
        members: S.members || [], dates: S.dates || [], albums: S.albums || [],
        space: { cover_path: S.space.cover_path || null, created_at: S.space.created_at || null, theme: S.space.theme || null },
        theme: S.space.theme || null,
        posts: (S.posts || []).slice(0, 60), activity: (S.activity || []).slice(0, 40),
        statuses: S.statuses || [], garden: S.garden || [], pet: S.pet || null,
        tracks: S.tracks || [], player: S.player || null
      }));
    } catch (e) {}
  }
  function hydrateSnap() {
    try {
      var s = JSON.parse(localStorage.getItem(SNAP_KEY) || 'null');
      if (!s || !S.space || s.sid !== S.space.space_id) return false;
      S.members = s.members || []; S.dates = s.dates || []; S.albums = s.albums || [];
      S.posts = s.posts || []; S.activity = s.activity || []; S.statuses = s.statuses || [];
      S.garden = s.garden || []; S.pet = s.pet || null; S.tracks = s.tracks || []; S.player = s.player || null;
      S.member = (S.members || []).filter(function (m) { return m.user_id === S.me; })[0] || null;
      var snapSpace = s.space && typeof s.space === 'object' ? s.space : {};
      S.space.cover_path = snapSpace.cover_path;
      S.space.created_at = snapSpace.created_at;
      S.space.theme = validTheme(snapSpace.theme || s.theme) ? (snapSpace.theme || s.theme) : null;
      if (S.space.theme) applySharedTheme(S.space.theme);
      return true;
    } catch (e) { return false; }
  }
  var UMAP = null;
  function uLoad() {
    if (UMAP) return UMAP;
    try { UMAP = JSON.parse(localStorage.getItem('semsemty.urls') || '{}') || {}; } catch (e) { UMAP = {}; }
    return UMAP;
  }
  function uSave() {
    try {
      var m = uLoad(), now = Date.now(), out = {};
      Object.keys(m).forEach(function (k) { if (m[k] && m[k].e > now) out[k] = m[k]; });
      var ks = Object.keys(out);
      if (ks.length > 400) ks = ks.slice(ks.length - 400);
      var trim = {}; ks.forEach(function (k) { trim[k] = out[k]; });
      localStorage.setItem('semsemty.urls', JSON.stringify(trim));
    } catch (e) {}
  }

  async function hydrateSpace(space) {
    if (!space || !space.space_id) return space;
    var r = await db.from('spaces').select('cover_path,created_at,theme').eq('id', space.space_id).maybeSingle();
    if (r.error) {
      // Keep cover hydration working when a rollout has not added the shared theme column yet.
      r = await db.from('spaces').select('cover_path,created_at').eq('id', space.space_id).maybeSingle();
    }
    if (!r.error && r.data) {
      space.cover_path = r.data.cover_path;
      space.created_at = r.data.created_at;
      if (Object.prototype.hasOwnProperty.call(r.data, 'theme')) {
        space.theme = validTheme(r.data.theme) ? r.data.theme : null;
        if (space.theme) applySharedTheme(space.theme);
        else seedSharedTheme(space);
      }
    }
    var cover = space.cover_path;
    if (cover == null || cover === '' || String(cover).trim().toLowerCase() === 'null') space.cover_path = null;
    return space;
  }
  var themeSeedPending = {}, themeSeedAttempted = {};
  function seedSharedTheme(space) {
    if (!space || !space.space_id || space.theme || themeSeedPending[space.space_id] || themeSeedAttempted[space.space_id]) return;
    var definition = null;
    try { definition = JSON.parse(localStorage.getItem('semsemty.theme.definition') || 'null'); } catch (e) {}
    var hasLocalChoice = !!(validTheme(definition) || localStorage.getItem('semsemty.theme'));
    if (!hasLocalChoice) return;
    var key = 'semsemty.theme.seeded.' + space.space_id;
    try { if (localStorage.getItem(key) === '1') return; } catch (e) {}
    themeSeedAttempted[space.space_id] = true;
    var choice = validTheme(definition) ? definition : savedTheme();
    if (!validTheme(choice)) return;
    themeSeedPending[space.space_id] = true;
    writeSharedTheme(space, choice).then(function (ok) {
      delete themeSeedPending[space.space_id];
      if (ok) {
        try { localStorage.setItem(key, '1'); } catch (e) {}
      }
    });
  }
  async function mySpace() {
    var r = await db.rpc('my_space');
    if (r.error || !r.data || !r.data.length) return null;
    return await hydrateSpace(r.data[0]);
  }
  async function redeem(token) {
    var r = await db.rpc('redeem_pair', { p_token: token });
    if (r.error) return false;
    S.space = await mySpace();
    cacheSpace();
    return !!S.space;
  }

  /* ---------- first run ---------- */
  function firstRun(enrolledNoSpace) {
    readySplash();
    $('#lock').hidden = true;
    var box = openSheet(
      '<p class="sheet__t">سمسمتي</p>' +
      '<p class="sheet__s">' + (enrolledNoSpace ? 'الجهاز ده مش مربوط بالمساحة. افتح اللينك اللي جالك من تاني.' : 'لو انت اللي بتبدأ: اعمل المساحة، وهيطلعلك لينك واحد تبعته لها. لو اللينك وصلها: تفتحه على طول.') + '</p>' +
      (!enrolledNoSpace && !S.space ? '<button class="btn" id="mk" type="button">أنا اللي هبدأ</button>' : '') +
      '<button class="btn btn--ghost" id="paste" type="button">عندي لينك</button>' +
      '<button class="btn btn--ghost" id="accountSignIn" type="button">عندي حساب</button>'
    );
    var makeSpace = box.querySelector('#mk');
    if (makeSpace) makeSpace.addEventListener('click', async function () {
      var nm = S.member && S.member.display_name ? S.member.display_name : '';
      var r = await db.rpc('create_space', { display_name: nm });
      if (r.error) return toast('مش قادر أعمل مساحة جديدة. لو عندك مساحة بالفعل، ادخل بحسابك أو افتح لينكها.');
      S.space = await mySpace();
      localStorage.setItem('semsemty.on', '1');
      cacheSpace();
      var p = await db.rpc('make_pair_link');
      if (p.error) return toast('اتعملت، بس اللينك مش جاهز');
      showPair(linkBase() + '#pair=' + p.data);
    });
    box.querySelector('#paste').addEventListener('click', function () {
      var v = prompt('اللينك أو الكود');
      if (!v) return;
      var m = v.match(/pair=([A-Za-z0-9]+)/) || v.match(/^([A-Za-z0-9]{20,})$/);
      if (!m) return toast('اللينك مش مفهوم');
      redeem(m[1]).then(function (ok) { if (ok) { localStorage.setItem('semsemty.on', '1'); closeSheet(); toLock(); } else toast('اللينك مش شغال'); });
    });
    box.querySelector('#accountSignIn').addEventListener('click', accountSignInSheet);
  }

  function accountSignInSheet() {
    var box = openSheet(
      '<p class="sheet__t">دخول لحسابك</p>' +
      '<p class="sheet__s">مرة واحدة على الجهاز ده، وبعدها هتدخل على مساحتك على طول.</p>' +
      '<div class="fld"><span>الإيميل</span><input id="accountEmail" type="email" inputmode="email" autocomplete="username" dir="ltr" placeholder="name@example.com"></div>' +
      '<div class="fld"><span>كلمة السر</span><input id="accountPassword" type="password" autocomplete="current-password" dir="ltr"></div>' +
      '<button class="btn" id="accountSubmit" type="button">دخول</button>' +
      '<button class="btn btn--ghost" id="accountCancel" type="button">رجوع</button>'
    );
    var submit = box.querySelector('#accountSubmit');
    var email = box.querySelector('#accountEmail');
    var pass = box.querySelector('#accountPassword');
    box.querySelector('#accountCancel').addEventListener('click', function () { firstRun(false); });
    async function signIn() {
      var address = (email.value || '').trim();
      var secret = pass.value || '';
      if (!address || !secret) return toast('اكتب الإيميل وكلمة السر');
      submit.disabled = true; submit.textContent = 'بدخل…';
      try {
        var result = await db.auth.signInWithPassword({ email: address, password: secret });
        if (result.error || !result.data || !result.data.user) {
          submit.disabled = false; submit.textContent = 'دخول';
          pass.value = '';
          return toast('الإيميل أو كلمة السر مش مظبوطين');
        }
        S.me = result.data.user.id;
        S.accountEmail = result.data.user.email || address;
        var space = await mySpace();
        if (!space) {
          submit.disabled = false; submit.textContent = 'دخول';
          return toast('الحساب ده لسه ملوش مساحة');
        }
        S.space = space;
        localStorage.setItem('semsemty.on', '1');
        cacheSpace();
        closeSheet();
        unlock();
      } catch (e) {
        submit.disabled = false; submit.textContent = 'دخول';
        toast('مش قادر أدخل دلوقتي');
      }
    }
    submit.addEventListener('click', signIn);
    [email, pass].forEach(function (input) { input.addEventListener('keydown', function (e) { if (e.key === 'Enter') signIn(); }); });
    setTimeout(function () { email.focus(); }, 80);
  }

  function showPair(link) {
    var box = openSheet(
      '<p class="sheet__t">لينك واحد وبس</p>' +
      '<p class="sheet__s">ابعتهولها، أول ما تفتحه من موبايلها تدخل معاك على طول. بعد كده كل واحد يفتح ببصمته أو بكلمة السر.</p>' +
      '<div class="fld"><span>اللينك</span><input id="pairInput" readonly value="' + link + '"></div>' +
      '<button class="btn" id="shareBtn" type="button">ابعته اللينك</button>' +
      '<button class="btn btn--ghost" id="copyBtn" type="button">انسخه</button>' +
      '<button class="btn btn--ghost" id="doneBtn" type="button">تمام، افتح التطبيق</button>'
    );
    box.querySelector('#shareBtn').addEventListener('click', function () {
      if (navigator.share) navigator.share({ title: 'Semsemty', text: 'مساحتنا', url: link }).catch(function () {});
      else copy(link, 'اتنسخ');
    });
    box.querySelector('#copyBtn').addEventListener('click', function () { copy(link, 'اتنسخ'); });
    box.querySelector('#doneBtn').addEventListener('click', function () { closeSheet(); toLock(); });
  }

  /* ---------- pin ---------- */
  function pinKey() { return 'semsemty.pin.' + (S.space ? S.space.space_id : 'local'); }
  function pinGet() { return localStorage.getItem(pinKey()) || '123123'; }
  function pinSet(v) { localStorage.setItem(pinKey(), v); }

  function bindLock() {
    try {
      var ls = $('#loveScene');
      if (ls) {
        ls.classList.add('run');
        var rp = $('#loveReplay');
        if (rp) rp.addEventListener('click', function (e) {
          e.stopPropagation();
          ls.classList.remove('run');
          void ls.offsetWidth;
          ls.classList.add('run');
          try { haptic(5); } catch (err) {}
        });
      }
    } catch (e) {}
    var padBox = $('#pad');
    if (!padBox.children.length) {
      var LETTERS = { 1: '', 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ', 0: '+' };
      ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (d) {
        var b = el('button'); b.type = 'button'; b.setAttribute('data-n', d);
        b.innerHTML = '<span>' + ar(d) + '</span><small>' + (LETTERS[d] || '') + '</small>';
        padBox.appendChild(b);
      });
      var bioSlot2 = el('button', 'pad__bio', '');
      bioSlot2.type = 'button'; bioSlot2.id = 'padBio'; bioSlot2.disabled = true;
      bioSlot2.setAttribute('aria-label', 'افتح بالبصمة');
      bioSlot2.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-2.1 0-4 .8-5.4 2.2a1 1 0 0 0 1.4 1.4A5.7 5.7 0 0 1 12 5c3.1 0 5.7 2.5 5.7 5.7 0 1.4-.1 2.6-.4 3.8a1 1 0 1 0 1.9.6c.3-1.4.5-2.8.5-4.4C19.7 6.4 16.3 3 12 3Zm-8 6.4a1 1 0 0 0-1 1c0 4.2.9 7.6 2.4 10a1 1 0 0 0 1.7-1C5.7 17.4 5 14.4 5 10.4a1 1 0 0 0-1-1Zm16 0a1 1 0 0 0-1 1c0 1.3-.1 2.5-.4 3.6a1 1 0 1 0 1.9.6c.3-1.2.5-2.6.5-4.2a1 1 0 0 0-1-1ZM12 7.6A3.1 3.1 0 0 0 8.9 10.7c0 3.4-.5 6.3-1.5 8.6a1 1 0 0 0 1.8.8c1.1-2.5 1.7-5.7 1.7-9.4a1.1 1.1 0 0 1 2.2 0c0 2.6-.2 5-.7 7.1a1 1 0 1 0 2 .4c.5-2.2.7-4.7.7-7.5A3.1 3.1 0 0 0 12 7.6Zm0 3.5a1 1 0 0 0-1 1c0 2.7-.3 4.9-.9 6.7a1 1 0 1 0 1.9.7c.7-2 1-4.4 1-7.4a1 1 0 0 0-1-1Zm-4.6 6.4a1 1 0 0 0-1.2.6c-.2.5 0 1.1.5 1.3.6.2 1.1 0 1.3-.5.2-.6 0-1.2-.6-1.4Z"/></svg>';
      padBox.appendChild(bioSlot2);
      var zero = el('button'); zero.type = 'button'; zero.setAttribute('data-n', '0');
      zero.innerHTML = '<span>' + ar('0') + '</span><small>+</small>';
      padBox.appendChild(zero);
      var del = el('button', 'ghost pad__del', '');
      del.type = 'button'; del.setAttribute('aria-label', 'امسح');
      del.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5h8.9a2.6 2.6 0 0 1 2.6 2.6v7.8a2.6 2.6 0 0 1-2.6 2.6H9.5L4 12.7a1 1 0 0 1 0-1.4Z"/><path d="M12.4 9.7l4.3 4.6M16.7 9.7l-4.3 4.6"/></svg>';
      padBox.appendChild(del);
    }
    var bioSlot = $('#padBio');
    padBox.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      if (b.id === 'padBio') { bioUnlock(); return; }
      if (b.classList.contains('pad__del') || b.classList.contains('ghost')) {
        S.pin = S.pin.slice(0, -1); drawDots(); haptic(5); return;
      }
      var n = b.getAttribute('data-n');
      if (n != null) { press(n); }
    });
    $('#btnBio').addEventListener('click', bioUnlock);
    drawDots();
    if (window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function (ok) {
        if (bioSlot) { bioSlot.disabled = !ok; bioSlot.classList.toggle('is-off', !ok); }
        if ($('#btnBio')) $('#btnBio').hidden = !ok || !localStorage.getItem('semsemty.bio');
      }).catch(function () {});
    }
  }

  function drawDots() {
    var box = $('#dots'); box.innerHTML = '';
    for (var i = 0; i < 6; i++) { var d = el('i'); if (i < S.pin.length) d.className = 'on'; box.appendChild(d); }
  }

  function press(d) {
    if (S.pin.length >= 6) return;
    var btn = $('#pad button[data-n="' + d + '"]');
    if (btn) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
    S.pin += d; drawDots(); haptic(8);
    if (S.pin.length === 6) {
      if (S.pin === pinGet()) { blip(760, .12); openVault(); }
      else {
        var dots = $('#dots'), hint = $('#lockHint');
        dots.classList.add('err', 'shake'); haptic([18, 60, 18]);
        if (hint) { hint.classList.add('err'); hint.textContent = 'السر مش مظبوط، جرّب تاني'; }
        setTimeout(function () {
          S.pin = ''; drawDots(); dots.classList.remove('err', 'shake');
          if (hint) { hint.classList.remove('err'); hint.textContent = '٦ أرقام'; }
        }, 900);
      }
    }
  }

  function openVault() {
    var lk = $('#lock');
    if (!lk) { unlock(); return; }
    lk.classList.add('is-open');
    haptic([10, 45, 18]);
    setTimeout(function () { unlock(); }, 540);
  }

  async function unlock() {
    $('#lock').hidden = true; $('#app').hidden = false;
    try { stopLockOrb(); } catch (e) {}
    try { playSnd('start'); } catch (e) {}
    hydrateSnap();
    markSeen();
    go(S.tab || 'home');
    subscribe();
    startPoll();
    loadAll().then(function () {
      saveSnap();
      try { if (S.tab === 'home') renderHome(); else if (S.tab === 'space') renderSpace(); } catch (e) {}
    }).catch(function () {});
  }

  /* ---------- keep both phones in step ---------- */
  var seenAct = {}, pollT = null, polling = false;
  function markSeen() { (S.activity || []).forEach(function (a) { seenAct[a.id] = 1; }); }
  function startPoll() {
    stopPoll();
    pollT = setInterval(function () {
      if (document.hidden || !S.space) return;
      refreshAll();
    }, 15000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && S.space && !$('#app').hidden) refreshAll();
    });
  }
  function stopPoll() { if (pollT) { clearInterval(pollT); pollT = null; } }
  async function refreshSharedSpace() {
    var current = S.space;
    if (!current || !current.space_id) return;
    try {
      var r = await db.from('spaces').select('cover_path,created_at,theme').eq('id', current.space_id).limit(1);
      if (r.error || !Array.isArray(r.data) || !r.data.length || S.space !== current) return;
      var row = r.data[0];
      var oldCover = normalizeCoverPath(current.cover_path);
      var newCover = normalizeCoverPath(row.cover_path);
      var oldTheme = validTheme(current.theme) ? JSON.stringify(current.theme) : '';
      var newTheme = validTheme(row.theme) ? JSON.stringify(row.theme) : '';
      current.created_at = row.created_at || current.created_at || null;
      current.cover_path = newCover;
      current.theme = validTheme(row.theme) ? row.theme : null;
      cacheSpace();
      if (newTheme && newTheme !== oldTheme) {
        cacheTheme(row.theme);
        S.preview = null;
        paintTheme(row.theme);
        if (S.tab === 'settings') renderSettings();
      }
      if (newCover !== oldCover) await loadCover();
      saveSnap();
    } catch (e) {
      // A failed refresh must not clear the currently displayed theme or cover.
    }
  }
  function normalizeCoverPath(path) {
    return path == null || path === '' || String(path).trim().toLowerCase() === 'null' ? null : path;
  }
  async function refreshAll() {
    if (polling || !S.space) return;
    polling = true;
    try {
      await Promise.all([refreshSharedSpace(), loadMembers(), loadDates(), loadAlbums(), loadPosts(), loadActivity(), loadStatuses(), loadGarden(), loadPet(), loadTracks(), loadPlayer()]);
      (S.activity || []).forEach(function (a) {
        if (seenAct[a.id]) return;
        seenAct[a.id] = 1;
        if (!a.actor || a.actor === S.me) return;
        if (a.kind === 'miss') showMoment(ic('heart', 66), 'وحشتيني', 'قالت لك وحشتني دلوقتي', 'قافل');
        else if (a.kind === 'hug') showMoment(ic('hug', 66), 'وصل حضن', 'حضن منها ليك', 'قافل');
        else if (ACT[a.kind]) toast(memberName(a.actor) + ' ' + ACT[a.kind].t);
        if (S.notif) blip(840, .12);
      });
      if (S.tab === 'home') { renderHome(); }
      if (S.tab === 'garden') { renderGarden(); renderPet(); }
      if (S.tab === 'gallery') renderGallery();
      if (S.tab === 'voice') renderVoice();
      if (S.tab === 'msgs') renderMsgs();
      if (S.tab === 'space') renderSpace();
      if (S.tab === 'dates') renderDates();
      if (S.tab === 'music') renderMusic();
      if (S.tab === 'home' || S.tab === 'space') renderSpace();
    } catch (e) {}
    polling = false;
  }

  function toLock() {
    readySplash();
    $('#app').hidden = true; $('#lock').hidden = false;
    var lk = $('#lock'); if (lk) lk.classList.remove('is-open');
    S.pin = ''; drawDots();
    var hint = $('#lockHint');
    if (hint) { hint.classList.remove('err'); hint.textContent = '٦ أرقام'; }
    $('#btnBio').hidden = !localStorage.getItem('semsemty.bio');
  }

  /* ---------- biometric ---------- */
  function b64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }

  async function bioRegister() {
    if (!window.PublicKeyCredential) return toast('الموبايل ده مش بيدعم البصمة');
    if (localStorage.getItem('semsemty.bio')) return toast('البصمة متسجلة خلاص');
    try {
      var cred = await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: 'Semsemty' },
          user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'semsemty', displayName: 'Semsemty' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
          timeout: 60000, attestation: 'none'
        }
      });
      if (cred && cred.id) { localStorage.setItem('semsemty.bio', b64(cred.rawId || new Uint8Array())); toast('اتسجلت البصمة'); }
    } catch (e) { toast('مش قادر أسجل البصمة'); }
  }

  async function bioUnlock() {
    var id = localStorage.getItem('semsemty.bio');
    if (!id) return;
    try {
      var ok = await navigator.credentials.get({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          allowCredentials: [{ id: unb64(id), type: 'public-key' }],
          userVerification: 'required', timeout: 60000
        }
      });
      if (ok) { blip(820, .14); unlock(); }
    } catch (e) { toast('البصمة مش مظبوطة، اكتب السر'); }
  }

  /* ================= shell ================= */
  function bindShell() {
    $$('#dock button').forEach(function (b) {
      b.addEventListener('click', function () { haptic(6); go(b.getAttribute('data-go')); });
    });
    var bl = $('#btnLockTop') || $('#btnLockPhoto');
    if (bl) bl.addEventListener('click', function (e) { e.stopPropagation(); haptic(8); toLock(); });
    var bcv = $('#btnCover'); if (bcv) bcv.addEventListener('click', function () { pickCover(); });
    var sp = $('#scr-space');
    if (sp) sp.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var fn = SPACE_ACT[b.getAttribute('data-act')];
      if (fn) { haptic(7); fn(); }
    });
    var bc = $('#btnCrop'); if (bc) bc.addEventListener('click', function (e) { e.stopPropagation(); openCrop(); });
    $('#coverEmpty').addEventListener('click', function () { pickCover(); });
    var bcd = $('#btnCoverDel'); if (bcd) bcd.addEventListener('click', function (e) { e.stopPropagation(); confirmCoverRemove(bcd); });
    var bad = $('#btnAddDate'); if (bad) bad.addEventListener('click', function () { dateSheet(); });
    var csetup = $('#counterSetup');
    if (csetup) csetup.addEventListener('click', function () { dateSheet(); });
    var addDateHome = $('#btnAddDateHome');
    if (addDateHome) addDateHome.addEventListener('click', function () { dateSheet(); });
    var qm = $('#btnAddMemQuick'); if (qm) qm.addEventListener('click', function () { haptic(6); dateSheet(); });
    var qg = $('#btnGardenQuick'); if (qg) qg.addEventListener('click', function () { haptic(6); go('garden'); });
    $('#btnUpload').addEventListener('click', uploadSheet);
    $('#btnRec').addEventListener('click', toggleRec);
    $('#recStop').addEventListener('click', stopRec);
    $('#filePhoto').addEventListener('change', onPhoto);
    $('#fileVideo').addEventListener('change', onVideo);
    $('#fileAvatar').addEventListener('change', onAvatar);
    $('#viewerX').addEventListener('click', function () { $('#viewer').hidden = true; });
    $('#viewer').addEventListener('click', function (e) { if (e.target.id === 'viewer') $('#viewer').hidden = true; });
    var maw = $('#meAvatarWrap'); if (maw) maw.addEventListener('click', function () { $('#fileAvatar').click(); });
    bindCam();
    bindMusic();
    var ms = $('#msgSend'); if (ms) ms.addEventListener('click', sendMsg);
    var mi = $('#msgInput');
    if (mi) {
      mi.addEventListener('input', function () { mi.style.height = 'auto'; mi.style.height = Math.min(110, mi.scrollHeight) + 'px'; });
      mi.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); } });
    }
  }

  function go(tab) {
    S.tab = tab;
    ['home', 'space', 'dates', 'gallery', 'voice', 'msgs', 'garden', 'orbit', 'stars', 'music', 'settings'].forEach(function (k) {
      var s = $('#scr-' + k); if (s) s.hidden = (k !== tab);
    });
    $$('#dock button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-go') === tab); });
    S.badge = 0; $$('.dock__badge').forEach(function (n) { n.remove(); });
    if (tab === 'home') renderHome();
    if (tab === 'space') renderSpace();
    if (tab === 'dates') renderDates();
    if (tab === 'gallery') renderGallery();
    if (tab === 'voice') renderVoice();
    if (tab === 'msgs') renderMsgs();
    var mb = $('#msgBar'); if (mb) mb.hidden = (tab !== 'msgs');
    if (tab === 'garden') renderGarden(); else stopGarden();
    if (tab === 'orbit') startOrbit();
    else stopOrbit();
    if (tab === 'music') renderMusic();
    setTimeout(placeNowBar, 60);
    if (tab === 'stars') startStars();
    else stopStars();
    if (tab === 'settings') renderSettings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ================= data ================= */
  async function loadAll() {
    if (!S.space) return;
    S.space = await hydrateSpace(S.space);
    cacheSpace();
    await Promise.all([loadMembers(), loadDates(), loadAlbums(), loadPosts(), loadActivity(), loadStatuses(), loadGarden(), loadPet(), loadTracks(), loadPlayer()]);
    renderTop(); await loadCover();
    saveSnap();
  }

  async function loadMembers() {
    var r = await db.from('members').select('*').eq('space_id', S.space.space_id);
    S.members = r.data || [];
    S.member = S.members.filter(function (m) { return m.user_id === S.me; })[0] || null;
    if (S.member && S.member.avatar_path) {
      var u = await sign(S.member.avatar_path);
      if (u) { var _av = $('#meAvatar'); if (_av) { _av.src = u; _av.hidden = false; } var _ae = $('#meAvatarEmpty'); if (_ae) _ae.hidden = true; }
    }
  }

  async function loadDates() {
    var r = await db.from('dates').select('*').eq('space_id', S.space.space_id).order('at_date', { ascending: true });
    S.dates = r.data || [];
  }

  /* البداية بتيجي من المساحة نفسها (أول تاريخ محفوظ)، مش من الملف العام */
  function counterStart() {
    var rows = (S.dates || []).filter(function (d) { return d.mode !== 'until'; })
      .map(function (d) { return new Date(d.at_date + 'T00:00:00'); })
      .filter(function (d) { return !isNaN(d.getTime()); });
    if (!rows.length) return null;
    rows.sort(function (a, b) { return a - b; });
    return rows[0];
  }

  async function loadAlbums() {
    var r = await db.from('albums').select('*').eq('space_id', S.space.space_id).order('created_at', { ascending: true });
    S.albums = r.data || [];
  }

  async function loadPosts() {
    var r = await db.from('posts').select('*').eq('space_id', S.space.space_id).order('created_at', { ascending: false }).limit(120);
    S.posts = r.data || [];
  }

  async function sign(path) {
    if (!path) return null;
    if (S.urls[path]) return S.urls[path];
    var m = uLoad(), hit = m[path];
    if (hit && hit.u && hit.e > Date.now() + 60000) { S.urls[path] = hit.u; return hit.u; }
    var r = await db.storage.from('media').createSignedUrl(path, 60 * 60 * 12);
    if (r.data && r.data.signedUrl) {
      S.urls[path] = r.data.signedUrl;
      m[path] = { u: r.data.signedUrl, e: Date.now() + 11 * 3600 * 1000 };
      uSave();
      return r.data.signedUrl;
    }
    return null;
  }

  function subscribe() {
    if (!S.space) return;
    if (S.chan) db.removeChannel(S.chan);
    var sid = S.space.space_id;
    S.chan = db.channel('semsemty-' + sid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts', filter: 'space_id=eq.' + sid }, function (pl) {
        var mine = pl.new && pl.new.author_id === S.me;
        if (!mine && S.notif) { blip(880, .12); toast('وصلتك حاجة جديدة'); }
        if (!mine) badge();
        schedule('posts', function () {
          loadPosts().then(function () {
            if (S.tab === 'gallery') renderGallery();
            if (S.tab === 'voice') renderVoice();
            if (S.tab === 'msgs') renderMsgs();
          });
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dates', filter: 'space_id=eq.' + sid }, function () {
        schedule('dates', function () {
          loadDates().then(function () { if (S.tab === 'dates') renderDates(); if (S.tab === 'home') renderDatesRow(); });
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activity', filter: 'space_id=eq.' + sid }, function (pl) {
        var n = pl.new || {};
        if (n.actor && n.actor !== S.me) {
          var m = ACT[n.kind];
          if (n.kind === 'miss') showMoment(ic('heart', 66), 'وحشتيني', 'قالت لك وحشتني دلوقتي', 'قافل');
          else if (n.kind === 'hug') showMoment(ic('hug', 66), 'وصل حضن', 'حضن منها ليك', 'قافل');
          else if (m) toast(memberName(n.actor) + ' ' + m.t);
          if (S.notif) blip(840, .12);
        }
        schedule('activity', function () {
          loadActivity().then(function () { markSeen(); if (S.tab === 'home') renderTimeline(); });
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'statuses', filter: 'space_id=eq.' + sid }, function () {
        schedule('statuses', function () { loadStatuses().then(function () { renderStatusRow(); renderMoodButton(); }); });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tracks', filter: 'space_id=eq.' + sid }, function () {
        schedule('tracks', function () { loadTracks().then(function () { if (S.tab === 'music') renderMusic(); paintNow(); }); });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'player_state', filter: 'space_id=eq.' + sid }, function () {
        schedule('player', function () { loadPlayer().then(applyRemotePlayer); });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'spaces', filter: 'id=eq.' + sid }, function () {
        schedule('space', function () {
          hydrateSpace(S.space).then(function () {
            if (S.tab === 'home') renderHome();
            if (S.tab === 'settings') renderSettings();
          });
        });
      })
      .subscribe();
  }

  var pendingRender = {}, renderTimer = null;
  function schedule(key, fn) {
    pendingRender[key] = fn;
    if (renderTimer) return;
    renderTimer = setTimeout(function () {
      renderTimer = null;
      var q = pendingRender; pendingRender = {};
      Object.keys(q).forEach(function (k) { try { q[k](); } catch (e) {} });
    }, 140);
  }

  function badge() {
    if (S.tab !== 'home' && S.tab !== 'gallery' && S.tab !== 'voice') return;
    var b = $('#dock button[data-go="' + S.tab + '"]');
    if (b && !$('.dock__badge', b)) { var d = el('i', 'dock__badge'); b.appendChild(d); }
  }

  /* ================= top / greeting ================= */
  function renderTop() {
    var h = new Date().getHours();
    var g = h < 5 ? 'لسه صاحي؟' : h < 12 ? 'صباح الخير' : h < 18 ? 'نهارك سعيد' : 'مساء الخير';
    var _g = $('#greet'); if (_g) _g.textContent = g;
    var nm = (S.member && S.member.display_name) || '';
    var _n = $('#meName'); if (_n) _n.textContent = nm || 'سمسمتي';
    var _ae = $('#meAvatarEmpty');
    if (_ae) _ae.textContent = nm ? nm.trim().charAt(0) : 'س';
    var other = S.members.filter(function (m) { return m.user_id !== S.me; })[0];
    var who = other && other.display_name ? other.display_name : 'سمسمتي';
    var _hg = $('#heroGreet'); if (_hg) _hg.textContent = h < 12 ? 'صباح الورد يا ' + who : h < 18 ? 'نهارك حلو يا ' + who : 'مساء الحب يا ' + who;
  }

  /* ================= home ================= */
  function startTicks() { if (S.tick) clearInterval(S.tick); watchCounter(); tickOnce(); S.tick = setInterval(tickOnce, 1000); }
  function watchCounter() {
    var el = document.querySelector('.counter');
    if (!el || !window.IntersectionObserver || el.__w) return;
    el.__w = 1;
    new IntersectionObserver(function (es) { S.counterOn = !!es[0].isIntersecting; }, { threshold: 0.01 }).observe(el);
  }

  function tickOnce() {
    if (document.hidden || S.counterOn === false) return;
    var start = counterStart();
    if (!start) {
      setText('#tD', '—'); setText('#tH', '—'); setText('#tM', '—'); setText('#tS', '—');
      setText('#daysNum', '—');
      return;
    }
    var ms = Math.max(0, Date.now() - start.getTime());
    var d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, mi = Math.floor(ms / 60000) % 60, se = Math.floor(ms / 1000) % 60;
    setText('#tD', ar(d)); setText('#tH', ar(pad(h))); setText('#tM', ar(pad(mi))); setText('#tS', ar(pad(se)));
    var nn = $('#daysNum');
    if (nn && nn.textContent !== ar(d)) {
      var grew = nn.textContent !== ar(0) && nn.textContent !== '';
      nn.textContent = ar(d);
      if (grew) { nn.classList.remove('pop'); void nn.offsetWidth; nn.classList.add('pop'); }
    }
  }
  function setText(sel, v) { var n = $(sel); if (n && n.textContent !== v) n.textContent = v; }

  function renderHome() {
    renderTop();
    renderMoodButton(); renderStatusRow(); renderTimeline();
    var st = counterStart();
    var _hs = $('#heroSub'); if (_hs) _hs.textContent = st ? 'من ' + fmt(st) : '';
    var cw = document.querySelector('.counter');
    if (cw) cw.classList.toggle('is-empty', !st);
    var cs = $('#counterSetup'); if (cs) cs.hidden = !!st;
    renderDatesRow(); renderUpcoming();
  }

  function renderDatesRow() {
    var row = $('#datesRow'); if (!row) return;
    row.innerHTML = '';
    var add0 = el('div', 'dcard dcard--add');
    add0.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
    add0.addEventListener('click', function () { dateSheet(); });
    row.appendChild(add0);
    S.dates.slice(0, 8).forEach(function (d) {
      var c = el('div', 'dcard' + (d.mode === 'until' ? ' dcard--until' : ''));
      var v = dateValue(d);
      c.appendChild(el('b', null, v.num));
      c.appendChild(el('span', null, d.title));
      c.appendChild(el('i', null, v.sub));
      c.addEventListener('click', function () { dateView(d); });
      row.appendChild(c);
    });
  }

  /* ---------- upcoming ---------- */
  function upcomingItems() {
    var t = midnight();
    return (S.dates || []).map(function (d) {
      var at = new Date(d.at_date + 'T00:00:00');
      var n = nextAnniv(at);
      var days = Math.max(0, Math.round((n - t) / 86400000));
      var span = Math.max(1, Math.round((n - new Date(n.getFullYear() - 1, n.getMonth(), n.getDate())) / 86400000));
      return { d: d, n: n, days: days, pct: Math.max(2, Math.min(100, 100 - (days / span) * 100)) };
    }).sort(function (a, b) { return a.days - b.days; });
  }

  function renderUpcoming() {
    var box = $('#upcoming'); if (!box) return;
    box.innerHTML = '';
    var items = upcomingItems();
    if (!items.length) {
      var e = el('div', 'upc upc--empty');
      e.innerHTML = '<div class="upc__ic">' + ic('clock', 20) + '</div>' +
        '<div class="upc__tx"><b>لسه مفيش حاجة جاية</b><span>ضيف تاريخ من تواريخنا وهيتحسب هنا لوحده</span></div>';
      e.addEventListener('click', function () { dateSheet(); });
      box.appendChild(e);
      return;
    }
    var top = items[0];
    var c = el('div', 'upc');
    c.innerHTML =
      '<div class="upc__ring"><b>' + ar(top.days) + '</b><i>يوم</i></div>' +
      '<div class="upc__body">' +
        '<span class="upc__k">' + (top.d.mode === 'until' ? 'باقي على' : 'الذكرى الجاية') + '</span>' +
        '<b class="upc__t">' + esc(top.d.title) + '</b>' +
        '<span class="upc__d">' + esc(fmt(top.n)) + '</span>' +
      '</div>' +
      '<div class="upc__bar"><i style="width:' + top.pct.toFixed(1) + '%"></i></div>';
    c.addEventListener('click', function () { dateSheet(top.d); });
    box.appendChild(c);
    if (items.length > 1) {
      var row = el('div', 'upcRow');
      items.slice(1, 4).forEach(function (it) {
        var m = el('div', 'upcMini');
        m.innerHTML = '<span class="upcMini__t">' + esc(it.d.title) + '</span><b>' + ar(it.days) + '</b><i>يوم</i>';
        m.addEventListener('click', function () { dateSheet(it.d); });
        row.appendChild(m);
      });
      box.appendChild(row);
    }
  }

  function dateValue(d) {
    var at = new Date(d.at_date + 'T00:00:00');
    var today = midnight();
    if (d.mode === 'until') {
      var n = Math.ceil((nextAnniv(at) - today) / 86400000);
      return { num: ar(Math.max(0, n)), sub: fmt(at) };
    }
    var days = Math.max(0, Math.floor((today - new Date(at.getFullYear(), at.getMonth(), at.getDate())) / 86400000));
    return { num: ar(days), sub: 'من ' + fmt(at) };
  }

  function midnight() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function nextAnniv(d) {
    var t = midnight(), n = new Date(t.getFullYear(), d.getMonth(), d.getDate());
    if (n < t) n = new Date(t.getFullYear() + 1, d.getMonth(), d.getDate());
    return n;
  }
  function fmt(d) { try { return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function clock(ms) { var s = Math.round(ms / 1000); return ar(Math.floor(s / 60)) + ':' + ar(pad(s % 60)); }

  /* ---------- cover ---------- */
  function coverEmpty(on) {
    var e = $('#coverEmpty'); if (e) e.hidden = !on;
    var fr = $('#photoFrame'); if (fr) fr.classList.toggle('is-empty', !!on);
    var img = $('#coverImg'); if (img) img.hidden = !!on;
    var del = $('#btnCoverDel'); if (del) del.hidden = !!on;
    var cr = $('#btnCrop'); if (cr) cr.hidden = !!on;
  }
  function coverFailed() {
    var img = $('#coverImg');
    if (img) { img.onerror = null; img.removeAttribute('src'); }
    coverEmpty(true);
    toast('الصورة مش متاحة دلوقتي');
  }
  async function loadCover() {
    var img = $('#coverImg');
    if (img) img.onerror = coverFailed;
    var p = S.space && S.space.cover_path;
    if (p == null || p === '' || String(p).trim().toLowerCase() === 'null') {
      if (S.space) S.space.cover_path = null;
      $('#coverImg').removeAttribute('src'); coverEmpty(true); return;
    }
    var previous = img && img.getAttribute('src');
    var u = await sign(p);
    if (u) { img.src = u; coverEmpty(false); applyCrop(); }
    else if (!previous) coverFailed();
    else toast('الصورة مش متاحة دلوقتي');
  }
  /* ---------- photo crop / position (§4) ---------- */
  var CROP = { z: 1, tx: 0, ty: 0 };
  function cropKey() { return 'semsemty.crop.' + ((S.space && S.space.space_id) || 'x'); }
  function cropClamp() {
    var lim = Math.max(0, (CROP.z - 1) / 2);
    CROP.tx = Math.max(-lim, Math.min(lim, CROP.tx));
    CROP.ty = Math.max(-lim, Math.min(lim, CROP.ty));
  }
  function cropStyle(el, c) {
    if (!el) return;
    el.style.transform = 'translate(' + (c.tx * 100).toFixed(2) + '%,' + (c.ty * 100).toFixed(2) + '%) scale(' + c.z.toFixed(3) + ')';
  }
  function applyCrop() {
    cropClamp();
    cropStyle($('#coverImg'), CROP);
  }
  function loadCrop() {
    try {
      var c = JSON.parse(localStorage.getItem(cropKey()) || 'null');
      if (c && typeof c.z === 'number') { CROP = { z: Math.max(1, Math.min(2.4, c.z)), tx: c.tx || 0, ty: c.ty || 0 }; }
      else CROP = { z: 1, tx: 0, ty: 0 };
    } catch (e) { CROP = { z: 1, tx: 0, ty: 0 }; }
    applyCrop();
  }
  function saveCrop() {
    try { localStorage.setItem(cropKey(), JSON.stringify(CROP)); } catch (e) {}
    applyCrop();
  }
  function openCrop() {
    var src = $('#coverImg') && $('#coverImg').getAttribute('src');
    if (!src) return;
    var tmp = { z: CROP.z, tx: CROP.tx, ty: CROP.ty };
    openSheet(
      '<h3 class="sheet__t">تظبيط الصورة</h3>' +
      '<p class="sheet__s">اسحب الصورة بصباعك وزوّم براحتك، اللي بره المربع بيتقص.</p>' +
      '<div class="crop" id="cropBox"><img id="cropImg" src="' + src + '" alt=""></div>' +
      '<div class="crop__lbl"><span>تكبير</span><b id="cropVal">' + Math.round(tmp.z * 100) + '%</b></div>' +
      '<input class="crop__range" id="cropZoom" type="range" min="100" max="240" step="1" value="' + Math.round(tmp.z * 100) + '">' +
      '<div class="crop__row"><button class="btn" id="cropSave" type="button">تم</button>' +
      '<button class="btn btn--ghost" id="cropReset" type="button">رجّع زي الأول</button></div>' +
      '<p class="crop__hint">التظبيط بيتحفظ على الجهاز ده</p>'
    );
    var box = $('#cropBox'), img = $('#cropImg'), zoom = $('#cropZoom'), val = $('#cropVal');
    var paint = function () { cropClamp(); cropStyle(img, tmp); if (val) val.textContent = Math.round(tmp.z * 100) + '%'; };
    paint();
    var drag = null;
    box.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, y: e.clientY, tx: tmp.tx, ty: tmp.ty, w: box.clientWidth || 1 };
      try { box.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag) return;
      tmp.tx = drag.tx + (e.clientX - drag.x) / drag.w;
      tmp.ty = drag.ty + (e.clientY - drag.y) / drag.w;
      paint();
    });
    var endDrag = function () { drag = null; };
    box.addEventListener('pointerup', endDrag);
    box.addEventListener('pointercancel', endDrag);
    zoom.addEventListener('input', function () { tmp.z = Math.max(1, Math.min(2.4, (+zoom.value) / 100)); paint(); });
    $('#cropReset').addEventListener('click', function () { tmp.z = 1; tmp.tx = 0; tmp.ty = 0; zoom.value = 100; paint(); });
    $('#cropSave').addEventListener('click', function () {
      CROP = { z: tmp.z, tx: tmp.tx, ty: tmp.ty };
      cropClamp(); saveCrop(); closeSheet(); haptic(10); toast('الصورة اتظبطت');
    });
  }

  function pickCover() {
    S.coverPending = true;
    if (camSupported()) openCam(); else $('#filePhoto').click();
  }

  function confirmCoverRemove(btn) {
    var b = btn || $('#btnCoverDel');
    if (!b) { removeCover(); return; }
    if (b.getAttribute('data-armed') !== '1') {
      b.setAttribute('data-armed', '1'); b.classList.add('is-armed');
      toast('دوس تاني لو متأكد');
      setTimeout(function () { b.removeAttribute('data-armed'); b.classList.remove('is-armed'); }, 4000);
      return;
    }
    removeCover();
  }

  async function removeCover() {
    var old = S.space.cover_path;
    var r = await db.rpc('set_cover', { p_path: null });
    if (r.error) return toast('مش قادر أشيلها');
    S.space.cover_path = null; cacheSpace(); coverEmpty(true);
    if (old) await db.storage.from('media').remove([old]);
    toast('اتشالت'); if (S.tab === 'settings') renderSettings();
  }

  async function setCover(blob, type) {
    var path = S.space.space_id + '/cover-' + Date.now() + '.' + ext(type);
    var up = await db.storage.from('media').upload(path, blob, { contentType: type });
    if (up.error) return toast('مش قادر أحفظ الصورة');
    var r = await db.rpc('set_cover', { p_path: path });
    if (r.error) {
      await db.storage.from('media').remove([path]);
      return toast('الصورة اترفعت، بس مش قادر أربطها بالمساحة');
    }
    S.space.cover_path = path;
    var u = await sign(path);
    if (u) { $('#coverImg').src = u; coverEmpty(false); applyCrop(); }
    else toast('الصورة اتحفظت، بس مش قادر أحمّلها دلوقتي');
    cacheSpace();
    if (S.tab === 'settings') renderSettings();
    if (u) toast('بقت صورتنا');
  }

  /* ---------- shared: a small stat strip at the top of a screen ---------- */
  function statStrip(sel, cells) {
    var box = $(sel); if (!box) return;
    box.innerHTML = '';
    cells.forEach(function (c) {
      var d = el('div', 'statCell');
      d.innerHTML = '<b>' + c.v + '</b><span>' + esc(c.t) + '</span>';
      if (c.on) d.classList.add('statCell--on');
      box.appendChild(d);
    });
    box.hidden = !cells.length;
  }

  /* ================= dates screen ================= */
  function renderDates() {
    var list = $('#datesList'); list.innerHTML = '';
    var ups = upcomingItems();
    var nearest = ups.length ? ups[0].days : null;
    var oldest = 0;
    S.dates.forEach(function (d) {
      var at = new Date(d.at_date + 'T00:00:00');
      if (!isNaN(at.getTime())) oldest = Math.max(oldest, Math.floor((midnight() - at) / 86400000));
    });
    statStrip('#datesStats', S.dates.length ? [
      { v: ar(S.dates.length), t: 'تاريخ' },
      { v: nearest === null ? '—' : ar(nearest), t: 'يوم لأقرب ذكرى', on: true },
      { v: ar(Math.max(0, oldest)), t: 'أطول حكاية' }
    ] : []);
    if (!S.dates.length) {
      var e = el('div', 'empty');
      e.appendChild(el('b', null, 'لسه مفيش تواريخ'));
      e.appendChild(el('span', null, 'التواريخ بتتضاف من الإعدادات، وهتفضل تعدّ لوحدها هنا.'));
      list.appendChild(e); return;
    }
    S.dates.forEach(function (d) {
      var v = dateValue(d);
      var row = el('div', 'row row--date' + (d.mode === 'until' ? ' row--until' : ''));
      var bd = el('div', 'dateBadge');
      bd.innerHTML = '<b>' + v.num + '</b><span>' + (d.mode === 'until' ? 'يوم فاضل' : 'يوم') + '</span>';
      var l = el('div', 'row__l');
      l.appendChild(el('b', null, d.title));
      l.appendChild(el('span', null, fmt(new Date(d.at_date + 'T00:00:00')) + (d.note ? ' · ' + d.note : '')));
      row.appendChild(bd); row.appendChild(l);
      row.addEventListener('click', function () { dateView(d); });
      list.appendChild(row);
    });
    var tail = el('div', 'scrTail');
    tail.innerHTML = '<i>' + ic('heart', 18) + '</i><b>كل تاريخ هنا بيكبر لوحده</b>' +
      '<span>العدّاد بيمشي كل ثانية لوحده. التعديل من الإعدادات.</span>';
    list.appendChild(tail);
  }

  function dateSheet(d) {
    var isNew = !d;
    var today = new Date().toISOString().slice(0, 10);
    var box = openSheet(
      '<p class="sheet__t">' + (isNew ? 'تاريخ جديد' : 'تعديل التاريخ') + '</p>' +
      '<div class="fld"><span>الاسم</span><input id="dTitle" maxlength="40" value="' + (d ? esc(d.title) : '') + '" placeholder="أول مرة اتكلمنا"></div>' +
      '<div class="fld"><span>التاريخ</span><input id="dDate" type="date" value="' + (d ? d.at_date : today) + '"></div>' +
      '<div class="fld"><span>النوع</span><select id="dMode">' +
        '<option value="since"' + (d && d.mode === 'since' ? ' selected' : '') + '>بقاله كام يوم</option>' +
        '<option value="until"' + (d && d.mode === 'until' ? ' selected' : '') + '>فاضل كام يوم</option>' +
      '</select></div>' +
      '<div class="fld"><span>كلام عنها (اختياري)</span><textarea id="dNote" maxlength="200">' + (d && d.note ? esc(d.note) : '') + '</textarea></div>' +
      '<button class="btn" id="dSave" type="button">احفظ</button>' +
      (isNew ? '' : '<button class="btn btn--danger" id="dDel" type="button">امسح التاريخ</button>') +
      '<button class="btn btn--ghost" id="dCancel" type="button">إلغاء</button>'
    );
    box.querySelector('#dCancel').addEventListener('click', closeSheet);
    box.querySelector('#dSave').addEventListener('click', async function () {
      var title = box.querySelector('#dTitle').value.trim();
      var at = box.querySelector('#dDate').value;
      var mode = box.querySelector('#dMode').value;
      var note = box.querySelector('#dNote').value.trim();
      if (!title) return toast('اكتب اسم التاريخ');
      if (!at) return toast('اختار التاريخ');
      var payload = { space_id: S.space.space_id, title: title, at_date: at, mode: mode, note: note || null };
      var r;
      if (isNew) { payload.created_by = S.me; r = await db.from('dates').insert(payload); }
      else { r = await db.from('dates').update(payload).eq('id', d.id); }
      if (r.error) return toast('مش قادر أحفظ');
      await loadDates(); closeSheet(); toast('اتحفظ');
      if (S.tab === 'dates') renderDates(); else renderDatesRow();
    });
    var del = box.querySelector('#dDel');
    if (del) del.addEventListener('click', function () { armDelete(del, function () { delDate(d); }); });
  }

  async function delDate(d) {
    var r = await db.from('dates').delete().eq('id', d.id).select();
    if (r.error || !r.data || !r.data.length) return toast('مش قادر أمسح');
    await loadDates(); closeSheet(); toast('اتمسح');
    if (S.tab === 'dates') renderDates(); else renderDatesRow();
  }

  function albumsLabel(n) {
    if (!n) return 'من غير ألبومات';
    if (n === 1) return 'ألبوم واحد';
    if (n === 2) return 'ألبومين';
    return ar(n) + ' ألبومات';
  }

  /* ================= media center ================= */
  function renderGallery() {
    var media = S.posts.filter(function (p) { return p.kind === 'photo' || p.kind === 'video'; });
    var nPhoto = media.filter(function (p) { return p.kind === 'photo'; }).length;
    var nVid = media.filter(function (p) { return p.kind === 'video'; }).length;
    var tab = S.mediaTab || 'all';

    /* segmented tabs: الكل / الصور / الفيديوهات */
    var tabs = $('#mediaTabs');
    if (tabs) {
      tabs.innerHTML = '';
      [
        { id: 'all', t: 'الكل', n: media.length },
        { id: 'photo', t: 'الصور', n: nPhoto },
        { id: 'video', t: 'الفيديوهات', n: nVid }
      ].forEach(function (x) {
        var b = el('button', 'mctab' + (tab === x.id ? ' on' : ''));
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', tab === x.id ? 'true' : 'false');
        b.innerHTML = '<b>' + (x.n ? ar(x.n) : '–') + '</b><span>' + esc(x.t) + '</span>';
        b.addEventListener('click', function () {
          if (S.mediaTab === x.id) return;
          haptic(6); S.mediaTab = x.id; renderGallery();
        });
        tabs.appendChild(b);
      });
    }

    var meta = $('#galleryMeta');
    if (meta) {
      var hint = tab === 'photo' ? 'الصور بس، من كل الألبومات'
        : tab === 'video' ? 'الفيديوهات بس، وبتشتغل من هنا'
        : 'الصور والفيديوهات في مكان واحد';
      meta.innerHTML = '<i>' + esc(hint) + '</i><i>' + esc(albumsLabel((S.albums || []).length)) + '</i>';
    }

    /* albums row (filter جوه التاب) */
    var row = $('#albumRow'); row.innerHTML = '';
    var inTab = media.filter(function (p) { return tab === 'all' || p.kind === tab; });
    function countOf(id) {
      return inTab.filter(function (p) { return id === 'all' || p.album_id === id; }).length;
    }
    var chips = [{ id: 'all', title: 'كل الألبومات' }].concat(S.albums || []);
    chips.forEach(function (a) {
      var n = countOf(a.id);
      var c = el('button', 'chipbtn' + (S.album === a.id ? ' on' : ''));
      c.type = 'button';
      c.innerHTML = ic(a.id === 'all' ? 'image' : 'star', 15) + '<span>' + esc(a.title) + '</span>' +
        (n ? '<em class="chipbtn__n">' + ar(n) + '</em>' : '');
      c.addEventListener('click', function () { haptic(6); S.album = a.id; renderGallery(); });
      row.appendChild(c);
    });
    var add = el('button', 'chipbtn chipbtn--ghost');
    add.type = 'button';
    add.innerHTML = ic('plus', 15) + '<span>ألبوم جديد</span>';
    add.addEventListener('click', function () { haptic(6); newAlbum(); });
    row.appendChild(add);

    /* grid */
    var grid = $('#galleryGrid'); grid.innerHTML = '';
    var items = inTab.filter(function (p) { return S.album === 'all' || p.album_id === S.album; });
    if (!items.length) {
      var copy = tab === 'photo'
        ? { b: 'مفيش صور هنا لسه', s: 'ارفع أول صورة وهتلاقيها في التاب ده على طول.' }
        : tab === 'video'
          ? { b: 'مفيش فيديوهات لسه', s: 'أول فيديو بينّا هيظهر هنا، وبيشتغل من غير ما تخرج.' }
          : { b: 'لسه مفيش حاجة هنا', s: 'ارفع أول صورة أو فيديو بينّا، وهتظهر في المكان اللي انت اختارته.' };
      if (S.album !== 'all') copy = { b: 'الألبوم ده فاضي', s: 'مفيش حاجة في الألبوم ده لسه، ضيف أول حاجة فيه.' };
      var e = el('div', 'empty');
      e.innerHTML = '<i class="empty__ic">' + ic(tab === 'video' ? 'play' : 'image', 36) + '</i>' +
        '<b>' + esc(copy.b) + '</b>' +
        '<span>' + esc(copy.s) + '</span>';
      var up = el('button', 'chipbtn chipbtn--accent');
      up.type = 'button';
      up.innerHTML = ic('camera', 15) + '<span>ارفع حاجة</span>';
      up.addEventListener('click', function () { haptic(6); uploadSheet(); });
      e.appendChild(up);
      grid.appendChild(e); return;
    }
    items.forEach(function (p, i) {
      var t = mediaTile(p);
      if (items.length % 2 === 1 && i === items.length - 1 && items.length > 1) t.classList.add('gitem--solo');
      grid.appendChild(t);
    });
    if (items.length < 6) {
      var more = el('button', 'mediaAdd');
      more.type = 'button';
      more.innerHTML = ic('camera', 22) + '<span>ارفع صورة أو فيديو</span>';
      more.addEventListener('click', function () { haptic(6); uploadSheet(); });
      grid.appendChild(more);
    }
  }

  function mediaTileFallback(box, media, text) {
    if (media) { media.removeAttribute('src'); media.hidden = true; }
    var fallback = el('div', 'gitem__fallback', text);
    fallback.setAttribute('role', 'status');
    fallback.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;padding:12px;text-align:center;color:var(--dim);font-size:12px;background:rgba(12,7,20,.92)';
    box.appendChild(fallback);
  }
  function mediaTile(p) {
    var isVid = p.kind === 'video';
    var box = el('div', 'gitem' + (isVid ? ' gitem--wide gitem--vid' : ''));

    if (isVid) {
      /* video card: header strip + player (no overlays on the controls) */
      var head = el('div', 'gvid__head');
      head.innerHTML = '<span class="gvid__cap">' + esc(p.caption || 'فيديو') + '</span>';
      box.appendChild(head);

      var v = el('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata';
      v.addEventListener('error', function () { mediaTileFallback(box, v, 'الفيديو مش متاح دلوقتي'); }, { once: true });
      sign(p.media_path).then(function (u) { if (u) v.src = u; else mediaTileFallback(box, v, 'الفيديو مش متاح دلوقتي'); });
      box.appendChild(v);
      return box;
    }

    var img = el('img'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    img.addEventListener('error', function () { mediaTileFallback(box, img, 'الصورة مش متاحة دلوقتي'); }, { once: true });
    sign(p.media_path).then(function (u) { if (u) img.src = u; else mediaTileFallback(box, img, 'الصورة مش متاحة دلوقتي'); });
    img.addEventListener('click', function () {
      if (!img.src) return;
      haptic(6);
      photoSheet(p, false);
    });
    box.appendChild(img);
    if (p.caption) box.appendChild(el('div', 'gitem__cap', p.caption));

    return box;
  }

  function armTile(box, btn, fn) {
    if (box.getAttribute('data-armed') === '1') { fn(); return; }
    box.setAttribute('data-armed', '1'); box.classList.add('is-armed');
    var ask = el('span', 'gitem__ask', 'متأكد؟'); box.appendChild(ask);
    setTimeout(function () { box.removeAttribute('data-armed'); box.classList.remove('is-armed'); if (ask.parentNode) ask.remove(); }, 4000);
  }

  async function delPost(p) {
    var r = await db.from('posts').delete().eq('id', p.id).select();
    if (r.error || !r.data || !r.data.length) return toast('مش قادر أمسح');
    if (p.media_path) await db.storage.from('media').remove([p.media_path]);
    await loadPosts(); toast('اتمسح');
    if (S.tab === 'gallery') renderGallery(); else if (S.tab === 'voice') renderVoice();
  }

  function captionSheet(p) {
    var box = openSheet(
      '<p class="sheet__t">كلام على الحاجة دي</p>' +
      '<div class="fld"><span>الوصف</span><textarea id="capIn" maxlength="140">' + esc(p.caption || '') + '</textarea></div>' +
      '<button class="btn" id="capSave" type="button">احفظ</button>' +
      '<button class="btn btn--ghost" id="capCancel" type="button">إلغاء</button>'
    );
    box.querySelector('#capCancel').addEventListener('click', closeSheet);
    box.querySelector('#capSave').addEventListener('click', async function () {
      var v = box.querySelector('#capIn').value.trim();
      var r = await db.from('posts').update({ caption: v || null }).eq('id', p.id);
      if (r.error) return toast('مش قادر أحفظ');
      await loadPosts(); closeSheet(); toast('اتحفظ'); renderGallery();
    });
  }

  function newAlbum() {
    var box = openSheet(
      '<p class="sheet__t">ألبوم جديد</p>' +
      '<div class="fld"><span>اسم الألبوم</span><input id="alTitle" maxlength="30" placeholder="رحلتنا"></div>' +
      '<button class="btn" id="alSave" type="button">اعمله</button>' +
      '<button class="btn btn--ghost" id="alCancel" type="button">إلغاء</button>'
    );
    box.querySelector('#alCancel').addEventListener('click', closeSheet);
    box.querySelector('#alSave').addEventListener('click', async function () {
      var t = box.querySelector('#alTitle').value.trim();
      if (!t) return toast('اكتب اسم الألبوم');
      var r = await db.from('albums').insert({ space_id: S.space.space_id, title: t, created_by: S.me });
      if (r.error) return toast('مش قادر أعمله');
      await loadAlbums(); closeSheet(); renderGallery();
    });
  }

  function uploadSheet() {
    var box = openSheet(
      '<p class="sheet__t">ضيف حاجة</p>' +
      '<p class="sheet__s">الصورة بتتحول لحجم مناسب لوحدها، والفيديو لحد ٤٥ ميجا.</p>' +
      '<button class="btn" id="upPhoto" type="button">صوّر بالكاميرا</button>' +
      '<button class="btn btn--ghost" id="upLib" type="button">من المعرض</button>' +
      '<button class="btn btn--ghost" id="upVideo" type="button">فيديو</button>' +
      '<button class="btn btn--ghost" id="upCancel" type="button">إلغاء</button>'
    );
    box.querySelector('#upCancel').addEventListener('click', closeSheet);
    box.querySelector('#upPhoto').addEventListener('click', function () { S.uploadAlbum = S.album === 'all' ? null : S.album; S.coverPending = false; closeSheet(); openCam(); });
    box.querySelector('#upLib').addEventListener('click', function () { S.uploadAlbum = S.album === 'all' ? null : S.album; S.coverPending = false; closeSheet(); $('#filePhoto').click(); });
    box.querySelector('#upVideo').addEventListener('click', function () { S.uploadAlbum = S.album === 'all' ? null : S.album; closeSheet(); $('#fileVideo').click(); });
  }

  async function onPhoto(e) {
    var f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f || !S.space) return;
    try {
      var out = await shrink(f, 1600, .85);
      if (S.coverPending) { await setCover(out.blob, out.type); S.coverPending = false; return; }
      await post('photo', out.blob, out.type, null, null);
      toast('وصلت');
    } catch (err) { toast('مش قادر أرفع الصورة'); }
  }

  async function onVideo(e) {
    var f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f || !S.space) return;
    if (f.size > 45 * 1024 * 1024) return toast('الفيديو أكبر من ٤٥ ميجا');
    try { await post('video', f, f.type || 'video/mp4', null, null); toast('وصل'); }
    catch (err) { toast('مش قادر أرفع الفيديو'); }
  }

  async function onAvatar(e) {
    var f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f || !S.space) return;
    try {
      var out = await shrink(f, 480, .85);
      var path = S.space.space_id + '/avatar-' + S.me + '-' + Date.now() + '.' + ext(out.type);
      var up = await db.storage.from('media').upload(path, out.blob, { contentType: out.type });
      if (up.error) return toast('مش قادر أرفع الصورة');
      var r = await db.from('members').update({ avatar_path: path }).eq('space_id', S.space.space_id).eq('user_id', S.me);
      if (r.error) return toast('مش قادر أحفظها');
      S.urls = {};
      await loadMembers(); renderTop();
      var _av2 = $('#meAvatar'); if (_av2) _av2.hidden = false;
      var _ae2 = $('#meAvatarEmpty'); if (_ae2) _ae2.hidden = true;
      toast('بقت صورتك');
    } catch (err) { toast('مش قادر أرفع الصورة'); }
  }

  async function post(kind, blob, type, dur, wave) {
    var id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    var path = S.space.space_id + '/' + id + '.' + ext(type);
    var up = await db.storage.from('media').upload(path, blob, { contentType: type });
    if (up.error) throw up.error;
    var payload = {
      space_id: S.space.space_id, author_id: S.me, kind: kind, media_path: path,
      media_type: type, duration_ms: dur || null, wave: wave || null
    };
    if (S.uploadAlbum) payload.album_id = S.uploadAlbum;
    var r = await db.from('posts').insert(payload).select().single();
    if (r.error) throw r.error;
    S.uploadAlbum = null;
    await loadPosts();
    if (S.tab === 'gallery') renderGallery(); else if (S.tab === 'voice') renderVoice();
    return r.data;
  }


  /* ================= MUSIC: one player for both of them ================= */
  var audioEl = null, applyingRemote = false;

  async function loadTracks() {
    if (!S.space) { S.tracks = []; return; }
    var r = await db.from('tracks').select('*').eq('space_id', S.space.space_id).order('created_at', { ascending: true });
    S.tracks = r.data || [];
  }
  async function loadPlayer() {
    if (!S.space) { S.player = null; return; }
    var r = await db.from('player_state').select('*').eq('space_id', S.space.space_id);
    S.player = (r.data && r.data[0]) || null;
  }
  function curTrack() {
    var st = S.player || {};
    return (S.tracks || []).filter(function (t) { return t.id === st.track_id; })[0] || null;
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    return ar(Math.floor(sec / 60)) + ':' + ar(('0' + (sec % 60)).slice(-2));
  }
  function ensureAudio() {
    if (audioEl) return audioEl;
    audioEl = document.getElementById('player');
    if (!audioEl) return null;
    audioEl.addEventListener('timeupdate', paintNow);
    audioEl.addEventListener('ended', function () {
      audioEl.currentTime = 0; paintNow();
      setPlayer({ playing: false, position_ms: 0 });
    });
    return audioEl;
  }

  function placeNowBar() {
    var bar = document.getElementById('nowBar');
    var dock = document.getElementById('dock');
    if (!bar) return;
    var vh = window.innerHeight;
    if (dock) {
      var r = dock.getBoundingClientRect();
      if (!bar.hidden) {
        var gap = 10;
        bar.style.bottom = Math.round(vh - r.top + gap) + 'px';
        bar.style.zIndex = '52';
        var top = vh - (vh - r.top + gap) - bar.offsetHeight;
        document.documentElement.style.setProperty('--scrim-h', Math.max(96, Math.round(vh - top) + 6) + 'px');
      } else {
        document.documentElement.style.setProperty('--scrim-h', Math.max(96, Math.round(vh - r.top) + 12) + 'px');
      }
    }
  }

  function paintNow() {
    var bar = document.getElementById('nowBar');
    if (!bar) return;
    var t = curTrack();
    var st = S.player || {};
    if (!t) { bar.hidden = true; return; }
    bar.hidden = false;
    var title = document.getElementById('nowTitle');
    var sub = document.getElementById('nowSub');
    var prog = document.getElementById('nowProg');
    var pp = document.getElementById('nowPP');
    if (title) title.textContent = t.title || 'أغنية';
    var playing = !!(audioEl && !audioEl.paused && audioEl.dataset.tid === t.id);
    if (pp) pp.innerHTML = ic(playing ? 'pause' : 'play', 18);
    var dur = (audioEl && isFinite(audioEl.duration) && audioEl.dataset.tid === t.id) ? audioEl.duration : 0;
    var pos = (audioEl && audioEl.dataset.tid === t.id) ? audioEl.currentTime : 0;
    if (sub) sub.textContent = dur ? fmtClock(pos) + ' / ' + fmtClock(dur) : (st.playing ? 'شغالة' : 'واقفة');
    if (prog) prog.style.width = dur ? Math.min(100, (pos / dur) * 100) + '%' : '0%';
    placeNowBar();
  }

  async function setPlayer(patch) {
    if (!S.space) return;
    var now = new Date().toISOString();
    var prev = S.player || {};
    var row = {
      space_id: S.space.space_id,
      track_id: patch.track_id !== undefined ? patch.track_id : (prev.track_id || null),
      playing: patch.playing !== undefined ? patch.playing : !!prev.playing,
      position_ms: patch.position_ms !== undefined ? patch.position_ms : (prev.position_ms || 0),
      started_at: now,
      changed_by: S.me,
      updated_at: now
    };
    S.player = row;
    var r = await db.from('player_state').upsert(row, { onConflict: 'space_id' });
    if (r.error) toast('مش قادر أزامن التشغيل');
  }

  async function playTrack(t, silentSync) {
    if (!t) return;
    var a = ensureAudio(); if (!a) return;
    var u = await sign(t.media_path);
    if (!u) { toast('مش قادر أشغّل الأغنية'); return; }
    if (a.dataset.tid !== t.id) {
      a.src = u; a.dataset.tid = t.id;
      if (t.duration_ms) a.dataset.dur = String(t.duration_ms);
    }
    try { await a.play(); } catch (e) { toast('دوس تاني على التشغيل'); }
    paintNow();
    if (!silentSync) await setPlayer({ track_id: t.id, playing: true, position_ms: Math.round((a.currentTime || 0) * 1000) });
  }

  async function applyRemotePlayer() {
    var st = S.player;
    if (!st || !st.track_id) { paintNow(); return; }
    if (st.changed_by === S.me) { paintNow(); return; }
    var t = curTrack();
    if (!t) { await loadTracks(); t = curTrack(); }
    if (!t) { paintNow(); return; }
    var a = ensureAudio(); if (!a) return;
    applyingRemote = true;
    var u = await sign(t.media_path);
    if (!u) { applyingRemote = false; return; }
    if (a.dataset.tid !== t.id) { a.src = u; a.dataset.tid = t.id; }
    var pos = (st.position_ms || 0) / 1000;
    if (st.playing && st.started_at) pos += Math.max(0, (Date.now() - new Date(st.started_at).getTime()) / 1000);
    try { a.currentTime = Math.max(0, pos); } catch (e) {}
    if (st.playing) { try { await a.play(); } catch (e) {} } else { a.pause(); }
    applyingRemote = false;
    paintNow();
    if (S.tab === 'music') renderMusic();
  }

  function renderMusic() {
    var list = document.getElementById('musList');
    var head = document.getElementById('musHead');
    if (!list) return;
    list.innerHTML = '';
    if (head) {
      head.innerHTML = '<button class="chipbtn chipbtn--accent" id="musAdd" type="button">' +
        ic('plus', 15) + '<span>ضيف أغنية</span></button>' +
        '<span class="musHead__n">' + ar((S.tracks || []).length) + ' أغنية</span>';
      var add = head.querySelector('#musAdd');
      if (add) add.addEventListener('click', function () { haptic(6); var fi = document.getElementById('fileAudio'); if (fi) fi.click(); });
    }
    var tracks = S.tracks || [];
    if (!tracks.length) {
      var e = el('div', 'empty');
      e.innerHTML = '<i class="empty__ic">' + ic('sound', 34) + '</i><b>لسه مفيش أغاني</b>' +
        '<span>ارفع أول أغنية، وهتشتغل عندك وعندها على طول.</span>';
      list.appendChild(e);
      return;
    }
    var st = S.player || {};
    tracks.forEach(function (t) {
      var playing = audioEl && !audioEl.paused && audioEl.dataset.tid === t.id;
      var row = el('button', 'musRow' + (st.track_id === t.id ? ' on' : ''));
      row.type = 'button';
      row.innerHTML = '<span class="musRow__ic">' + ic(playing ? 'pause' : 'play', 18) + '</span>' +
        '<span class="musRow__tx"><b>' + esc(t.title || 'أغنية') + '</b><i>' +
        (st.track_id === t.id && st.playing ? 'شغالة دلوقتي' : (t.artist ? esc(t.artist) : 'أغنية')) + '</i></span>' +
        '<span class="musRow__more" data-more="1">···</span>';
      row.addEventListener('click', function (ev) {
        haptic(6);
        if (ev.target && ev.target.getAttribute('data-more')) { musicSheet(t); return; }
        if (playing) {
          audioEl.pause();
          setPlayer({ track_id: t.id, playing: false, position_ms: Math.round((audioEl.currentTime || 0) * 1000) });
          paintNow(); renderMusic();
        } else {
          playTrack(t).then(function () { renderMusic(); });
        }
      });
      list.appendChild(row);
    });
  }

  function musicSheet(t) {
    var box = openSheet('<h3 class="sh">' + esc(t.title || 'أغنية') + '</h3>' +
      '<button class="btn" id="musPlay" type="button">شغّلها</button>' +
      '<button class="btn btn--ghost" id="musRename" type="button">غيّر الاسم</button>' +
      '<button class="btn btn--ghost phDel" id="musDel" type="button">امسح الأغنية</button>');
    box.querySelector('#musPlay').addEventListener('click', function () { closeSheet(); playTrack(t).then(renderMusic); });
    box.querySelector('#musRename').addEventListener('click', function () {
      closeSheet();
      var b2 = openSheet('<h3 class="sh">اسم الأغنية</h3><div class="fld"><input id="musName" maxlength="60" value="' + esc(t.title || '') + '"></div>' +
        '<button class="btn" id="musSave" type="button">احفظ</button>');
      b2.querySelector('#musSave').addEventListener('click', async function () {
        var v = (b2.querySelector('#musName').value || '').trim();
        if (!v) return;
        var r = await db.from('tracks').update({ title: v }).eq('id', t.id);
        if (r.error) return toast('مش قادر أحفظ');
        closeSheet(); await loadTracks(); renderMusic(); toast('اتحفظ');
      });
    });
    var del = box.querySelector('#musDel');
    del.addEventListener('click', function () {
      armDelete(del, async function () {
        closeSheet();
        var r = await db.from('tracks').delete().eq('id', t.id).select();
        if (r.error || !r.data || !r.data.length) return toast('مش قادر أمسح');
        if (t.media_path) await db.storage.from('media').remove([t.media_path]);
        if ((S.player || {}).track_id === t.id) { if (audioEl) { audioEl.pause(); audioEl.dataset.tid = ''; } setPlayer({ track_id: null, playing: false, position_ms: 0 }); }
        await loadTracks(); renderMusic(); paintNow(); toast('اتمسحت');
      });
    });
  }

  async function onAudio(e) {
    var f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f || !S.space) return;
    if (f.size > 25 * 1024 * 1024) return toast('الأغنية أكبر من ٢٥ ميجا');
    toast('بيرفع...');
    var id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    var type = f.type || 'audio/mpeg';
    var path = S.space.space_id + '/music/' + id + '.' + ext(type);
    var up = await db.storage.from('media').upload(path, f, { contentType: type });
    if (up.error) return toast('مش قادر أرفع الأغنية');
    var title = (f.name || 'أغنية').replace(/\.[^.]+$/, '');
    var r = await db.from('tracks').insert({
      space_id: S.space.space_id, title: title, media_path: path, media_type: type,
      byte_size: f.size, added_by: S.me
    });
    if (r.error) return toast('مش قادر أحفظ الأغنية');
    await loadTracks(); renderMusic(); toast('وصلت');
  }

  function bindMusic() {
    var fi = document.getElementById('fileAudio');
    if (fi && !fi.dataset.b) { fi.dataset.b = '1'; fi.addEventListener('change', onAudio); }
    var pp = document.getElementById('nowPP');
    if (pp && !pp.dataset.b) {
      pp.dataset.b = '1';
      pp.addEventListener('click', function () {
        haptic(6);
        var t = curTrack(); if (!t) return;
        ensureAudio();
        if (!audioEl.paused) {
          audioEl.pause();
          setPlayer({ track_id: t.id, playing: false, position_ms: Math.round((audioEl.currentTime || 0) * 1000) });
        } else {
          playTrack(t);
        }
        paintNow(); if (S.tab === 'music') renderMusic();
      });
    }
    var op = document.getElementById('nowOpen');
    if (op && !op.dataset.b) { op.dataset.b = '1'; op.addEventListener('click', function () { haptic(5); go('music'); }); }
    paintNow();
  }

  /* ================= voice ================= */
  function renderVoice() {
    var list = $('#voiceList'); list.innerHTML = '';
    var items = S.posts.filter(function (p) { return p.kind === 'voice'; });
    var total = items.reduce(function (a, p) { return a + (p.duration_ms || 0); }, 0);
    statStrip('#voiceStats', [
      { v: ar(items.length), t: 'رسالة', on: true },
      { v: items.length ? clock(total) : '—', t: 'إجمالي الصوت' },
      { v: items.length ? when(items[0].created_at) : '—', t: 'آخر واحدة' }
    ]);
    if (!items.length) {
      var e = el('div', 'empty');
      e.innerHTML = '<i class="empty__ic">' + ic('mic', 36) + '</i>' +
        '<b>لسه مفيش صوت بينّا</b>' +
        '<span>سجّل حاجة بصوتك، وهتفضل محفوظة هنا زي ما هي.</span>';
      var rc = el('button', 'chipbtn chipbtn--accent');
      rc.type = 'button';
      rc.innerHTML = ic('mic', 15) + '<span>ابدأ تسجيل</span>';
      rc.addEventListener('click', function () { haptic(6); toggleRec(); });
      e.appendChild(rc);
      list.appendChild(e);
      var ideas = el('div', 'ideas');
      ideas.appendChild(el('b', 'ideas__t', 'أفكار تسجّلها'));
      [['صباح الخير', 'mic'], ['وحشتني', 'heart'], ['ضحكتي دلوقتي', 'spark']].forEach(function (it) {
        var c = el('button', 'ideaChip');
        c.type = 'button';
        c.innerHTML = ic(it[1], 15) + '<span>' + esc(it[0]) + '</span>';
        c.addEventListener('click', function () { haptic(6); toggleRec(); });
        ideas.appendChild(c);
      });
      list.appendChild(ideas);
      return;
    }
    items.forEach(function (p) { list.appendChild(voiceRow(p)); });
  }

  function voiceRow(p) {
    var box = el('div', 'voice');
    var play = el('button', 'voice__play'); play.type = 'button';
    play.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    var mid = el('div', 'voice__mid');
    var wave = el('div', 'wave');
    var bars = parseWave(p.wave);
    bars.forEach(function (h) { var i = el('i'); i.style.height = Math.max(4, Math.round(h * 26)) + 'px'; wave.appendChild(i); });
    var t = el('div', 'voice__t', (p.duration_ms ? clock(p.duration_ms) + ' · ' : '') + when(p.created_at));
    mid.appendChild(wave); mid.appendChild(t);
    var del = el('button', 'voice__del'); del.type = 'button';
    del.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Z"/></svg>';
    del.addEventListener('click', function () {
      if (box.getAttribute('data-armed') === '1') { delPost(p); return; }
      box.setAttribute('data-armed', '1'); box.classList.add('is-armed');
      setTimeout(function () { box.removeAttribute('data-armed'); box.classList.remove('is-armed'); }, 4000);
    });
    box.appendChild(play); box.appendChild(mid); box.appendChild(del);

    var au = null;
    play.addEventListener('click', async function () {
      var src = await sign(p.media_path);
      if (!src) return toast('الصوت لسه بيوصل');
      if (!au) {
        au = new Audio(src);
        au.addEventListener('timeupdate', function () {
          var pr = au.duration ? au.currentTime / au.duration : 0;
          $$('i', wave).forEach(function (b, idx) { b.classList.toggle('on', idx / bars.length <= pr); });
        });
        au.addEventListener('ended', function () { $$('i', wave).forEach(function (b) { b.classList.remove('on'); }); });
      }
      if (au.paused) { au.play(); blip(520, .08); } else au.pause();
    });
    return box;
  }

  function parseWave(w) {
    var arr = [];
    try { arr = JSON.parse(w || '[]'); } catch (e) { arr = []; }
    if (!arr.length) { for (var i = 0; i < 28; i++) arr.push(0.25 + Math.random() * 0.6); }
    return arr.slice(0, 40);
  }

  async function toggleRec() { if (S.rec) stopRec(); else startRec(); }

  async function startRec() {
    if (!S.space) return;
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      var mr = new MediaRecorder(stream);
      var chunks = [], peaks = [];
      var actx = new (window.AudioContext || window.webkitAudioContext)();
      var srcNode = actx.createMediaStreamSource(stream);
      var an = actx.createAnalyser(); an.fftSize = 512;
      srcNode.connect(an);
      var buf = new Uint8Array(an.frequencyBinCount);
      var meter = setInterval(function () {
        an.getByteFrequencyData(buf);
        var sum = 0; for (var i = 0; i < buf.length; i++) sum += buf[i];
        peaks.push(Math.min(1, (sum / buf.length) / 90));
      }, 90);
      mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
      mr.onstop = async function () {
        clearInterval(meter);
        stream.getTracks().forEach(function (t) { t.stop(); });
        try { actx.close(); } catch (e) {}
        var blob = new Blob(chunks, { type: chunks[0] ? chunks[0].type : 'audio/webm' });
        var dur = Date.now() - S.rec.t0;
        S.rec = null;
        $('#recbar').hidden = true;
        var rb2 = $('#btnRec');
        if (rb2) { rb2.classList.remove('is-rec'); rb2.textContent = 'سجّل'; }
        if (dur < 700) return toast('التسجيل قصير');
        var bars = compress(peaks, 28);
        try { await post('voice', blob, blob.type, dur, JSON.stringify(bars)); toast('وصل'); }
        catch (e) { toast('مش قادر أبعت التسجيل'); }
      };
      mr.start();
      S.rec = { mr: mr, t0: Date.now() };
      $('#recbar').hidden = false;
      var rb = $('#btnRec');
      if (rb) { rb.classList.add('is-rec'); rb.textContent = 'خلاص'; }
      S.rec.timer = setInterval(function () {
        var s = Math.floor((Date.now() - S.rec.t0) / 1000);
        $('#recTime').textContent = ar(Math.floor(s / 60)) + ':' + ar(pad(s % 60));
      }, 250);
      haptic(12);
    } catch (e) { toast('محتاج إذن الميكروفون'); }
  }

  function stopRec() {
    if (!S.rec) return;
    clearInterval(S.rec.timer);
    if (S.rec.mr.state !== 'inactive') S.rec.mr.stop();
  }

  function compress(arr, n) {
    if (!arr.length) return [];
    var out = [], step = arr.length / n;
    for (var i = 0; i < n; i++) {
      var a = Math.floor(i * step), b = Math.min(arr.length, Math.floor((i + 1) * step));
      var mx = 0; for (var j = a; j < b; j++) mx = Math.max(mx, arr[j] || 0);
      out.push(Math.round(mx * 100) / 100);
    }
    return out;
  }

  function dateView(d) {
    var v = dateValue(d);
    var box = openSheet(
      '<h3 class="sh">' + esc(d.title) + '</h3>' +
      '<p class="shSub">' + esc(fmt(new Date(d.at_date + 'T00:00:00'))) + (d.note ? ' · ' + esc(d.note) : '') + '</p>' +
      '<div class="dvBig"><b>' + esc(v.num) + '</b><span>' + (d.mode === 'until' ? 'يوم فاضل' : 'يوم عدّوا') + '</span></div>' +
      '<p class="shSub">التعديل بيتم من الإعدادات.</p>' +
      '<button class="btn btn--ghost" id="dvClose" type="button">تمام</button>'
    );
    box.querySelector('#dvClose').addEventListener('click', closeSheet);
  }

  function manageDates() {
    var box = openSheet('<h3 class="sh">الذكريات</h3><p class="shSub">كل تعديل التواريخ من هنا.</p><div class="sheetOpts" id="mdOpts"></div>');
    var g = box.querySelector('#mdOpts');
    var add = el('button', 'sheetOpt'); add.type = 'button';
    add.innerHTML = '<b>ضيف تاريخ جديد</b><i>الاسم والتاريخ</i>';
    add.addEventListener('click', function () { closeSheet(); dateSheet(); });
    g.appendChild(add);
    (S.dates || []).forEach(function (d) {
      var v = dateValue(d);
      var b = el('button', 'sheetOpt'); b.type = 'button';
      b.innerHTML = '<b>' + esc(d.title) + '</b><i>' + esc(v.num) + ' · ' + esc(fmt(new Date(d.at_date + 'T00:00:00'))) + '</i>';
      b.addEventListener('click', function () { closeSheet(); dateSheet(d); });
      g.appendChild(b);
    });
  }

  function manageMedia() {
    var media = (S.posts || []).filter(function (p) { return p.kind === 'photo' || p.kind === 'video'; });
    var box = openSheet('<h3 class="sh">الصور والفيديوهات</h3><p class="shSub">الكلام على الصور والمسح من هنا.</p><div class="sheetOpts" id="mmOpts"></div>');
    var g = box.querySelector('#mmOpts');
    if (!media.length) {
      var e2 = el('div', 'shSub', 'لسه مفيش صور ولا فيديوهات.');
      g.appendChild(e2); return;
    }
    media.forEach(function (p) {
      var row = el('div', 'sheetOpt');
      var l = el('div', 'moL');
      l.innerHTML = '<b>' + (p.kind === 'video' ? 'فيديو' : 'صورة') + '</b><i>' + esc(p.caption || 'من غير كلام') + '</i>';
      var cap = el('button', 'mini', p.caption ? 'عدّل' : 'كلام'); cap.type = 'button';
      cap.addEventListener('click', function () { closeSheet(); captionSheet(p); });
      var del = el('button', 'mini mini--danger', 'امسح'); del.type = 'button';
      del.addEventListener('click', function () { armDelete(del, function () { closeSheet(); delPost(p); }); });
      var stb = el('button', 'mmStar' + (isStarred(p.id) ? ' on' : ''), '★'); stb.type = 'button';
      stb.setAttribute('aria-label', 'صور مهمة');
      stb.addEventListener('click', function () {
        var on = toggleStar(p.id);
        stb.className = 'mmStar' + (on ? ' on' : '');
        toast(on ? 'بقت من الصور المهمة' : 'شيلناها من المهمة');
      });
      row.appendChild(l); row.appendChild(stb); row.appendChild(cap); row.appendChild(del);
      g.appendChild(row);
    });
  }

  function manageMessages() {
    var msgs = (S.posts || []).filter(function (p) { return p.kind === 'text'; })
      .slice().sort(function (a, b) { return new Date(b.created_at) - new Date(a.created_at); });
    var box = openSheet('<h3 class="sh">الرسائل</h3><p class="shSub">مسح رسالة من هنا.</p><div class="sheetOpts" id="mmgOpts"></div>');
    var g = box.querySelector('#mmgOpts');
    if (!msgs.length) { g.appendChild(el('div', 'shSub', 'لسه مفيش رسائل.')); return; }
    msgs.forEach(function (m) {
      var row = el('div', 'sheetOpt');
      var l = el('div', 'moL');
      l.innerHTML = '<b>' + esc((m.body || '').slice(0, 26)) + '</b><i>' + (m.author_id === S.me ? 'منك' : 'منها') + '</i>';
      var del = el('button', 'mini mini--danger', 'امسح'); del.type = 'button';
      del.addEventListener('click', function () { armDelete(del, function () { closeSheet(); delPost(m); }); });
      row.appendChild(l); row.appendChild(del);
      g.appendChild(row);
    });
  }


  /* ================= the orbit — glowing core canvas ================= */
  var Orb = (function () {
    function css(name, fallback) {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    }
    function rgbOf(h) {
      h = String(h).replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

    function make(canvas, opt) {
      opt = opt || {};
      var g = canvas.getContext('2d');
      var state = { raf: null, running: false, w: 0, h: 0, t: 0, parts: [], bursts: [], bodies: [], comets: [], shapes: [], last: 0 };
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var palette = { core: [216, 180, 254], a: [168, 85, 247], b: [244, 114, 182], c: [56, 189, 248], d: [253, 230, 138], e: [74, 222, 128] };

      function refreshPalette() {
        palette.core = rgbOf(css('--lav', '#d8b4fe'));
        palette.a = rgbOf(css('--accent', '#a855f7'));
        palette.b = rgbOf(css('--rose', '#f472b6'));
      }
      function mode() { try { return motionCfg().mode; } catch (e) { return 'full'; } }
      function intensity() { try { return motionCfg().scale / 100; } catch (e) { return 1; } }
      function mood() { try { return document.body.getAttribute('data-mood') || 'dusk'; } catch (e) { return 'dusk'; } }

      function resize() {
        var r = canvas.getBoundingClientRect();
        state.w = Math.max(1, Math.round(r.width));
        state.h = Math.max(1, Math.round(r.height));
        canvas.width = Math.round(state.w * dpr);
        canvas.height = Math.round(state.h * dpr);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        build();
      }

      function build() {
        var w = state.w, h = state.h;
        var cap = opt.soft ? 3 : (mode() === 'calm' ? 4 : 6);
        state.bodies = [];
        for (var i = 0; i < cap; i++) {
          state.bodies.push({
            a: (w * (0.19 + 0.055 * i)),
            b: (h * (0.1 + 0.035 * i)),
            ph: (i * 1.27),
            sp: (0.5 - i * 0.055) * (mode() === 'calm' ? 0.55 : 1),
            r: (i === 0 ? 7.5 : 5.4 - i * 0.4),
            col: [palette.a, palette.b, palette.c, palette.d, palette.e, palette.a][i % 6],
            tilt: -0.34 + i * 0.09,
            trail: []
          });
        }
        state.shapes = [];
        var sc = opt.soft ? 0 : (mode() === 'calm' ? 2 : 3);
        for (var k = 0; k < sc; k++) {
          state.shapes.push({ a: w * (0.3 + 0.05 * k), b: h * (0.14 + 0.04 * k), ph: 2 + k * 2.1, sp: 0.28 - k * 0.05, kind: k % 3, r: 5 + k, col: [palette.c, palette.d, palette.e][k % 3] });
        }
      }

      function center() { return { x: state.w / 2, y: state.h * (opt.cy || 0.52) }; }

      function buildStars() {
        state.stars = [];
        var n = Math.round((state.w * state.h) / 5200);
        n = Math.min(120, Math.max(40, n));
        for (var i = 0; i < n; i++) {
          state.stars.push({ x: Math.random() * state.w, y: Math.random() * state.h,
            r: 0.4 + Math.random() * 1.3, a: 0.15 + Math.random() * 0.6, ph: Math.random() * 6.28 });
        }
      }
      function drawStars(t) {
        if (!state.stars) buildStars();
        for (var i = 0; i < state.stars.length; i++) {
          var st = state.stars[i];
          var tw = 0.55 + 0.45 * Math.sin(t * 1.6 + st.ph);
          g.fillStyle = 'rgba(255,255,255,' + (st.a * tw) + ')';
          g.beginPath(); g.arc(st.x, st.y, st.r, 0, 7); g.fill();
        }
      }
      function drawRays(c, R, t) {
        g.save();
        g.translate(c.x, c.y);
        g.rotate(t * 0.12);
        var rays = opt.soft ? 6 : 10;
        for (var i = 0; i < rays; i++) {
          var a0 = (i / rays) * Math.PI * 2;
          var len = R * (2.1 + 0.5 * Math.sin(t * 0.9 + i));
          var grd = g.createLinearGradient(0, 0, Math.cos(a0) * len, Math.sin(a0) * len);
          grd.addColorStop(0, rgba(palette.core, .16));
          grd.addColorStop(1, rgba(palette.a, 0));
          g.strokeStyle = grd; g.lineWidth = 2.2;
          g.beginPath(); g.moveTo(Math.cos(a0) * R * .9, Math.sin(a0) * R * .9);
          g.lineTo(Math.cos(a0) * len, Math.sin(a0) * len); g.stroke();
        }
        g.restore();
      }

      function burst(x, y, n) {
        var m = mode();
        if (m === 'off') { state.bursts.push({ x: x, y: y, r: 0, life: 1, col: palette.core }); return; }
        var c = center();
        var count = Math.round((m === 'calm' ? 9 : 18) * Math.max(.4, Math.min(1.4, intensity())));
        for (var i = 0; i < count; i++) {
          var ang = Math.random() * Math.PI * 2, sp = (m === 'calm' ? 1.1 : 2.2) * (0.5 + Math.random());
          state.parts.push({
            x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
            life: 1, col: [palette.core, palette.a, palette.b, palette.c, palette.d][i % 5],
            r: 1.2 + Math.random() * 2.2
          });
        }
        state.bursts.push({ x: x, y: y, r: 0, life: 1, col: palette.core });
        // everything leans toward the core for a beat
        for (var b = 0; b < state.bodies.length; b++) state.bodies[b].surge = 1;
        if (state.parts.length > (m === 'calm' ? 90 : 190)) state.parts.splice(0, state.parts.length - (m === 'calm' ? 90 : 190));
      }

      function drawCore(t) {
        var c = center();
        var pulse = 1 + Math.sin(t * 1.5) * 0.045;
        var R = Math.min(state.w, state.h) * (opt.soft ? 0.085 : 0.13) * pulse;
        var glow = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, R * 3.4);
        glow.addColorStop(0, rgba(palette.core, .55));
        glow.addColorStop(.35, rgba(palette.a, .26));
        glow.addColorStop(1, rgba(palette.a, 0));
        g.fillStyle = glow;
        g.beginPath(); g.arc(c.x, c.y, R * 3.4, 0, 7); g.fill();

        var body = g.createRadialGradient(c.x - R * .28, c.y - R * .32, R * .1, c.x, c.y, R);
        body.addColorStop(0, 'rgba(255,255,255,.96)');
        body.addColorStop(.34, rgba(palette.core, .92));
        body.addColorStop(.72, rgba(palette.a, .62));
        body.addColorStop(1, rgba(palette.a, .18));
        g.fillStyle = body;
        g.beginPath(); g.arc(c.x, c.y, R, 0, 7); g.fill();

        g.strokeStyle = rgba(palette.core, .5);
        g.lineWidth = 1;
        g.beginPath(); g.arc(c.x, c.y, R * 1.02, 0, 7); g.stroke();
        return { x: c.x, y: c.y, r: R };
      }

      function drawOrbits() {
        var c = center();
        for (var i = 0; i < state.bodies.length; i++) {
          var b = state.bodies[i];
          g.save();
          g.translate(c.x, c.y); g.rotate(b.tilt);
          g.strokeStyle = 'rgba(255,255,255,.055)';
          g.lineWidth = 1;
          g.beginPath(); g.ellipse(0, 0, b.a, b.b, 0, 0, 7); g.stroke();
          g.restore();
        }
      }

      function drawBodies(t) {
        var c = center();
        for (var i = 0; i < state.bodies.length; i++) {
          var b = state.bodies[i];
          var sp = b.sp * (b.surge ? 1.9 : 1);
          if (b.surge) b.surge = Math.max(0, b.surge - 0.02);
          var ang = b.ph + t * sp;
          var x = c.x + Math.cos(ang) * b.a * Math.cos(b.tilt) - Math.sin(ang) * b.b * Math.sin(b.tilt);
          var y = c.y + Math.cos(ang) * b.a * Math.sin(b.tilt) + Math.sin(ang) * b.b * Math.cos(b.tilt);
          b.trail.push([x, y]);
          if (b.trail.length > 26) b.trail.shift();
          for (var k = 0; k < b.trail.length; k++) {
            var p = b.trail[k], f = k / b.trail.length;
            g.fillStyle = rgba(b.col, .05 + f * .3);
            g.beginPath(); g.arc(p[0], p[1], b.r * (0.25 + f * 0.7), 0, 7); g.fill();
          }
          var gg = g.createRadialGradient(x, y, 0, x, y, b.r * 3);
          gg.addColorStop(0, rgba(b.col, .9));
          gg.addColorStop(1, rgba(b.col, 0));
          g.fillStyle = gg;
          g.beginPath(); g.arc(x, y, b.r * 3, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,.92)';
          g.beginPath(); g.arc(x, y, b.r * .5, 0, 7); g.fill();
        }
        for (var s = 0; s < state.shapes.length; s++) {
          var sh = state.shapes[s];
          var an = sh.ph + t * sh.sp;
          var sx = c.x + Math.cos(an) * sh.a, sy = c.y + Math.sin(an) * sh.b;
          g.save(); g.translate(sx, sy); g.rotate(an * 1.6);
          g.strokeStyle = rgba(sh.col, .75); g.lineWidth = 1.6;
          g.beginPath();
          if (sh.kind === 0) { g.moveTo(0, -sh.r); g.lineTo(sh.r, sh.r * .8); g.lineTo(-sh.r, sh.r * .8); g.closePath(); }
          else if (sh.kind === 1) { g.rect(-sh.r * .8, -sh.r * .8, sh.r * 1.6, sh.r * 1.6); }
          else { g.moveTo(-sh.r, 0); g.lineTo(0, -sh.r); g.lineTo(sh.r, 0); g.lineTo(0, sh.r); g.closePath(); }
          g.stroke();
          g.restore();
        }
      }

      function stepParts(dt) {
        var c = center();
        for (var i = state.parts.length - 1; i >= 0; i--) {
          var p = state.parts[i];
          var dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 1;
          p.vx += (dx / d) * 0.012; p.vy += (dy / d) * 0.012;
          p.vx *= 0.992; p.vy *= 0.992;
          p.x += p.vx * dt * 60; p.y += p.vy * dt * 60;
          p.life -= dt * 0.55;
          if (p.life <= 0 || d < c.r * 0.9) { state.parts.splice(i, 1); continue; }
          g.fillStyle = rgba(p.col, Math.max(0, p.life) * .85);
          g.beginPath(); g.arc(p.x, p.y, p.r * Math.max(.3, p.life), 0, 7); g.fill();
        }
        for (var b = state.bursts.length - 1; b >= 0; b--) {
          var bu = state.bursts[b];
          bu.r += dt * 240; bu.life -= dt * 1.6;
          if (bu.life <= 0) { state.bursts.splice(b, 1); continue; }
          g.strokeStyle = rgba(bu.col, bu.life * .5);
          g.lineWidth = 2;
          g.beginPath(); g.arc(bu.x, bu.y, bu.r, 0, 7); g.stroke();
        }
      }

      function drawComets(dt) {
        if (mode() !== 'full') return;
        if (Math.random() < dt * 0.35) {
          var fromLeft = Math.random() < .5;
          state.comets.push({
            x: fromLeft ? -30 : state.w + 30, y: Math.random() * state.h * .7,
            vx: (fromLeft ? 1 : -1) * (160 + Math.random() * 120), vy: 40 + Math.random() * 40,
            life: 1, col: [palette.c, palette.d, palette.core][Math.floor(Math.random() * 3)]
          });
        }
        for (var i = state.comets.length - 1; i >= 0; i--) {
          var c2 = state.comets[i];
          c2.x += c2.vx * dt; c2.y += c2.vy * dt; c2.life -= dt * .5;
          if (c2.life <= 0 || c2.x < -60 || c2.x > state.w + 60) { state.comets.splice(i, 1); continue; }
          var grd = g.createLinearGradient(c2.x, c2.y, c2.x - c2.vx * .09, c2.y - c2.vy * .09);
          grd.addColorStop(0, rgba(c2.col, c2.life * .85));
          grd.addColorStop(1, rgba(c2.col, 0));
          g.strokeStyle = grd; g.lineWidth = 2;
          g.beginPath(); g.moveTo(c2.x, c2.y); g.lineTo(c2.x - c2.vx * .09, c2.y - c2.vy * .09); g.stroke();
        }
      }

      function frame(now) {
        if (!state.running) return;
        var dt = Math.min(0.05, state.last ? (now - state.last) / 1000 : 0.016);
        state.last = now;
        state.t += dt;
        render(dt);
        state.raf = requestAnimationFrame(frame);
      }

      function render(dt) {
        g.clearRect(0, 0, state.w, state.h);
        var bgm = mood();
        if (!opt.transparent) {
          var bg = g.createRadialGradient(state.w / 2, state.h * .45, 0, state.w / 2, state.h * .45, Math.max(state.w, state.h) * .78);
          if (bgm === 'day') { bg.addColorStop(0, 'rgba(246,240,255,.96)'); bg.addColorStop(1, 'rgba(233,220,252,.98)'); }
          else if (bgm === 'night') { bg.addColorStop(0, 'rgba(8,3,18,.98)'); bg.addColorStop(1, 'rgba(1,0,5,1)'); }
          else { bg.addColorStop(0, 'rgba(24,10,44,.98)'); bg.addColorStop(1, 'rgba(4,2,9,1)'); }
          g.fillStyle = bg; g.fillRect(0, 0, state.w, state.h);
        }
        drawStars(state.t);
        drawOrbits();
        drawBodies(state.t);
        drawComets(dt || 0.016);
        var cc = center();
        var Rc = Math.min(state.w, state.h) * (opt.soft ? 0.085 : 0.13);
        drawRays(cc, Rc, state.t);
        drawCore(state.t);
        stepParts(dt || 0.016);
        if (!opt.transparent) {
          var vg = g.createRadialGradient(state.w / 2, state.h / 2, Math.min(state.w, state.h) * .32,
            state.w / 2, state.h / 2, Math.max(state.w, state.h) * .78);
          vg.addColorStop(0, 'rgba(0,0,0,0)');
          vg.addColorStop(1, 'rgba(0,0,0,.55)');
          g.fillStyle = vg; g.fillRect(0, 0, state.w, state.h);
        }
      }

      function start() {
        if (state.running) return;
        refreshPalette();
        resize();
        state.running = true; state.last = 0;
        if (mode() === 'off') { render(0.016); state.running = false; return; }
        state.raf = requestAnimationFrame(frame);
      }
      function stop() {
        state.running = false;
        if (state.raf) cancelAnimationFrame(state.raf);
        state.raf = null;
      }
      function repaint() {
        var was = state.running;
        stop();
        refreshPalette();
        resize();
        if (was) start(); else render(0.016);
      }

      canvas.addEventListener('pointerdown', function (e) {
        var r = canvas.getBoundingClientRect();
        var x = (e.clientX - r.left) * (state.w / r.width);
        var y = (e.clientY - r.top) * (state.h / r.height);
        burst(x, y);
        try { haptic(6); } catch (err) {}
        if (!state.running) { state.running = true; render(0.016); state.running = false; }
      });
      window.addEventListener('resize', function () { repaint(); });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else if (opt.auto !== false && !canvas.closest('[hidden]')) start();
      });

      return { start: start, stop: stop, repaint: repaint, burst: burst, state: state };
    }
    return { make: make };
  })();

  /* ================= customization studio ================= */
  var THEMES = [
    { id: 'midnight', name: 'Midnight Purple', tag: 'الأصلي', accent: '#a855f7', violet: '#7c3aed', lav: '#d8b4fe', rose: '#f472b6',
      bg0: '#050309', bg1: '#0a0614', bg2: '#120a20', fx: '', card: 'glass', btn: 'soft',
      au: ['rgba(124,58,237,.85)', 'rgba(244,114,182,.5)', 'rgba(88,28,135,.9)', 'rgba(168,85,247,.55)'] },
    { id: 'lavender', name: 'Royal Lavender', tag: 'هادي', accent: '#c4b5fd', violet: '#8b5cf6', lav: '#ede9fe', rose: '#f0abfc',
      bg0: '#06050e', bg1: '#0c0a1c', bg2: '#171232', fx: '', card: 'glass', btn: 'soft',
      au: ['rgba(139,92,246,.8)', 'rgba(196,181,253,.45)', 'rgba(76,29,149,.85)', 'rgba(196,181,253,.5)'] },
    { id: 'violet', name: 'Violet Dreams', tag: 'قوي', accent: '#d946ef', violet: '#9333ea', lav: '#f5d0fe', rose: '#f472b6',
      bg0: '#0a0412', bg1: '#120720', bg2: '#1e0b34', fx: '', card: 'glass', btn: 'soft',
      au: ['rgba(147,51,234,.85)', 'rgba(217,70,239,.5)', 'rgba(112,26,117,.85)', 'rgba(217,70,239,.5)'] },
    { id: 'galaxy', name: 'Purple Galaxy', tag: 'نجوم', accent: '#8b5cf6', violet: '#6d28d9', lav: '#c4b5fd', rose: '#38bdf8',
      bg0: '#03030a', bg1: '#070617', bg2: '#0e0b28', fx: 'stars', card: 'outline', btn: 'soft',
      au: ['rgba(109,40,217,.9)', 'rgba(56,189,248,.45)', 'rgba(49,46,129,.9)', 'rgba(139,92,246,.55)'] },
    { id: 'romance', name: 'Soft Romance', tag: 'دافي', accent: '#f472b6', violet: '#be185d', lav: '#fbcfe8', rose: '#fda4af',
      bg0: '#0b0508', bg1: '#150810', bg2: '#24101c', fx: '', card: 'solid', btn: 'round',
      au: ['rgba(190,24,93,.75)', 'rgba(251,113,133,.5)', 'rgba(120,20,60,.85)', 'rgba(244,114,182,.55)'] },
    { id: 'luxury', name: 'Dark Luxury', tag: 'ذهبي', accent: '#d4af6a', violet: '#a67c3d', lav: '#f0dfb8', rose: '#c9a227',
      bg0: '#040404', bg1: '#0a0908', bg2: '#14110c', fx: 'grain', card: 'solid', btn: 'sharp',
      au: ['rgba(166,124,61,.7)', 'rgba(212,175,106,.4)', 'rgba(60,48,26,.9)', 'rgba(212,175,106,.45)'] }
  ];
  var STUDIO_TABS = [['themes', 'السمات'], ['motion', 'الحركة'], ['fx', 'التأثيرات'], ['sound', 'الصوت'], ['general', 'عام']];

  function hexRgb(h) {
    h = String(h || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return '168,85,247';
    return parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16);
  }
  function myThemes() {
    try { return JSON.parse(localStorage.getItem('semsemty.mythemes') || '[]'); } catch (e) { return []; }
  }
  function saveMyThemes(a) { localStorage.setItem('semsemty.mythemes', JSON.stringify(a)); }
  function allThemes() { return (THEMES || []).concat(myThemes()); }
  function themeById(id) {
    var all = allThemes();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return (THEMES && THEMES[0]) || { id: 'midnight', name: 'Midnight Purple', accent: '#a855f7', violet: '#7c3aed', lav: '#d8b4fe', rose: '#f472b6', bg0: '#050309', bg1: '#0a0614', bg2: '#120a20', fx: '', card: 'glass', btn: 'soft', au: [] };
  }
  function themeVars(t) {
    return {
      '--accent': t.accent, '--accent-rgb': hexRgb(t.accent), '--pur2': t.accent,
      '--violet': t.violet, '--violet-rgb': hexRgb(t.violet),
      '--lav': t.lav, '--lav-rgb': hexRgb(t.lav), '--glow-rgb': hexRgb(t.lav),
      '--rose': t.rose, '--rose-rgb': hexRgb(t.rose),
      '--bg0': t.bg0, '--bg1': t.bg1, '--bg2': t.bg2,
      '--au1': (t.au && t.au[0]) || 'rgba(124,58,237,.85)', '--au2': (t.au && t.au[1]) || 'rgba(244,114,182,.5)',
      '--au3': (t.au && t.au[2]) || 'rgba(88,28,135,.9)', '--au4': (t.au && t.au[3]) || 'rgba(168,85,247,.55)'
    };
  }
  function paintTheme(t) {
    var r = document.documentElement.style, v = themeVars(t);
    Object.keys(v).forEach(function (k) { r.setProperty(k, v[k]); });
    document.body.setAttribute('data-card', t.card || 'glass');
    document.body.setAttribute('data-btn', t.btn || 'soft');
    var base = (document.body.getAttribute('data-fx') || '').split(' ').filter(function (x) {
      return x && ['stars', 'grain', 'nofx'].indexOf(x) < 0;
    });
    var add = (t.fx || '').split(' ').filter(Boolean);
    document.body.setAttribute('data-fx', base.concat(add).join(' '));
  }
  function validTheme(t) {
    var hex = /^#[0-9a-f]{6}$/i;
    return !!(t && typeof t === 'object' && typeof t.id === 'string' && /^(midnight|lavender|violet|galaxy|romance|luxury|my-\d+)$/.test(t.id) &&
      typeof t.name === 'string' && t.name.length <= 40 && typeof t.accent === 'string' && hex.test(t.accent) &&
      typeof t.violet === 'string' && hex.test(t.violet) && typeof t.lav === 'string' && hex.test(t.lav) &&
      typeof t.rose === 'string' && hex.test(t.rose) && typeof t.bg0 === 'string' && hex.test(t.bg0) &&
      typeof t.bg1 === 'string' && hex.test(t.bg1) && typeof t.bg2 === 'string' && hex.test(t.bg2) &&
      (!t.card || ['glass','solid','outline'].indexOf(t.card) >= 0) &&
      (!t.btn || ['soft','round','sharp'].indexOf(t.btn) >= 0) &&
      (!t.fx || ['','stars','grain','stars grain','grain stars'].indexOf(t.fx) >= 0));
  }
  function cacheTheme(t) {
    try {
      localStorage.setItem('semsemty.theme', t.id);
      localStorage.setItem('semsemty.theme.definition', JSON.stringify(t));
    } catch (e) {}
  }
  function applySharedTheme(t) {
    if (!validTheme(t)) return;
    var same = false;
    try {
      var current = JSON.parse(localStorage.getItem('semsemty.theme.definition') || 'null');
      same = !!(current && current.id === t.id && JSON.stringify(current) === JSON.stringify(t) &&
        localStorage.getItem('semsemty.theme') === t.id);
    } catch (e) {}
    cacheTheme(t);
    if (same) return;
    S.preview = null;
    paintTheme(t);
    if (S.tab === 'settings') renderSettings();
  }
  async function writeSharedTheme(space, t) {
    if (!space || !space.space_id || !validTheme(t)) return false;
    try {
      var r = await db.rpc('set_theme', { p_theme: t });
      if (!r || r.error || r.data === false || r.data === 0 || (Array.isArray(r.data) && !r.data.length)) {
        toast('السمة اتطبقت عندك بس، ومش قادر أشاركها دلوقتي');
        return false;
      }
      if (S.space && S.space.space_id === space.space_id) {
        S.space.theme = t;
        cacheSpace();
        saveSnap();
      }
      return true;
    } catch (e) {
      toast('السمة اتطبقت عندك بس، ومش قادر أشاركها دلوقتي');
      return false;
    }
  }
  async function applyTheme(t, quiet) {
    paintTheme(t);
    cacheTheme(t);
    if (!quiet) haptic(8);
    if (S.space && S.space.space_id && validTheme(t)) {
      if (await writeSharedTheme(S.space, t)) {
        if (!quiet) toast('اتطبقت: ' + t.name);
      }
      return;
    }
    if (!quiet) toast('اتطبقت: ' + t.name);
  }
  function savedTheme() {
    try {
      var saved = JSON.parse(localStorage.getItem('semsemty.theme.definition') || 'null');
      if (validTheme(saved)) return saved;
    } catch (e) {}
    return themeById(localStorage.getItem('semsemty.theme') || 'midnight');
  }

  function themeCard(t) {
    var c = el('div', 'thCard' + ((savedTheme().id || 'midnight') === t.id ? ' on' : ''));
    var pv = el('div', 'thCard__pv');
    pv.style.background = 'linear-gradient(165deg,' + t.bg2 + ',' + t.bg0 + ')';
    pv.innerHTML = '<i style="background:' + t.accent + '"></i><i style="background:' + t.rose + '"></i>' +
      '<div class="thCard__bar"><em style="background:' + t.accent + '"></em>' +
      '<em style="background:' + t.violet + '"></em><em style="background:' + t.lav + '"></em></div>' +
      '<div class="thCard__tick">✓</div>';
    var m = el('div', 'thCard__m');
    m.innerHTML = '<b>' + esc(t.name) + '</b><span>' + esc(t.tag || 'سمّتك') + '</span>';
    c.appendChild(pv); c.appendChild(m);
    c.addEventListener('click', function () {
      haptic(6); S.preview = t; paintTheme(t); renderSettings();
    });
    if (String(t.id).indexOf('my-') === 0) {
      var del = el('button', 'thCard__del', '×'); del.type = 'button';
      del.style.cssText = 'position:absolute;top:6px;inset-inline-start:6px;width:22px;height:22px;border-radius:50%;' +
        'background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.25);color:#fff;font-size:13px;line-height:1';
      del.addEventListener('click', function (e) {
        e.stopPropagation();
        var rest = myThemes().filter(function (x) { return x.id !== t.id; });
        saveMyThemes(rest);
        if (localStorage.getItem('semsemty.theme') === t.id) applyTheme(THEMES[0], true);
        toast('اتشالت'); renderSettings();
      });
      c.appendChild(del);
    }
    return c;
  }


  /* ---------- sound engine ---------- */
  function sndCfg() {
    try { return Object.assign({ start: 1, ui: 0, notif: 1, vol: 70, mute: 0 }, JSON.parse(localStorage.getItem('semsemty.snd') || '{}')); }
    catch (e) { return { start: 1, ui: 0, notif: 1, vol: 70, mute: 0 }; }
  }
  function sndSet(o) { localStorage.setItem('semsemty.snd', JSON.stringify(o)); }
  function playSnd(kind) {
    var c = sndCfg();
    if (c.mute) return;
    if (kind === 'ui' && !c.ui) return;
    if (kind === 'start' && !c.start) return;
    if (kind === 'notif' && !c.notif) return;
    var v = Math.max(0, Math.min(1, (c.vol || 0) / 100)) * 0.16;
    if (v <= 0.001) return;
    if (kind === 'start') { blip(523, .2, v); setTimeout(function () { blip(784, .24, v); }, 150); setTimeout(function () { blip(1046, .3, v); }, 310); }
    else if (kind === 'notif') { blip(988, .1, v); setTimeout(function () { blip(1318, .14, v); }, 110); }
    else blip(760, .05, v * 0.7);
  }

  /* ---------- motion ---------- */
  function motionCfg() {
    try { return Object.assign({ mode: 'full', target: 'auto', scale: 100, speed: 100 }, JSON.parse(localStorage.getItem('semsemty.motion') || '{}')); }
    catch (e) { return { mode: 'full', target: 'auto', scale: 100, speed: 100 }; }
  }
  function motionSet(o) { localStorage.setItem('semsemty.motion', JSON.stringify(o)); }
  function paintMotion() {
    var c = motionCfg();
    document.body.setAttribute('data-motion', c.mode);
    document.documentElement.style.setProperty('--fx-scale', String(Math.max(0, Math.min(1.4, c.scale / 100))));
    document.documentElement.style.setProperty('--tr', String(Math.max(.5, Math.min(1.8, c.speed / 100))));
    document.documentElement.style.setProperty('--trs', (0.2 * (c.speed / 100)).toFixed(2) + 's');
    document.body.setAttribute('data-fps', c.target);
    var dust = document.querySelector('.dust');
    if (dust) dust.style.display = c.mode === 'off' ? 'none' : '';
  }
  var _hz = null;
  function detectHz(cb) {
    if (_hz) return cb(_hz);
    var t0 = performance.now(), n = 0;
    function step(t) { n++; if (t - t0 < 260) requestAnimationFrame(step); else { _hz = Math.round(n / ((t - t0) / 1000)); cb(_hz); } }
    requestAnimationFrame(step);
  }

  function studioMotion(list) {
    var c = motionCfg();
    var h = el('div', 'stH'); h.innerHTML = '<b>الأداء والحركة</b><span>الحركة على مقاس جهازك</span>';
    list.appendChild(h);
    var card = el('div', 'setCard'); card.style.margin = '0 18px';

    function segRow(title, sub, opts, cur, onPick) {
      var row = el('div', 'edRow');
      var l = el('div', 'edRow__l'); l.innerHTML = '<b>' + title + '</b><span>' + sub + '</span>';
      var sg = el('div', 'seg');
      opts.forEach(function (o) {
        var b = el('button', cur === o[0] ? 'on' : '', o[1]); b.type = 'button';
        b.addEventListener('click', function () {
          haptic(5); onPick(o[0]);
          [].slice.call(sg.children).forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
        });
        sg.appendChild(b);
      });
      row.appendChild(l); row.appendChild(sg); card.appendChild(row);
    }
    segRow('نمط الحركة', 'كامّل، هادي، أو من غير حركة', [['full', 'كامّل'], ['calm', 'هادي'], ['off', 'مقفول']], c.mode, function (v) {
      var n = motionCfg(); n.mode = v; motionSet(n); paintMotion(); orbRefresh();
    });
    segRow('هدف الحركة', 'هدف، مش ضمان', [['auto', 'تلقائي'], ['60', '٦٠'], ['90', '٩٠'], ['120', '١٢٠']], c.target, function (v) {
      var n = motionCfg(); n.target = v; motionSet(n); paintMotion(); orbRefresh();
    });
    var hzRow = el('div', 'edRow');
    var hl = el('div', 'edRow__l'); hl.innerHTML = '<b>شاشتك</b><span>بيتقري من الجهاز</span>';
    var hv = el('div', 'mini', '…'); hzRow.appendChild(hl); hzRow.appendChild(hv);
    card.appendChild(hzRow);
    detectHz(function (hz) { hv.textContent = ar(hz) + ' هرتز'; });

    var s1 = el('div', 'edRow'); s1.style.display = 'grid';
    s1.innerHTML = '<div class="edRow__l" style="margin-bottom:6px"><b>قوة الحركة</b><span>الوهج والجزيئات</span></div>';
    var r1 = el('div', 'rng'); r1.style.padding = '0';
    var i1 = document.createElement('input'); i1.type = 'range'; i1.min = '0'; i1.max = '140'; i1.value = String(c.scale);
    var o1 = el('em', null, ar(c.scale) + '٪');
    i1.addEventListener('input', function () {
      var n = motionCfg(); n.scale = +i1.value; motionSet(n); paintMotion(); orbRefresh(); o1.textContent = ar(i1.value) + '٪';
    });
    r1.appendChild(i1); r1.appendChild(o1); s1.appendChild(r1); card.appendChild(s1);

    var s2 = el('div', 'edRow'); s2.style.display = 'grid';
    s2.innerHTML = '<div class="edRow__l" style="margin-bottom:6px"><b>سرعة الانتقال</b><span>الحركات والانتقالات</span></div>';
    var r2 = el('div', 'rng'); r2.style.padding = '0';
    var i2 = document.createElement('input'); i2.type = 'range'; i2.min = '50'; i2.max = '180'; i2.value = String(c.speed);
    var o2 = el('em', null, ar(c.speed) + '٪');
    i2.addEventListener('input', function () {
      var n = motionCfg(); n.speed = +i2.value; motionSet(n); paintMotion(); o2.textContent = ar(i2.value) + '٪';
    });
    r2.appendChild(i2); r2.appendChild(o2); s2.appendChild(r2); card.appendChild(s2);
    list.appendChild(card);
    var note = el('p', 'stNote', 'الأرقام دي أهداف للحركة، مش ضمان إن الشاشة هتشغلها. التطبيق بيسيب الجهاز يقرر.');
    list.appendChild(note);
  }

  /* ---------- frames & effects ---------- */
  function fxOn(k) { return (document.body.getAttribute('data-fx') || '').split(' ').indexOf(k) > -1; }
  function fxToggle(k, on) {
    var cur = (document.body.getAttribute('data-fx') || '').split(' ').filter(function (x) { return x && x !== k; });
    if (on) cur.push(k);
    document.body.setAttribute('data-fx', cur.join(' '));
    localStorage.setItem('semsemty.fx', document.body.getAttribute('data-fx'));
  }
  function studioFx(list) {
    var h = el('div', 'stH'); h.innerHTML = '<b>الفريمات والتأثيرات</b><span>شكل الحاجات حواليك</span>';
    list.appendChild(h);
    var card = el('div', 'setCard'); card.style.margin = '0 18px';

    var fRow = el('div', 'edRow');
    var fl = el('div', 'edRow__l'); fl.innerHTML = '<b>فريم الصور</b><span>حواف الصور في الوسائط</span>';
    fRow.appendChild(fl); card.appendChild(fRow);
    var fchips = el('div', 'stChip');
    [['f0', 'بدون'], ['f1', 'لمعة'], ['f2', 'وردي'], ['f3', 'متقطع']].forEach(function (o) {
      var b = el('button', (localStorage.getItem('semsemty.frame') || 'f0') === o[0] ? 'on' : '', o[1]);
      b.type = 'button';
      b.addEventListener('click', function () {
        haptic(5); applyFrame(o[0]); renderSettings();
      });
      fchips.appendChild(b);
    });
    card.appendChild(fchips);

    var pRow = el('div', 'edRow');
    var pl = el('div', 'edRow__l'); pl.innerHTML = '<b>فريم صورتك</b><span>حواف صورتك الشخصية</span>';
    pRow.appendChild(pl); card.appendChild(pRow);
    var pchips = el('div', 'stChip');
    [['p0', 'بدون'], ['p1', 'لمعة'], ['p2', 'ذهبي'], ['p3', 'وردي']].forEach(function (o) {
      var b = el('button', (localStorage.getItem('semsemty.pframe') || 'p0') === o[0] ? 'on' : '', o[1]);
      b.type = 'button';
      b.addEventListener('click', function () {
        haptic(5);
        document.body.setAttribute('data-pframe', o[0]);
        localStorage.setItem('semsemty.pframe', o[0]);
        renderSettings();
      });
      pchips.appendChild(b);
    });
    card.appendChild(pchips);

    var gRow = el('div', 'edRow');
    var gl = el('div', 'edRow__l'); gl.innerHTML = '<b>حدود مضيئة</b><span>الكروت بيبقى حواليها نور</span>';
    var gsw = el('button', 'switch' + (localStorage.getItem('semsemty.glowb') === '1' ? ' on' : ''));
    gsw.type = 'button'; gsw.innerHTML = '<i></i>';
    gsw.addEventListener('click', function () {
      haptic(5);
      var on = localStorage.getItem('semsemty.glowb') !== '1';
      localStorage.setItem('semsemty.glowb', on ? '1' : '0');
      document.body.setAttribute('data-glowb', on ? '1' : '0');
      renderSettings();
    });
    gRow.appendChild(gl); gRow.appendChild(gsw); card.appendChild(gRow);

    var dRow = el('div', 'edRow');
    var dl = el('div', 'edRow__l'); dl.innerHTML = '<b>الجزيئات</b><span>النقط اللي بتطير في الخلفية</span>';
    var dsw = el('button', 'switch' + (localStorage.getItem('semsemty.dust') !== '0' ? ' on' : ''));
    dsw.type = 'button'; dsw.innerHTML = '<i></i>';
    dsw.addEventListener('click', function () {
      haptic(5);
      var on = localStorage.getItem('semsemty.dust') === '0';
      localStorage.setItem('semsemty.dust', on ? '1' : '0');
      var d = document.querySelector('.dust'); if (d) d.style.display = on ? '' : 'none';
      renderSettings();
    });
    dRow.appendChild(dl); dRow.appendChild(dsw); card.appendChild(dRow);

    var lRow = el('div', 'edRow');
    var ll = el('div', 'edRow__l'); ll.innerHTML = '<b>إضاءة الخلفية</b><span>الوهج البنفسجي ورا الشاشة</span>';
    var lsw = el('button', 'switch' + (fxOn('nofx') ? '' : ' on'));
    lsw.type = 'button'; lsw.innerHTML = '<i></i>';
    lsw.addEventListener('click', function () {
      haptic(5); fxToggle('nofx', !fxOn('nofx')); renderSettings();
    });
    lRow.appendChild(ll); lRow.appendChild(lsw); card.appendChild(lRow);
    list.appendChild(card);
    var note = el('p', 'stNote', 'الفريمات والتأثيرات على الجهاز ده. الصور نفسها مش بتتعدل.');
    list.appendChild(note);
  }

  /* ---------- sound ---------- */
  function studioSound(list) {
    var c = sndCfg();
    var h = el('div', 'stH'); h.innerHTML = '<b>الصوت</b><span>نغمات التطبيق</span>';
    list.appendChild(h);
    var card = el('div', 'setCard'); card.style.margin = '0 18px';
    function sw(title, sub, key, extra) {
      var row = el('div', 'edRow');
      var l = el('div', 'edRow__l'); l.innerHTML = '<b>' + title + '</b><span>' + sub + '</span>';
      var b = el('button', 'switch' + (c[key] ? ' on' : '')); b.type = 'button'; b.innerHTML = '<i></i>';
      b.addEventListener('click', function () {
        var n = sndCfg(); n[key] = c[key] ? 0 : 1; sndSet(n); c = n;
        b.classList.toggle('on', !!n[key]); haptic(5);
        if (extra) extra(n);
      });
      row.appendChild(l); row.appendChild(b); card.appendChild(row);
    }
    sw('صوت البدء', 'نغمة صغيرة لما التطبيق يفتح', 'start');
    sw('أصوات اللمس', 'تكة خفيفة مع كل ضغطة', 'ui');
    sw('أصوات التنبيه', 'لما يوصلك حاجة جديدة', 'notif');
    sw('اقفل كل الأصوات', 'التطبيق يبقى ساكت خالص', 'mute');

    var vRow = el('div', 'edRow'); vRow.style.display = 'grid';
    vRow.innerHTML = '<div class="edRow__l" style="margin-bottom:6px"><b>مستوى الصوت</b><span>عالي ولا واطي</span></div>';
    var r = el('div', 'rng'); r.style.padding = '0';
    var inp = document.createElement('input'); inp.type = 'range'; inp.min = '0'; inp.max = '100'; inp.value = String(c.vol);
    var out = el('em', null, ar(c.vol) + '٪');
    inp.addEventListener('input', function () {
      var n = sndCfg(); n.vol = +inp.value; sndSet(n); out.textContent = ar(inp.value) + '٪';
    });
    r.appendChild(inp); r.appendChild(out); vRow.appendChild(r); card.appendChild(vRow);

    var tRow = el('div', 'edRow');
    var tb = el('button', 'btn', 'جرّب الصوت'); tb.type = 'button';
    tb.style.cssText = 'width:100%;padding:12px;border-radius:14px';
    tb.addEventListener('click', function () { playSnd('notif'); });
    tRow.appendChild(tb); card.appendChild(tRow);
    list.appendChild(card);
  }


  /* ---------- day / dusk / night ---------- */
  var MOOD_LIST = ['day', 'dusk', 'night'];
  function moodNow() {
    var m = localStorage.getItem('semsemty.mood');
    return MOOD_LIST.indexOf(m) > -1 ? m : 'dusk';
  }
  function paintMood(m) {
    document.documentElement.setAttribute('data-mood', m);
    document.body.setAttribute('data-mood', m);
  }
  function setMood(m, quiet) {
    if (MOOD_LIST.indexOf(m) < 0) return;
    paintMood(m);
    localStorage.setItem('semsemty.mood', m);
    if (!quiet) { try { playSnd('ui'); } catch (e) {} haptic(6); }
  }
  function moodSwitch() {
    var cur = moodNow();
    var wrap = el('div', 'mood');
    var t = el('div', 'mood__t');
    wrap.setAttribute('data-m', cur);
    var k = el('i', 'mood__k');
    t.appendChild(k);
    [['day', '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"/>'],
     ['dusk', '<path d="M3 16.5h18"/><path d="M6.5 16.5a5.5 5.5 0 0 1 11 0"/><path d="M12 4.5v2M4.6 8.1l1.4 1.4M19.4 8.1L18 9.5"/>'],
     ['night', '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2z"/><path d="M17.6 4.6l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z"/>']]
      .forEach(function (o) {
        var b = el('button', 'mood__b' + (cur === o[0] ? ' on' : ''));
        b.type = 'button';
        b.setAttribute('aria-label', o[0]);
        b.innerHTML = '<svg viewBox="0 0 24 24">' + o[1] + '</svg>';
        b.addEventListener('click', function () {
          if (moodNow() === o[0]) return;
          setMood(o[0]);
          [].slice.call(t.querySelectorAll('.mood__b')).forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          wrap.setAttribute('data-m', o[0]);
        });
        t.appendChild(b);
      });
    wrap.appendChild(t);
    return wrap;
  }

  function studioThemes(list) {
    var mh = el('div', 'stH');
    mh.innerHTML = '<b>وقت اليوم</b><span>نهار، غروب، ليل</span>';
    list.appendChild(mh);
    list.appendChild(moodSwitch());
    var h = el('div', 'stH');
    h.innerHTML = '<b>ستوديو السمات</b><span>جرّب الأول، وبعدين طبّق</span>';
    list.appendChild(h);
    var grid = el('div', 'thGrid');
    var choices = allThemes();
    var shared = S.space && S.space.theme;
    if (validTheme(shared) && !choices.some(function (t) { return t.id === shared.id; })) choices.push(shared);
    choices.forEach(function (t) { grid.appendChild(themeCard(t)); });
    list.appendChild(grid);

    if (S.preview) {
      var bar = el('div', 'stPrev');
      var tx = el('div', 'stPrev__t');
      tx.innerHTML = '<b>معاينة: ' + esc(S.preview.name) + '</b><span>التطبيق كله بيتغير قدامك</span>';
      var ok = el('button', 'ok', 'طبّق'); ok.type = 'button';
      ok.addEventListener('click', function () {
        var t = S.preview; S.preview = null; applyTheme(t); renderSettings();
      });
      var no = el('button', 'no', 'رجّع'); no.type = 'button';
      no.addEventListener('click', function () {
        S.preview = null; paintTheme(savedTheme()); renderSettings();
      });
      bar.appendChild(tx); bar.appendChild(ok); bar.appendChild(no);
      list.appendChild(bar);
    }

    var eh = el('div', 'stH');
    eh.innerHTML = '<b>اعملي سمتك</b><span>الألوان بتتغير على طول</span>';
    list.appendChild(eh);
    var card = el('div', 'setCard');
    card.style.margin = '0 18px';
    var cur = S.preview || savedTheme();
    var draft = { accent: cur.accent, violet: cur.violet, lav: cur.lav, rose: cur.rose, bg1: cur.bg1, bg0: cur.bg0, bg2: cur.bg2, card: cur.card || 'glass', btn: cur.btn || 'soft', fx: cur.fx || '' };

    function live() {
      paintTheme({ id: 'draft', name: 'draft', accent: draft.accent, violet: draft.violet, lav: draft.lav, rose: draft.rose,
        bg0: draft.bg0, bg1: draft.bg1, bg2: draft.bg2, card: draft.card, btn: draft.btn, fx: draft.fx,
        au: ['rgba(' + hexRgb(draft.violet) + ',.85)', 'rgba(' + hexRgb(draft.rose) + ',.45)',
             'rgba(' + hexRgb(draft.violet) + ',.8)', 'rgba(' + hexRgb(draft.accent) + ',.55)'] });
    }

    [['اللون الأساسي', 'accent'], ['اللون التاني', 'violet'], ['اللمعة', 'lav'], ['لون الخلفية', 'bg1']].forEach(function (p) {
      var row = el('div', 'edRow');
      var l = el('div', 'edRow__l');
      l.innerHTML = '<b>' + p[0] + '</b><span>' + draft[p[1]] + '</span>';
      var sw = el('div', 'edSw');
      var inp = document.createElement('input'); inp.type = 'color'; inp.value = draft[p[1]];
      sw.style.background = draft[p[1]];
      inp.addEventListener('input', function () {
        draft[p[1]] = inp.value; sw.style.background = inp.value;
        l.querySelector('span').textContent = inp.value;
        if (p[1] === 'bg1') { draft.bg0 = shade(inp.value, -0.55); draft.bg2 = shade(inp.value, 0.35); }
        live();
      });
      sw.appendChild(inp);
      row.appendChild(l); row.appendChild(sw);
      card.appendChild(row);
    });

    function segRow(title, key, opts) {
      var row = el('div', 'edRow');
      var l = el('div', 'edRow__l');
      l.innerHTML = '<b>' + title + '</b>';
      var sg = el('div', 'seg');
      opts.forEach(function (o) {
        var b = el('button', draft[key] === o[0] ? 'on' : '', o[1]); b.type = 'button';
        b.addEventListener('click', function () {
          draft[key] = o[0]; live();
          [].slice.call(sg.children).forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
        });
        sg.appendChild(b);
      });
      row.appendChild(l); row.appendChild(sg);
      card.appendChild(row);
    }
    segRow('شكل الأزرار', 'btn', [['sharp', 'حاد'], ['soft', 'ناعم'], ['round', 'دايري']]);
    segRow('شكل الكروت', 'card', [['glass', 'زجاج'], ['solid', 'مصمت'], ['outline', 'خط']]);
    segRow('تأثير الخلفية', 'fx', [['', 'بدون'], ['stars', 'نجوم'], ['grain', 'حبيبات']]);

    var saveRow = el('div', 'edRow');
    var sb = el('button', 'btn btn--primary', 'احفظ سمّتك');
    sb.type = 'button'; sb.style.cssText = 'width:100%;padding:13px;border-radius:16px';
    sb.addEventListener('click', function () {
      var box = openSheet('<h3 class="sh">اسم سمّتك</h3><div class="fld"><span>الاسم</span><input id="thName" maxlength="22" placeholder="مثلاً بنفسجي الليل"></div>' +
        '<button class="btn" id="thOk" type="button">احفظ</button><button class="btn btn--ghost" id="thNo" type="button">إلغاء</button>');
      box.querySelector('#thNo').addEventListener('click', closeSheet);
      box.querySelector('#thOk').addEventListener('click', function () {
        var nm = (box.querySelector('#thName').value || '').trim() || 'سمّتي';
        var arr = myThemes();
        var t = {
          id: 'my-' + Date.now(), name: nm, tag: 'من تصميمك',
          accent: draft.accent, violet: draft.violet, lav: draft.lav, rose: draft.rose,
          bg0: draft.bg0, bg1: draft.bg1, bg2: draft.bg2, card: draft.card, btn: draft.btn, fx: draft.fx,
          au: ['rgba(' + hexRgb(draft.violet) + ',.85)', 'rgba(' + hexRgb(draft.rose) + ',.45)',
               'rgba(' + hexRgb(draft.violet) + ',.8)', 'rgba(' + hexRgb(draft.accent) + ',.55)']
        };
        arr.push(t); saveMyThemes(arr);
        closeSheet(); S.preview = null; applyTheme(t); renderSettings();
      });
    });
    saveRow.appendChild(sb);
    card.appendChild(saveRow);
    list.appendChild(card);

    var note = el('p', 'stNote', 'السمة بتتغير في المساحة على الجهازين. الصور والذكريات والكلام مش بتتأثر.');
    list.appendChild(note);
  }

  function shade(hex, amt) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function mix(c) {
      var v = amt < 0 ? c * (1 + amt) : c + (255 - c) * amt;
      return Math.max(0, Math.min(255, Math.round(v)));
    }
    return '#' + [mix(r), mix(g), mix(b)].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  }

  /* ================= settings ================= */
  function setGroupWrap(icon, title) {
    var g = el('div', 'setGroup');
    var h = el('div', 'setGroup__h');
    h.innerHTML = '<i>' + ic(icon, 15) + '</i><b>' + esc(title) + '</b>';
    var card = el('div', 'setCard');
    g.appendChild(h); g.appendChild(card);
    return { g: g, card: card };
  }

  function setSwitch(title, sub, on, fn) {
    var row = el('div', 'setRow');
    var l = el('div', 'setRow__l');
    l.innerHTML = '<b>' + esc(title) + '</b><span>' + esc(sub) + '</span>';
    var t = el('button', 'switch' + (on ? ' on' : ''));
    t.type = 'button'; t.innerHTML = '<i></i>';
    t.addEventListener('click', function () { haptic(6); fn(); });
    row.appendChild(l); row.appendChild(t);
    return row;
  }

  function setValue(title, sub, value) {
    var row = el('div', 'setRow');
    var l = el('div', 'setRow__l');
    l.innerHTML = '<b>' + esc(title) + '</b><span>' + esc(sub) + '</span>';
    row.appendChild(l);
    row.appendChild(el('span', 'mini', value));
    return row;
  }


  /* ---------- §6 "مساحتنا" launcher ---------- */
  function renderSpace() {
    var posts = S.posts || [];
    var n = posts.filter(function (p) { return p.kind === 'photo' || p.kind === 'video'; }).length;
    var c = $('#spMemCount');
    if (c) c.textContent = n ? ar(n) + ' حاجة' : 'لسه فاضية';
  }
  var SPACE_ACT = {
    messages: function () { go('msgs'); },
    voicenote: function () { go('voice'); setTimeout(function () { var b = $('#btnRec'); if (b) b.click(); }, 420); },
    miss: function () { var b = $('#btnMiss'); if (b) b.click(); },
    hug: function () { var b = $('#btnHug'); if (b) b.click(); },
    photos: function () { S.mediaTab = 'photo'; go('gallery'); },
    music: function () { go('music'); },
    videos: function () { S.mediaTab = 'video'; go('gallery'); },
    memories: function () { go('dates'); },
    events: function () { upcomingSheet(); },
    garden: function () { go('garden'); },
    pet: function () {
      go('garden');
      setTimeout(function () {
        var t = document.querySelector('#gardenTabs [data-g="pet"]'); if (t) t.click();
      }, 260);
    },
    status: function () { var b = $('#btnMood'); if (b) b.click(); },
    counters: function () { countersSheet(); },
    themes: function () { themesSheet(); },
    walls: function () { wallsSheet(); },
    frames: function () { framesSheet(); },
    orbit: function () { go('orbit'); },
    stars: function () { go('stars'); },
    settings: function () { go('settings'); }
  };


  /* ================= الصور المهمة — polaroid spiral ================= */
  var STARS_KEY = 'semsemty.stars';
  function starList() {
    try { var a = JSON.parse(localStorage.getItem(STARS_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function isStarred(id) { return starList().indexOf(id) > -1; }
  function toggleStar(id) {
    var a = starList(); var i = a.indexOf(id);
    if (i > -1) a.splice(i, 1); else a.push(id);
    try { localStorage.setItem(STARS_KEY, JSON.stringify(a)); } catch (e) {}
    haptic(6); return i === -1;
  }

  var Stars = (function () {
    function rr(g, x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    }
    var TONES = [
      ['#ff8a5c', '#ff3d7f'], ['#ffb36b', '#ff5f9e'], ['#f26bd4', '#7b3ff2'],
      ['#ffd27a', '#ff6aa2'], ['#ff5f8d', '#8c2fd6'], ['#ff9ad5', '#e0367f']
    ];
    function make(canvas) {
      var g = canvas.getContext('2d');
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var st = { raf: null, running: false, w: 0, h: 0, t: 0, count: 18, last: 0 };
      function mode() { try { return motionCfg().mode; } catch (e) { return 'full'; } }
      function intensity() { try { return motionCfg().scale / 100; } catch (e) { return 1; } }
      function mood() { try { return document.body.getAttribute('data-mood') || 'dusk'; } catch (e) { return 'dusk'; } }
      function resize() {
        var r = canvas.getBoundingClientRect();
        st.w = Math.max(1, Math.round(r.width));
        st.h = Math.max(1, Math.round(r.height));
        canvas.width = Math.round(st.w * dpr);
        canvas.height = Math.round(st.h * dpr);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function setCards(list) {
        var n = list.length;
        if (!n) { st.slots = []; return; }
        var reps = Math.max(1, Math.ceil(18 / n));
        var out = [];
        for (var r = 0; r < reps; r++) for (var i = 0; i < n; i++) out.push(list[i]);
        st.slots = out.slice(0, 18);
      }

      function card(im, x, y, cw, ch, alpha) {
        g.save();
        g.globalAlpha = alpha;
        rr(g, x - cw / 2, y - ch / 2, cw, ch, 3);
        g.clip();
        if (im && im.complete && im.naturalWidth) {
          var ir = im.naturalWidth / im.naturalHeight, br = cw / ch;
          var dw, dh, dx, dy;
          if (ir > br) { dh = ch; dw = ch * ir; dx = x - cw / 2 + (cw - dw) / 2; dy = y - ch / 2; }
          else { dw = cw; dh = cw / ir; dx = x - cw / 2; dy = y - ch / 2 + (ch - dh) / 2; }
          g.drawImage(im, dx, dy, dw, dh);
        } else {
          g.fillStyle = 'rgba(255,90,190,.25)';
          g.fillRect(x - cw / 2, y - ch / 2, cw, ch);
        }
        g.restore();
      }

      function core(cx, cy, t, dark) {
        var pulse = 1 + Math.sin(t * 0.0022) * 0.07;
        var bloom = g.createRadialGradient(cx, cy, 0, cx, cy, 126 * pulse);
        bloom.addColorStop(0, 'rgba(255,255,255,1)');
        bloom.addColorStop(.12, 'rgba(255,225,245,.95)');
        bloom.addColorStop(.26, 'rgba(255,90,190,.62)');
        bloom.addColorStop(.6, 'rgba(226,40,150,.26)');
        bloom.addColorStop(1, 'rgba(140,20,110,0)');
        g.fillStyle = bloom;
        g.beginPath(); g.arc(cx, cy, 126 * pulse, 0, 6.2832); g.fill();
        var hot = g.createRadialGradient(cx, cy, 0, cx, cy, 13 * pulse);
        hot.addColorStop(0, '#ffffff');
        hot.addColorStop(.5, 'rgba(255,220,245,.95)');
        hot.addColorStop(1, 'rgba(255,90,190,0)');
        g.fillStyle = hot;
        g.beginPath(); g.arc(cx, cy, 13 * pulse, 0, 6.2832); g.fill();
        g.strokeStyle = 'rgba(255,110,205,' + (dark ? .85 : .6) + ')';
        g.lineWidth = 1.1;
        g.beginPath(); g.arc(cx, cy, 21 * pulse, 0, 6.2832); g.stroke();
      }

      function particles(cx, cy, rot, rx, ry, dark) {
        var N = Math.round((mode() === 'calm' ? 110 : 260) * Math.max(.4, Math.min(1.6, intensity())));
        for (var i = 0; i < N; i++) {
          var u = i / N;
          var ang = rot * 1.6 + u * Math.PI * 4.2;
          var rad = rx * (0.14 + 1.06 * u);
          var z = Math.sin(ang);
          var x = cx + Math.cos(ang) * rad;
          var y = cy + z * rad * (ry / rx);
          var al = (0.20 + 0.62 * (1 - u)) * (dark ? 1 : 0.55);
          g.fillStyle = (i % 7 === 0) ? 'rgba(255,255,255,' + al + ')' : 'rgba(255,105,200,' + al + ')';
          g.beginPath(); g.arc(x, y, 0.45 + 1.1 * (1 - u), 0, 6.2832); g.fill();
        }
        var sp = Math.round((mode() === 'calm' ? 26 : 60) * Math.max(.4, Math.min(1.6, intensity())));
        for (var s = 0; s < sp; s++) {
          var q = (s / sp + st.t * 0.00022) % 1;
          var a2 = s * 2.399 + st.t * 0.0005;
          var r2 = 10 + q * 96;
          g.fillStyle = 'rgba(255,190,235,' + ((1 - q) * 0.6) + ')';
          g.beginPath();
          g.arc(cx + Math.cos(a2) * r2, cy + Math.sin(a2) * r2 * 0.62, 0.7, 0, 6.2832);
          g.fill();
        }
      }

      function frame(dt) {
        if (!st.w || !st.h) return;
        st.t += dt;
        var dark = mood() !== 'day';
        var cx = st.w / 2, cy = st.h * 0.5;
        var rx = st.w * 0.43, ry = rx * 0.34;
        g.clearRect(0, 0, st.w, st.h);
        if (dark) {
          var haze = g.createRadialGradient(cx, cy, 0, cx, cy, rx * 1.5);
          haze.addColorStop(0, 'rgba(150,20,110,.28)');
          haze.addColorStop(1, 'rgba(10,2,8,0)');
          g.fillStyle = haze;
          g.fillRect(0, 0, st.w, st.h);
        }
        var speed = mode() === 'calm' ? 0.00011 : 0.00032;
        var rot = st.t * speed;
        particles(cx, cy, rot, rx, ry, dark);
        var n = st.slots.length;
        var cw = Math.max(26, st.w * 0.095);
        var order = [];
        for (var i = 0; i < n; i++) {
          var a = rot + i * (Math.PI * 2 / n);
          order.push({ i: i, a: a, z: Math.sin(a) });
        }
        order.sort(function (p, q) { return p.z - q.z; });
        var hits = [];
        for (var k = 0; k < order.length; k++) {
          var it = order[k];
          var x = cx + Math.cos(it.a) * rx;
          var y = cy + it.z * ry - 4;
          var alpha = 0.42 + 0.58 * ((it.z + 1) / 2);
          var im = st.slots[it.i];
          var ratio = (im && im.naturalWidth) ? (im.naturalHeight / im.naturalWidth) : 1.2;
          ratio = Math.max(0.62, Math.min(1.6, ratio));
          card(im, x, y, cw, cw * ratio, alpha);
          hits.push({ i: it.i, x: x, y: y, w: cw, h: cw * ratio });
        }
        st.hits = hits;
        core(cx, cy, st.t, dark);
      }

      function loop(ts) {
        if (!st.running) return;
        var dt = st.last ? Math.min(48, ts - st.last) : 16;
        st.last = ts;
        frame(dt);
        st.raf = requestAnimationFrame(loop);
      }
      function start() {
        if (st.running) return;
        st.running = true; st.last = 0;
        if (mode() === 'off') { frame(16); st.running = false; return; }
        st.raf = requestAnimationFrame(loop);
      }
      function stop() { st.running = false; if (st.raf) cancelAnimationFrame(st.raf); st.raf = null; }
      function repaint() { resize(); frame(16); }
      window.addEventListener('resize', function () { if (st.running) resize(); });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else if (!canvas.closest('[hidden]')) start();
      });
      return { resize: resize, setCards: setCards, start: start, stop: stop, repaint: repaint, state: st };
    }
    return { make: make };
  })();

  var starsScene = null;
  var RING_KEY = 'semsemty.ring';
  function ringIds() {
    var raw = null;
    try { raw = localStorage.getItem(RING_KEY); } catch (e) {}
    if (raw) { try { var a = JSON.parse(raw); if (Array.isArray(a)) return a; } catch (e) {} }
    return (S.posts || []).filter(function (p) { return p.kind === 'photo'; }).slice(0, 8).map(function (p) { return p.id; });
  }
  function setRing(a) { try { localStorage.setItem(RING_KEY, JSON.stringify(a)); } catch (e) {} }
  function inRing(id) { return ringIds().indexOf(id) > -1; }

  function ringCountWords(n) {
    var w = ['', 'صورة واحدة في الفلك', 'صورتين في الفلك', 'ثلاث صور في الفلك', 'أربع صور في الفلك',
      'خمس صور في الفلك', 'ست صور في الفلك', 'سبع صور في الفلك', 'تماني صور في الفلك',
      'تسع صور في الفلك', 'عشر صور في الفلك'];
    return n >= 1 && n <= 10 ? w[n] : ar(n) + ' صورة في الفلك';
  }

  function ringSheet(mode) {
    var all = (S.posts || []).filter(function (p) { return p.kind === 'photo'; });
    var list = mode === 'del' ? all.filter(function (p) { return inRing(p.id); }) : all;
    var title = mode === 'del' ? 'شيل صور' : 'ضيف صور';
    var box = openSheet('<h3 class="sh">' + title + '</h3><p class="shSub">' +
      (mode === 'del' ? 'دوس على الصورة تشيلها من الفلك.' : 'دوس على الصورة تنزلها في الفلك.') +
      '</p><div class="ringPick" id="ringPick"></div>');
    var g = box.querySelector('#ringPick');
    if (!list.length) { g.appendChild(el('div', 'shSub', mode === 'del' ? 'الفلك فاضي.' : 'لسه مفيش صور.')); return; }
    list.forEach(function (p) {
      var b = el('button', 'ringPick__i' + (inRing(p.id) ? ' on' : ''));
      b.type = 'button';
      var im = el('img'); im.alt = '';
      b.appendChild(im);
      sign(p.media_path).then(function (u) { if (u) im.src = u; });
      b.addEventListener('click', function () {
        var ids = ringIds(), i = ids.indexOf(p.id);
        if (i > -1) ids.splice(i, 1); else ids.push(p.id);
        setRing(ids);
        haptic(5);
        b.classList.toggle('on');
        startStars();
        if (mode === 'del' && !inRing(p.id)) b.remove();
      });
      g.appendChild(b);
    });
  }

  function bindRing() {
    var a = document.getElementById('ringAdd'), d = document.getElementById('ringDel');
    if (a && !a.dataset.b) { a.dataset.b = '1'; a.addEventListener('click', function () { haptic(6); ringSheet('add'); }); }
    if (d && !d.dataset.b) { d.dataset.b = '1'; d.addEventListener('click', function () { haptic(6); ringSheet('del'); }); }
    var big = document.getElementById('ringAddBig');
    if (big && !big.dataset.b) { big.dataset.b = '1'; big.addEventListener('click', function () { haptic(6); ringSheet('add'); }); }
  }

  async function startStars() {
    var c = document.getElementById('starsCanvas');
    if (!c) return;
    bindRing(); bindStarsTap();
    if (!starsScene) starsScene = Stars.make(c);
    starsScene.resize();
    var ids = ringIds();
    var photos = (S.posts || []).filter(function (p) { return p.kind === 'photo' && ids.indexOf(p.id) > -1; });
    var em = document.getElementById('starsEmpty');
    if (em) em.hidden = photos.length > 0;
    var meta = document.getElementById('starsMeta');
    if (meta) meta.innerHTML = photos.length ? '<i>' + ringCountWords(photos.length) + '</i>' : '';
    var out = [], refs = [];
    for (var i = 0; i < photos.length && i < 12; i++) {
      var u = await sign(photos[i].media_path);
      if (!u) continue;
      var im = new Image();
      im.src = u;
      out.push(im); refs.push(photos[i]);
    }
    starsRefs = refs;
    starsScene.setCards(out);
    starsScene.start();
  }
  function stopStars() { if (starsScene) starsScene.stop(); }

  var starsRefs = [];
  function bindStarsTap() {
    var c = document.getElementById('starsCanvas');
    if (!c || c.dataset.tap) return;
    c.dataset.tap = '1';
    c.addEventListener('pointerdown', function (ev) {
      if (!starsScene || !starsScene.state || !starsScene.state.hits) return;
      var r = c.getBoundingClientRect();
      var x = ev.clientX - r.left, y = ev.clientY - r.top;
      var hits = starsScene.state.hits, best = null, bd = 1e9;
      for (var i = 0; i < hits.length; i++) {
        var h = hits[i];
        if (Math.abs(x - h.x) > h.w * 0.75 || Math.abs(y - h.y) > h.h * 0.75) continue;
        var d = Math.abs(x - h.x) + Math.abs(y - h.y);
        if (d < bd) { bd = d; best = h; }
      }
      if (best && starsRefs[best.i]) { haptic(6); photoSheet(starsRefs[best.i], true); }
    });
  }

  /* one photo, its actions: open it, put it in the ring or take it out, delete it */
  function photoSheet(p, fromRing) {
    var on = inRing(p.id);
    var box = openSheet('<h3 class="sh">' + esc(p.caption || 'صورة') + '</h3>' +
      '<div class="phPrev"><img id="phPrev" alt=""></div>' +
      '<button class="btn" id="phRing" type="button">' + (on ? 'شيل من المدار' : 'أضف للمدار') + '</button>' +
      '<button class="btn btn--ghost" id="phView" type="button">اعرضها كبيرة</button>' +
      (fromRing ? '' : '<button class="btn btn--ghost phDel" id="phDel" type="button">امسح الصورة</button>'));
    var prev = box.querySelector('#phPrev');
    sign(p.media_path).then(function (u) { if (u) prev.src = u; });
    box.querySelector('#phView').addEventListener('click', function () {
      if (!prev.src) return;
      closeSheet();
      $('#viewerImg').src = prev.src; $('#viewerCap').textContent = p.caption || '';
      $('#viewer').hidden = false;
    });
    box.querySelector('#phRing').addEventListener('click', function () {
      var ids = ringIds(), i = ids.indexOf(p.id);
      if (i > -1) ids.splice(i, 1); else ids.push(p.id);
      setRing(ids);
      haptic(6);
      closeSheet();
      toast(i > -1 ? 'اتشالت من المدار' : 'بقت في المدار');
      if (S.tab === 'stars') startStars();
      if (S.tab === 'gallery') renderGallery();
    });
    var del = box.querySelector('#phDel');
    if (del) del.addEventListener('click', function () {
      armDelete(del, async function () {
        closeSheet();
        var ids = ringIds(), i = ids.indexOf(p.id);
        if (i > -1) { ids.splice(i, 1); setRing(ids); }
        await delPost(p);
        if (S.tab === 'stars') startStars();
      });
    });
  }

  /* ---------- orbit scene instances ---------- */
  var orbLock = null, orbScreen = null;
  function startLockOrb() {
    var c = document.getElementById('lockOrb');
    if (!c) return;
    if (!orbLock) orbLock = Orb.make(c, { transparent: true, cy: 0.9, soft: true });
    orbLock.repaint(); orbLock.start();
  }
  function stopLockOrb() { if (orbLock) orbLock.stop(); }
  function startOrbit() {
    var c = document.getElementById('orbitCanvas');
    if (!c) return;
    if (!orbScreen) orbScreen = Orb.make(c, {});
    orbScreen.repaint(); orbScreen.start();
  }
  function stopOrbit() { if (orbScreen) orbScreen.stop(); }
  function orbRefresh() {
    if (orbLock) orbLock.repaint();
    if (orbScreen) orbScreen.repaint();
  }

  function photoSettings() {
    var g = el('div', 'setGroup');
    g.innerHTML = '<div class="setGroup__h">' + ic('image', 16) + '<span>صورة الرئيسية</span></div><div class="phSet" id="phSet"></div>';
    var body = g.querySelector('#phSet');
    function mk(label, fn, danger) {
      var b = el('button', 'btn btn--ghost' + (danger ? ' phDel' : ''));
      b.type = 'button'; b.textContent = label;
      b.addEventListener('click', function () { haptic(6); fn(b); });
      body.appendChild(b);
    }
    mk('غيّر صورة الرئيسية', function () { pickCover(); });
    mk('تظبيط قص الصورة', function () { openCrop(); });
    mk('امسح صورة الرئيسية', function (b) { confirmCoverRemove(b); }, true);
    mk('اقفل الشاشة', function () { toLock(); });
    return g;
  }

  var swBuildVersion = 'v82';
  var swBuildFetchStarted = false;
  function siteBuildVersion() {
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      try {
        var src = new URL(scripts[i].src, location.href);
        if (/\/app\.js$/.test(src.pathname)) return src.searchParams.get('v') || '?';
      } catch (e) {}
    }
    return '?';
  }
  function buildStampText() { return 'Site ' + siteBuildVersion() + ' · SW ' + swBuildVersion; }
  function fetchSwBuildVersion() {
    if (swBuildFetchStarted) return;
    swBuildFetchStarted = true;
    var timedOut = false;
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () {
      timedOut = true;
      if (controller) controller.abort();
    }, 2500);
    fetch('./sw.js', { cache: 'no-store', signal: controller ? controller.signal : undefined }).then(function (r) {
      if (!r.ok) throw new Error('sw fetch failed');
      return r.text();
    }).then(function (text) {
      if (timedOut) return;
      var match = text.match(/var\s+CACHE\s*=\s*['"]semsemty-(v[0-9]+)['"]/);
      if (!match) return;
      swBuildVersion = match[1];
      var stamp = $('[data-build-stamp] .mini');
      if (stamp) stamp.textContent = buildStampText();
    }).catch(function () {}).finally(function () { clearTimeout(timer); });
  }

  function renderSettings() {
    fetchSwBuildVersion();
    var list = $('#settingsList'); list.innerHTML = '';
    list.className = 'setWrap';
    var posts = S.posts || [];
    statStrip('#setStats', [
      { v: ar(posts.filter(function (p) { return p.kind === 'photo'; }).length), t: 'صورة', on: true },
      { v: ar(posts.filter(function (p) { return p.kind === 'video'; }).length), t: 'فيديو' },
      { v: ar(posts.filter(function (p) { return p.kind === 'voice'; }).length), t: 'صوت' },
      { v: ar((S.dates || []).length), t: 'تاريخ' }
    ]);
    var strip = el('div', 'stTabs');
    STUDIO_TABS.forEach(function (t) {
      var b = el('button', (S.studioTab || 'themes') === t[0] ? 'on' : '', t[1]);
      b.type = 'button';
      b.addEventListener('click', function () {
        haptic(5); S.studioTab = t[0];
        if (t[0] !== 'themes' && S.preview) { S.preview = null; paintTheme(savedTheme()); }
        renderSettings();
      });
      strip.appendChild(b);
    });
    list.appendChild(photoSettings());
    list.appendChild(strip);
    var tab = S.studioTab || 'themes';
    if (tab === 'themes') studioThemes(list);
    else if (tab === 'motion') studioMotion(list);
    else if (tab === 'fx') studioFx(list);
    else if (tab === 'sound') studioSound(list);
    else settingsGeneral(list);
  }

  function settingsGeneral(list) {
    var hasCover = !!(S.space && S.space.cover_path);
    var posts = S.posts || [];
    var photos = posts.filter(function (p) { return p.kind === 'photo'; }).length;
    var vids = posts.filter(function (p) { return p.kind === 'video'; }).length;
    var voices = posts.filter(function (p) { return p.kind === 'voice'; }).length;
    var other = (S.members || []).filter(function (m) { return m.user_id !== S.me; })[0];


    var g1 = setGroupWrap('user', 'حسابي');
    g1.card.appendChild(setRow('صورتي', 'تظهر جنب اسمك في التطبيق', [
      { t: 'غيّر', fn: function () { $('#fileAvatar').click(); } }
    ]));
    g1.card.appendChild(setRow('اسمي', (S.member && S.member.display_name) || 'مش مكتوب', [
      { t: 'عدّل', fn: nameSheet }
    ]));
    if (!S.accountEmail) g1.card.appendChild(setRow('دخول لحساب', 'مرة واحدة على الجهاز ده', [
      { t: 'دخول', fn: accountSignInSheet }
    ]));
    var coverBtns = [{ t: hasCover ? 'غيّر' : 'ضيف', fn: pickCover }];
    if (hasCover) coverBtns.push({ t: 'شيل', danger: true, fn: removeCover });
    g1.card.appendChild(setRow('صورة المساحة', 'اللي فوق في أول الشاشة', coverBtns));
    list.appendChild(g1.g);

    var g2 = setGroupWrap('palette', 'المظهر');
    g2.card.appendChild(setSwitch('حديقتنا بالليل', 'تقدري تخليها نهار وقت ما تحبي', nightOn(), function () {
      localStorage.setItem('semsemty.night', nightOn() ? '0' : '1');
      renderSettings();
      if (S.tab === 'garden') renderGarden();
    }));
    list.appendChild(g2.g);

    var g4 = setGroupWrap('spark', 'المحتوى');
    g4.card.appendChild(setRow('الذكريات', 'ضيف أو عدّل أو امسح أي تاريخ', [{ t: 'افتح', fn: manageDates }]));
    g4.card.appendChild(setRow('الصور والفيديوهات', 'كلام على الصور ومسح', [{ t: 'افتح', fn: manageMedia }]));
    g4.card.appendChild(setRow('الصور المهمة', 'اختار الصور اللي ليها معنى خاص', [{ t: 'افتح', fn: function () { go('stars'); } }]));
    g4.card.appendChild(setRow('الرسائل', 'مسح رسالة من كلامنا', [{ t: 'افتح', fn: manageMessages }]));
    list.appendChild(g4.g);

    var g3 = setGroupWrap('lock', 'الخصوصية والأمان');
    g3.card.appendChild(setRow('كلمة السر', '٦ أرقام، تتغير وقت ما تحب', [{ t: 'غيّر', fn: pinSheet }]));
    g3.card.appendChild(setRow('البصمة', localStorage.getItem('semsemty.bio') ? 'مسجلة على الجهاز ده' : 'افتح ببصمتك بدل السر', [
      { t: localStorage.getItem('semsemty.bio') ? 'مسجلة' : 'سجّل', fn: bioRegister }
    ]));
    g3.card.appendChild(setRow('اقفل التطبيق', 'هيرجع يطلب السر أو البصمة', [{ t: 'اقفل', fn: toLock }]));
    list.appendChild(g3.g);

    var g4 = setGroupWrap('bell', 'التنبيهات');
    g4.card.appendChild(setSwitch('تنبيهات جوه التطبيق', 'صوت وتنبيه لما يوصلك حاجة وهي مفتوحة', !!S.notif, function () {
      S.notif = !S.notif;
      localStorage.setItem('semsemty.notif', S.notif ? '1' : '0');
      renderSettings();
    }));
    list.appendChild(g4.g);

    var g5 = setGroupWrap('users', 'المساحة المشتركة');
    g5.card.appendChild(setRow('لينك جهازها', 'لينك واحد يربط موبايلها بالمساحة', [
      { t: 'طلّعه', fn: async function () {
          var p = await db.rpc('make_pair_link');
          if (p.error) return toast('مش قادر أعمل لينك');
          showPair(linkBase() + '#pair=' + p.data);
        } }
    ]));
    g5.card.appendChild(setValue('الطرف التاني', other && other.display_name ? 'مربوط بالمساحة' : 'لسه ما دخلش',
      other && other.display_name ? other.display_name : 'بانتظار'));
    g5.card.appendChild(setValue('أعضاء المساحة', 'حاجتكم محفوظة ومربوطة بالحسابين بس', ar((S.members || []).length)));
    list.appendChild(g5.g);

    var g6 = setGroupWrap('db', 'التخزين');
    g6.card.appendChild(setValue('الصور', 'كل اللي رفعتوه', ar(photos)));
    g6.card.appendChild(setValue('الفيديوهات', 'مقاطع قصيرة بينّا', ar(vids)));
    g6.card.appendChild(setValue('الرسايل الصوتية', 'بصوتكم انتو الاتنين', ar(voices)));
    g6.card.appendChild(setValue('الألبومات والزرع', 'حاجات المساحة كلها', ar((S.albums || []).length) + ' · ' + ar((S.garden || []).length)));
    var est = setValue('كاش التطبيق', 'الملفات المحفوظة على الجهاز', '…');
    var estMini = est.querySelector('.mini');
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then(function (e) {
        var mb = ((e.usage || 0) / 1048576);
        if (estMini) estMini.textContent = (mb < 0.1 ? 'أقل من ٠٫١' : ar(Math.round(mb * 10) / 10)) + ' م.ب';
      }).catch(function () { if (estMini) estMini.textContent = '—'; });
    } else if (estMini) estMini.textContent = '—';
    g6.card.appendChild(est);
    g6.card.appendChild(setRow('نضّف الكاش', 'بيمسح نسخة الملفات القديمة من الجهاز', [
      { t: 'نضّف', fn: function () {
          if (!window.caches) return toast('مفيش كاش');
          caches.keys().then(function (ks) {
            return Promise.all(ks.map(function (k) { return caches.delete(k); }));
          }).then(function () { toast('اتنضف، هيتحدث لوحده'); });
        } }
    ]));
    list.appendChild(g6.g);
    var buildStamp = setValue('إصدار الموقع', 'للتأكد من التحديث', buildStampText());
    buildStamp.setAttribute('data-build-stamp', '');
    list.appendChild(buildStamp);
  }

  function setRow(title, sub, btns) {
    var row = el('div', 'setRow');
    var l = el('div', 'setRow__l');
    l.appendChild(el('b', null, title));
    l.appendChild(el('span', null, sub));
    row.appendChild(l);
    if (btns && btns.length) {
      var b = el('div', 'setRow__b');
      btns.forEach(function (o) {
        var btn = el('button', 'mini' + (o.danger ? ' mini--danger' : ''), o.t); btn.type = 'button';
        btn.addEventListener('click', function () { haptic(6); o.fn(); });
        b.appendChild(btn);
      });
      row.appendChild(b);
    }
    return row;
  }

  function nameSheet() {
    var box = openSheet(
      '<p class="sheet__t">اسمك</p>' +
      '<div class="fld"><span>الاسم اللي يظهر لطرفك</span><input id="nmIn" maxlength="20" value="' + esc((S.member && S.member.display_name) || '') + '"></div>' +
      '<button class="btn" id="nmSave" type="button">احفظ</button>' +
      '<button class="btn btn--ghost" id="nmCancel" type="button">إلغاء</button>'
    );
    box.querySelector('#nmCancel').addEventListener('click', closeSheet);
    box.querySelector('#nmSave').addEventListener('click', async function () {
      var v = box.querySelector('#nmIn').value.trim();
      var r = await db.from('members').update({ display_name: v }).eq('space_id', S.space.space_id).eq('user_id', S.me);
      if (r.error) return toast('مش قادر أحفظ');
      await loadMembers(); closeSheet(); renderTop(); renderSettings(); toast('اتحفظ');
    });
  }

  function pinSheet() {
    var box = openSheet(
      '<p class="sheet__t">كلمة السر</p>' +
      '<div class="fld"><span>السر الحالي</span><input id="oldPin" inputmode="numeric" maxlength="12" type="password"></div>' +
      '<div class="fld"><span>السر الجديد</span><input id="newPin" inputmode="numeric" maxlength="12" type="password"></div>' +
      '<button class="btn" id="savePin" type="button">احفظ</button>' +
      '<button class="btn btn--ghost" id="pinCancel" type="button">إلغاء</button>'
    );
    box.querySelector('#pinCancel').addEventListener('click', closeSheet);
    box.querySelector('#savePin').addEventListener('click', function () {
      var o = box.querySelector('#oldPin').value, n = box.querySelector('#newPin').value;
      if (o !== pinGet()) return toast('السر الحالي مش مظبوط');
      if (n.length < 4) return toast('خليه ٤ أرقام على الأقل');
      pinSet(n); closeSheet(); toast('اتغيرت'); blip(880, .2);
    });
  }

  function applyAccent(k) {
    var map = { a: '#a855f7', b: '#8b5cf6', c: '#d946ef', d: '#6366f1' };
    document.documentElement.style.setProperty('--accent', map[k] || map.a);
    document.documentElement.style.setProperty('--pur2', map[k] || map.a);
    localStorage.setItem('semsemty.accent', k);
  }

  /* ================= helpers ================= */
  function openSheet(html) {
    var box = $('#sheetBox'); box.innerHTML = html; $('#sheet').hidden = false;
    $('#sheet').addEventListener('click', function (e) { if (e.target.id === 'sheet') closeSheet(); }, { once: true });
    return box;
  }
  function closeSheet() { $('#sheet').hidden = true; $('#sheetBox').innerHTML = ''; }

  var tt = null;
  function toast(m) {
    var t = $('#toast'), s = $('#toastTxt');
    if (s) s.textContent = m; else t.textContent = m;
    t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function copy(txt, msg) {
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast(msg); }, function () { toast(txt); });
    else toast(txt);
  }

  function armDelete(btn, fn) {
    if (btn.getAttribute('data-armed') === '1') { fn(); return; }
    btn.setAttribute('data-armed', '1');
    var old = btn.textContent; btn.textContent = 'متأكد؟';
    setTimeout(function () { btn.removeAttribute('data-armed'); btn.textContent = old; }, 4000);
  }

  function when(iso) {
    try {
      var d = new Date(iso), now = new Date();
      var diff = (now - d) / 60000;
      if (diff < 1) return 'دلوقتي';
      if (diff < 60) return 'من ' + ar(Math.floor(diff)) + ' دقيقة';
      if (diff < 1440) return 'من ' + ar(Math.floor(diff / 60)) + ' ساعة';
      if (diff < 43200) return 'من ' + ar(Math.floor(diff / 1440)) + ' يوم';
      return fmt(d);
    } catch (e) { return ''; }
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function haptic(p) {
    try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {}
    try { playSnd('ui'); } catch (e) {}
  }

  function ext(t) {
    t = String(t || '');
    if (t.indexOf('image/jpeg') >= 0) return 'jpg';
    if (t.indexOf('image/png') >= 0) return 'png';
    if (t.indexOf('image/webp') >= 0) return 'webp';
    if (t.indexOf('video/mp4') >= 0) return 'mp4';
    if (t.indexOf('video/quicktime') >= 0) return 'mov';
    if (t.indexOf('audio/webm') >= 0) return 'webm';
    if (t.indexOf('audio/mp4') >= 0) return 'm4a';
    return 'bin';
  }

  function shrink(file, max, q) {
    return new Promise(function (resolve, reject) {
      if (!/^image\//.test(file.type)) return resolve({ blob: file, type: file.type });
      var img = new Image();
      img.onload = function () {
        var w = img.width, h = img.height, s = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.round(w * s); c.height = Math.round(h * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { b ? resolve({ blob: b, type: 'image/jpeg' }) : reject(new Error('no blob')); }, 'image/jpeg', q);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  var actx = null;
  function ctx() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function blip(freq, dur, vol) {
    var a = ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.value = freq || 660;
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.exponentialRampToValueAtTime(vol == null ? 0.14 : vol, a.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + (dur || 0.16));
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + (dur || 0.18));
  }

  /* ---------- particles (CSS dots: no per-frame canvas work) ---------- */
  function paintParticles() {
    var host = document.querySelector('.dust');
    if (!host) { host = document.createElement('div'); host.className = 'dust'; document.body.appendChild(host); }
    if (host.childElementCount) return;
    var n = window.innerWidth < 480 ? 9 : 13;
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i');
      var dur = 16 + Math.random() * 20;
      d.style.left = (Math.random() * 100).toFixed(1) + '%';
      d.style.top = (92 + Math.random() * 24).toFixed(1) + '%';
      d.style.opacity = (0.22 + Math.random() * 0.4).toFixed(2);
      d.style.animationDuration = dur.toFixed(1) + 's';
      d.style.animationDelay = (-Math.random() * dur).toFixed(1) + 's';
      host.appendChild(d);
    }
  }

  /* ================= pass 2: quick actions, moods, timeline, garden, pet ================= */
  var MOODS = [['love', 'مبسوط أوي'], ['happy', 'مبسوط'], ['sad', 'وحشاني'], ['sleep', 'تعبان'],
    ['angry', 'متنرفز'], ['sick', 'مش تمام'], ['party', 'فرحان'], ['calm', 'عايز أتكلم']];

  var ACT = {
    miss: { i: 'heart', t: 'وحشتني', me: 'قلت وحشتني' },
    hug: { i: 'hug', t: 'حضن', me: 'بعتّ حضن' },
    plant: { i: 'sprout', t: 'زرع جديد', me: 'زرعت حاجة' },
    feed: { i: 'candy', t: 'أكل سمسم', me: 'أكلت سمسم' },
    play: { i: 'ball', t: 'لعب مع سمسم', me: 'لاعبت سمسم' },
    pat: { i: 'heartline', t: 'دلع سمسم', me: 'دلّعت سمسم' }
  };

  /* ---------- icons (drawn, not emoji) ---------- */
  var IC = {
    heart: '<path d="M12 20.3C7.4 17 4 14.1 4 10.6 4 8 6 6.1 8.5 6.1c1.5 0 2.8.7 3.5 1.9.7-1.2 2-1.9 3.5-1.9C18 6.1 20 8 20 10.6c0 3.5-3.4 6.4-8 9.7Z" fill="currentColor" stroke="none"/>',
    heartline: '<path d="M12 19.6C8 16.7 5 14.2 5 11.2 5 9.1 6.6 7.6 8.6 7.6c1.3 0 2.4.6 3.4 1.8 1-1.2 2.1-1.8 3.4-1.8 2 0 3.6 1.5 3.6 3.6 0 3-3 5.5-7 8.4Z"/>',
    hug: '<circle cx="8.4" cy="9" r="2.4"/><circle cx="15.6" cy="9" r="2.4"/><path d="M3.4 19.2c0-3 2.2-5 5-5h7.2c2.8 0 5 2 5 5"/><path d="M8.6 12.6c1 1 2.1 1.5 3.4 1.5s2.4-.5 3.4-1.5"/>',
    sprout: '<path d="M12 20v-7.4"/><path d="M12 13.2c-3.1 0-4.8-1.9-4.8-4.8 3.1 0 4.8 1.9 4.8 4.8Z"/><path d="M12 11.4c0-2.5 1.7-4.3 4.3-4.3 0 2.5-1.7 4.3-4.3 4.3Z"/><path d="M8.4 20h7.2"/>',
    candy: '<path d="M3.6 11.4h16.8"/><path d="M5 11.4 6.4 18a2.4 2.4 0 0 0 2.4 2h6.4a2.4 2.4 0 0 0 2.4-2L19 11.4"/><path d="M9.6 8.4c0-1.6 1.1-2.6 2.4-2.6s2.4 1 2.4 2.6"/>',
    ball: '<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4c3 2.4 3 14.8 0 17.2M3.6 9.4c3.6 1.6 13.2 1.6 16.8 0"/>',
    palette: '<path d="M12 3.6c-4.7 0-8.4 3.5-8.4 8s3.4 8.4 7.4 8.4c1.5 0 2.2-.9 2.2-1.9 0-.8-.5-1.2-.5-1.9 0-1 .8-1.7 1.9-1.7h1.2c2.4 0 4.2-1.6 4.2-4 0-3.9-3.6-6.9-8-6.9Z"/><circle cx="8.6" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="8.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.4" cy="10" r="1.1" fill="currentColor" stroke="none"/>',
    camera: '<rect x="3" y="6.4" width="18" height="13" rx="2.6"/><circle cx="12" cy="13" r="3.4"/><path d="M8.6 6.4 9.8 4h4.4l1.2 2.4"/>',
    film: '<rect x="3" y="5.6" width="18" height="12.8" rx="2.4"/><path d="M8 5.6v12.8M16 5.6v12.8M3 12h18"/>',
    mic: '<rect x="9.2" y="3.4" width="5.6" height="10" rx="2.8"/><path d="M6 11.6c0 3.3 2.7 6 6 6s6-2.7 6-6"/><path d="M12 17.6V21"/>',
    spark: '<path d="M12 4.2 13.7 9 18.5 10.7 13.7 12.4 12 17.2 10.3 12.4 5.5 10.7 10.3 9Z"/>',
    user: '<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20c0-3.6 3.2-5.8 7.2-5.8s7.2 2.2 7.2 5.8"/>',
    lock: '<rect x="4.6" y="10.4" width="14.8" height="9.6" rx="2.6"/><path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6"/>',
    bell: '<path d="M6.4 16.6V11a5.6 5.6 0 0 1 11.2 0v5.6l1.6 2.2H4.8Z"/><path d="M10 20.2a2.2 2.2 0 0 0 4 0"/>',
    users: '<circle cx="9" cy="8.8" r="3.2"/><path d="M3.4 19.4c0-3.2 2.6-5 5.6-5s5.6 1.8 5.6 5"/><path d="M15.6 6.4a3 3 0 0 1 0 5.6M17.4 14.8c2 .6 3.4 2.2 3.4 4.6"/>',
    moon: '<path d="M19.6 14.4A7.8 7.8 0 0 1 9.6 4.4a7.8 7.8 0 1 0 10 10Z"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M4.4 12H2.2M21.8 12h-2.2M5.6 5.6 7.2 7.2M16.8 16.8l1.6 1.6M18.4 5.6 16.8 7.2M7.2 16.8 5.6 18.4"/>',
    image: '<rect x="3.4" y="4.8" width="17.2" height="14.4" rx="2.8"/><circle cx="8.6" cy="10" r="1.7"/><path d="m4.4 17.4 5.2-4.6 3.6 3.2 3-2.6 4.6 4"/>',
    play: '<path d="M8.4 5.2 18.6 12 8.4 18.8Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8.6 5.4v13.2M15.4 5.4v13.2" stroke-width="3"/>',
    trash: '<path d="M9.2 3.4h5.6l.9 1.9h4.1v2H4.2v-2h4.1Z"/><path d="M6.2 8.6h11.6L16.7 20H7.3Z"/>',
    key: '<circle cx="8.6" cy="15.4" r="3.4"/><path d="m11 13 8.4-8.4M16.6 7.4l2.2 2.2M14.2 9.8l2 2"/>',
    chart: '<path d="M4.4 19.6h15.2"/><path d="M7.6 19.6v-5.2M12 19.6V8.4M16.4 19.6v-8"/>',
    star: '<path d="M12 3.8l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 17.2 6.7 20l1.1-5.9L3.5 10l5.9-.8Z"/>',
    flower: '<circle cx="12" cy="9" r="3"/><path d="M12 6c0-2 1.4-3.2 3-3.2 0 2-1.4 3.2-3 3.2ZM12 6c0-2-1.4-3.2-3-3.2 0 2 1.4 3.2 3 3.2ZM15 9c2 0 3.2 1.4 3.2 3-2 0-3.2-1.4-3.2-3ZM9 9c-2 0-3.2 1.4-3.2 3 2 0 3.2-1.4 3.2-3Z"/><path d="M12 15.4V21"/><path d="M9 18.4h6"/>',
    tree: '<path d="M12 21v-5.4"/><path d="M12 15.6 7.4 12h9.2Z"/><path d="M12 11.4 6.8 7.6h10.4Z"/><path d="M12 7.2 8.4 4.2h7.2Z"/>',
    chev: '<path d="M9.6 5.6 16 12l-6.4 6.4"/>',
    plus: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    drop: '<path d="M12 3.6c3.4 3.6 5.6 6.4 5.6 9.4A5.6 5.6 0 0 1 6.4 13c0-3 2.2-5.8 5.6-9.4Z"/>',
    sound: '<path d="M4.6 9.4h3L12 5.6v12.8L7.6 14.6h-3Z"/><path d="M15.6 9.4a4 4 0 0 1 0 5.2M18.2 7a7.6 7.6 0 0 1 0 10"/>',
    mute: '<path d="M4.6 9.4h3L12 5.6v12.8L7.6 14.6h-3Z"/><path d="m16.2 9.8 4.2 4.4M20.4 9.8l-4.2 4.4"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.2 2"/>',
    db: '<ellipse cx="12" cy="6.4" rx="7.4" ry="3"/><path d="M4.6 6.4v11.2c0 1.7 3.3 3 7.4 3s7.4-1.3 7.4-3V6.4"/><path d="M4.6 12c0 1.7 3.3 3 7.4 3s7.4-1.3 7.4-3"/>'
  };
  function ic(n, sz) {
    var d = IC[n] || IC.spark;
    var s2 = sz || 20;
    return '<svg class="ic" viewBox="0 0 24 24" width="' + s2 + '" height="' + s2 + '" aria-hidden="true">' + d + '</svg>';
  }
  function face(kind, sz) {
    var s2 = sz || 22;
    var eye = '<circle cx="9" cy="9.9" r="1.45" fill="currentColor" stroke="none"/><circle cx="15" cy="9.9" r="1.45" fill="currentColor" stroke="none"/>';
    var mouths = {
      happy: '<path d="M8.4 13.8c.9 1.7 2.1 2.6 3.6 2.6s2.7-.9 3.6-2.6"/>',
      love: '<path d="M8.4 14.2c.9 1.6 2.1 2.4 3.6 2.4s2.7-.8 3.6-2.4"/>',
      sad: '<path d="M8.6 16.6c.9-1.6 2.1-2.4 3.4-2.4s2.5.8 3.4 2.4"/>',
      sleep: '<path d="M9.4 14.8h5.2"/>',
      angry: '<path d="M8.6 16.8c.9-1.5 2.1-2.2 3.4-2.2s2.5.7 3.4 2.2"/>',
      sick: '<path d="M9 15.2c1 .9 2 1.3 3 1.3s2-.4 3-1.3"/>',
      party: '<path d="M8.4 14c.9 1.8 2.1 2.7 3.6 2.7s2.7-.9 3.6-2.7"/>',
      calm: '<path d="M9.2 14.8h5.6"/>'
    };
    var m = mouths[kind] || mouths.calm;
    var extra = '';
    if (kind === 'angry') extra = '<path d="M7 7.4 10 8.6M17 7.4 14 8.6"/>';
    if (kind === 'sleep') extra = '<path d="M7.2 10.2c.6-.9 1.6-.9 2.2 0M14.6 10.2c.6-.9 1.6-.9 2.2 0"/>';
    if (kind === 'sick') extra = '<path d="M6.8 6.6 8.4 8.2M17.2 6.6 15.6 8.2"/>';
    if (kind === 'party') extra = '<path d="M18.6 4.2 19.4 6l1.8.8-1.8.8-.8 1.8-.8-1.8L16 6.8l1.8-.8Z" fill="currentColor" stroke="none"/>';
    return '<svg class="ic" viewBox="0 0 24 24" width="' + s2 + '" height="' + s2 + '" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/>' +
      ((kind === 'sleep' || kind === 'sick') ? '' : eye) + extra + m + '</svg>';
  }
  function faceOrText(key, sz) {
    if (key && MOODS.some(function (m) { return m[0] === key; })) return face(key, sz);
    if (key && /^[\u0600-\uFFFF]$/.test(key) && key.length <= 3) return '<span class="emic">' + esc(key) + '</span>';
    return face('happy', sz);
  }
  function paintIcons(root) {
    $$('[data-ic]', root || document).forEach(function (n) {
      if (n.getAttribute('data-done') === '1') return;
      n.innerHTML = ic(n.getAttribute('data-ic'), Number(n.getAttribute('data-sz')) || 22);
      n.setAttribute('data-done', '1');
    });
  }

  function bindPass2() {
    paintIcons();
    var bm = $('#btnMiss'), bh = $('#btnHug'), bmo = $('#btnMood');
    if (bm) bm.addEventListener('click', function () {
      haptic(12); bump(bm);
      showMoment(ic('heart', 66), 'وحشتيني', 'بعتها لقلبها، وهتلاقيها مستنياك أول ما تفتح', 'قافل');
      logActivity('miss'); blip(780, .14);
    });
    if (bh) bh.addEventListener('click', function () {
      haptic(12); bump(bh);
      showMoment(ic('hug', 66), 'خد حضن', 'حضن كبير يدفّي قلبك النهاردة', 'قافل');
      logActivity('hug'); blip(620, .18);
    });
    if (bmo) bmo.addEventListener('click', function () { haptic(8); bump(bmo); moodSheet(); });

    var bp = $('#btnPlant'); if (bp) bp.addEventListener('click', function () { haptic(8); plantSheet(); });

    $$('#gardenTabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        haptic(6);
        $$('#gardenTabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
        var g = b.getAttribute('data-g');
        $('#gardenView').hidden = g !== 'garden';
        $('#petView').hidden = g !== 'pet';
        var bp2 = $('#btnPlant');
        if (bp2) bp2.hidden = g !== 'garden';
        var gt = $('#gardenTitle');
        if (gt) gt.textContent = g === 'pet' ? ('بيت ' + (((S.pet && S.pet.name) || 'سمسم'))) : 'حديقة الحب';
        if (g === 'pet') renderPet();
      });
    });

    $$('#petActions [data-pet]').forEach(function (b) {
      b.addEventListener('click', function () { petDo(b.getAttribute('data-pet'), b); });
    });

    var mt = $('#moment');
    if (mt) mt.addEventListener('click', function () { mt.hidden = true; });
  }

  function bump(n) { n.classList.add('hit'); setTimeout(function () { n.classList.remove('hit'); }, 440); }

  /* ---------- loaders ---------- */
  async function loadActivity() {
    if (!S.space) return;
    var r = await db.from('activity').select('*').eq('space_id', S.space.space_id)
      .order('created_at', { ascending: false }).limit(40);
    S.activity = r.data || [];
  }
  async function loadStatuses() {
    if (!S.space) return;
    var r = await db.from('statuses').select('*').eq('space_id', S.space.space_id);
    S.statuses = r.data || [];
  }
  async function loadGarden() {
    if (!S.space) return;
    var r = await db.from('garden').select('*').eq('space_id', S.space.space_id).order('created_at', { ascending: true });
    S.garden = r.data || [];
  }
  async function loadPet() {
    if (!S.space) return;
    var r = await db.from('pets').select('*').eq('space_id', S.space.space_id);
    S.pet = (r.data && r.data[0]) || null;
  }

  async function logActivity(kind, note) {
    if (!S.space || !S.me) return;
    var r = await db.from('activity').insert({ space_id: S.space.space_id, actor: S.me, kind: kind, note: note || null }).select().single();
    if (r.error) { toast('مش قادر أسجّلها دلوقتي'); return; }
    if (r.data) {
      if (!S.activity) S.activity = [];
      if (!S.activity.some(function (a) { return a.id === r.data.id; })) S.activity.push(r.data);
      seenAct[r.data.id] = 1;
    }
    if (S.tab === 'home') renderTimeline();
    saveSnap();
    loadActivity().then(function () { if (S.tab === 'home') renderTimeline(); });
  }

  /* ---------- moment overlay ---------- */
  var momentT = null;
  function showMoment(svg, title, sub, btn) {
    var m = $('#moment'), box = $('#momentInner');
    if (!m || !box) return;
    box.innerHTML = '<div class="moment__ic">' + svg + '</div>' +
      '<div class="moment__t">' + esc(title) + '</div>' +
      '<div class="moment__s">' + esc(sub || '') + '</div>' +
      '<button class="btn" type="button" id="momentOk">' + esc(btn || 'تمام') + '</button>';
    m.hidden = false;
    var ok = box.querySelector('#momentOk');
    if (ok) ok.addEventListener('click', function () { m.hidden = true; });
    clearTimeout(momentT);
    momentT = setTimeout(function () { m.hidden = true; }, 3400);
  }

  /* ---------- moods ---------- */
  function moodSheet() {
    var box = openSheet('<h3 class="sh">إيه حالك دلوقتي؟</h3><div class="moods" id="moodGrid"></div>');
    var g = box.querySelector('#moodGrid');
    MOODS.forEach(function (m) {
      var b = el('button', 'mood'); b.type = 'button';
      b.innerHTML = '<i>' + face(m[0], 24) + '</i><span>' + esc(m[1]) + '</span>';
      b.addEventListener('click', function () { closeSheet(); setStatus(m[0], m[1]); });
      g.appendChild(b);
    });
  }

  async function setStatus(emoji, label) {
    var r = await db.from('statuses').upsert({
      space_id: S.space.space_id, user_id: S.me, emoji: emoji, label: label, updated_at: new Date().toISOString()
    }, { onConflict: 'space_id,user_id' });
    if (r.error) { toast('مش قادر أحفظ حالتك'); return; }
    await loadStatuses();
    renderStatusRow(); renderMoodButton();
    toast('حالتك بانت عندها');
    blip(700, .12);
  }

  function renderMoodButton() {
    var mine = (S.statuses || []).filter(function (s) { return s.user_id === S.me; })[0];
    var mIc = $('#moodIc'), lb = $('#moodLbl');
    if (mIc) { mIc.innerHTML = faceOrText(mine ? mine.emoji : 'happy', 22); }
    if (lb) lb.textContent = mine ? mine.label : 'إيه حالك؟';
  }

  function memberName(uid) {
    if (uid === S.me) return 'إنت';
    var m = (S.members || []).filter(function (x) { return x.user_id === uid; })[0];
    return (m && m.display_name) ? m.display_name : 'حبيبتك';
  }

  function renderStatusRow() {
    var row = $('#statusRow'); if (!row) return;
    row.innerHTML = '';
    var rows = (S.statuses || []).slice().sort(function (a, b) { return a.user_id === S.me ? -1 : 1; });
    rows.forEach(function (s) {
      var c = el('div', 'status');
      c.innerHTML = '<i>' + faceOrText(s.emoji, 18) + '</i><b>' + esc(memberName(s.user_id)) + '</b><span>' + esc(s.label) + '</span>';
      row.appendChild(c);
    });
    if (!rows.length) {
      var e = el('div', 'status status--empty');
      e.innerHTML = '<i>' + face('happy', 18) + '</i><span>لسه محدش قال حاله النهارده</span>' +
        '<b class="status__cta">قول حالتك</b>';
      e.addEventListener('click', function () { var b = $('#btnMood'); if (b) b.click(); });
      row.appendChild(e);
    }
  }

  /* ---------- timeline ---------- */
  function renderTimeline() {
    var box = $('#timeline'); if (!box) return;
    box.innerHTML = '';
    var rows = [];
    (S.activity || []).forEach(function (a) {
      var m = ACT[a.kind] || { i: 'spark', t: a.kind, me: a.kind };
      rows.push({ at: a.created_at, ic: m.i, t: memberName(a.actor) + ' · ' + (a.actor === S.me ? m.me : m.t) + (a.note ? ': ' + a.note : ''), go: null });
    });
    (S.posts || []).forEach(function (p) {
      if (p.kind === 'photo' || p.kind === 'video') {
        rows.push({ at: p.created_at, ic: p.kind === 'video' ? 'film' : 'camera',
          t: memberName(p.author_id) + ' · ' + (p.author_id === S.me ? 'ضفت ' : '') + (p.kind === 'video' ? 'فيديو' : 'صورة') + (p.caption ? ': ' + p.caption : ''), go: 'gallery' });
      } else if (p.kind === 'voice') {
        rows.push({ at: p.created_at, ic: 'mic', t: memberName(p.author_id) + ' · ' + (p.author_id === S.me ? 'بعتّ ' : '') + 'رسالة صوتية', go: 'voice' });
      }
    });
    rows.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    if (!rows.length) {
      var e = el('div', 'tl');
      e.innerHTML = '<div class="tl__ic">' + ic('spark', 17) + '</div><div class="tl__t">لسه مفيش حاجة هنا، ابدأ بحاجة صغيرة</div>';
      box.appendChild(e);
      return;
    }
    rows.slice(0, 14).forEach(function (r) {
      var d = el('div', 'tl');
      d.innerHTML = '<div class="tl__ic">' + ic(r.ic, 17) + '</div><div class="tl__t">' + esc(r.t) + '</div><div class="tl__w">' + esc(when(r.at)) + '</div>';
      if (r.go) d.addEventListener('click', function () { go(r.go); });
      box.appendChild(d);
    });
  }

  /* ---------- garden ---------- */
  function plantSvg(kind, hue, w) {
    var h = hue || 280;
    var uid = 'p' + Math.floor(Math.random() * 1e6);
    if (kind === 'tree') {
      return '<svg width="' + w + '" height="' + Math.round(w * 1.35) + '" viewBox="0 0 80 108">' +
        '<defs><linearGradient id="' + uid + 't" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="hsl(' + h + ',30%,28%)"/><stop offset="55%" stop-color="hsl(' + h + ',32%,44%)"/><stop offset="100%" stop-color="hsl(' + h + ',30%,26%)"/></linearGradient>' +
        '<radialGradient id="' + uid + 'a" cx="38%" cy="26%" r="72%"><stop offset="0" stop-color="hsl(' + h + ',78%,72%)"/><stop offset="60%" stop-color="hsl(' + h + ',62%,50%)"/><stop offset="100%" stop-color="hsl(' + h + ',58%,32%)"/></radialGradient>' +
        '<radialGradient id="' + uid + 'b" cx="40%" cy="28%" r="70%"><stop offset="0" stop-color="hsl(' + h + ',70%,60%)"/><stop offset="100%" stop-color="hsl(' + h + ',60%,36%)"/></radialGradient></defs>' +
        '<ellipse cx="40" cy="106" rx="20" ry="3" fill="rgba(0,0,0,.4)"/>' +
        '<rect x="35" y="52" width="10" height="56" rx="5" fill="url(#' + uid + 't)"/>' +
        '<path d="M40 70c-8-2-13-8-13-15M40 62c7-2 12-7 12-13" stroke="hsl(' + h + ',30%,34%)" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="21" cy="56" r="15" fill="url(#' + uid + 'b)"/>' +
        '<circle cx="59" cy="56" r="15" fill="url(#' + uid + 'b)"/>' +
        '<circle cx="40" cy="44" r="22" fill="url(#' + uid + 'a)"/>' +
        '<circle cx="40" cy="26" r="15" fill="url(#' + uid + 'a)"/>' +
        '<circle cx="33" cy="22" r="5" fill="#fff" opacity=".28"/>' +
        '<circle cx="52" cy="40" r="2.4" fill="#fbe9ff" opacity=".75"/>' +
        '<circle cx="30" cy="52" r="2.2" fill="#fbe9ff" opacity=".65"/></svg>';
    }
    if (kind === 'star') {
      return '<svg width="' + w + '" height="' + Math.round(w * 1.5) + '" viewBox="0 0 60 90">' +
        '<defs><radialGradient id="' + uid + 's" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="100%" stop-color="hsl(' + h + ',92%,70%)" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="' + uid + 'st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(' + h + ',95%,88%)"/><stop offset="100%" stop-color="hsl(' + h + ',88%,62%)"/></linearGradient></defs>' +
        '<circle cx="30" cy="38" r="28" fill="url(#' + uid + 's)"/>' +
        '<path d="M30 90V52" stroke="hsl(' + h + ',50%,50%)" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M30 10 L36.5 31 L57 38 L36.5 45 L30 66 L23.5 45 L3 38 L23.5 31 Z" fill="url(#' + uid + 'st)"/>' +
        '<circle cx="30" cy="38" r="5" fill="#fff" opacity=".85"/></svg>';
    }
    if (kind === 'heart') {
      return '<svg width="' + w + '" height="' + Math.round(w * 1.55) + '" viewBox="0 0 60 96">' +
        '<defs><linearGradient id="' + uid + 'h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + h + ',95%,82%)"/><stop offset="55%" stop-color="hsl(' + h + ',88%,66%)"/><stop offset="100%" stop-color="hsl(' + h + ',80%,48%)"/></linearGradient></defs>' +
        '<path d="M30 96V44" stroke="hsl(' + h + ',50%,50%)" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M30 74C19 72 13 64 13 56C23 56 30 64 30 74Z" fill="hsl(' + h + ',46%,40%)"/>' +
        '<path d="M30 44 C18 30 8 24 8 16 C8 9 14 5 20 5 C25 5 29 8 30 12 C31 8 35 5 40 5 C46 5 52 9 52 16 C52 24 42 30 30 44 Z" fill="url(#' + uid + 'h)"/>' +
        '<path d="M22 13 C17 16 15 21 17 26" stroke="#fff" stroke-width="2.6" fill="none" opacity=".65" stroke-linecap="round"/></svg>';
    }
    var head = '<g>' +
      '<circle cx="30" cy="16" r="10" fill="hsl(' + h + ',90%,72%)"/>' +
      '<circle cx="17" cy="25" r="10" fill="hsl(' + h + ',88%,68%)"/>' +
      '<circle cx="43" cy="25" r="10" fill="hsl(' + h + ',88%,68%)"/>' +
      '<circle cx="22" cy="38" r="10" fill="hsl(' + h + ',86%,64%)"/>' +
      '<circle cx="38" cy="38" r="10" fill="hsl(' + h + ',86%,64%)"/>' +
      '<circle cx="30" cy="28" r="8.5" fill="hsl(' + h + ',96%,90%)"/>' +
      '<circle cx="27" cy="25" r="2.6" fill="#fff" opacity=".8"/>' +
      '</g>';
    return '<svg width="' + w + '" height="' + Math.round(w * 1.55) + '" viewBox="0 0 60 96">' +
      '<defs><linearGradient id="' + uid + 'f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="hsl(' + h + ',46%,34%)"/><stop offset="100%" stop-color="hsl(' + h + ',54%,58%)"/></linearGradient></defs>' +
      '<path d="M30 96V44" stroke="url(#' + uid + 'f)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M30 76C18 74 12 65 12 56C23 56 30 65 30 76Z" fill="hsl(' + h + ',48%,42%)"/>' +
      '<path d="M30 62C42 60 48 51 48 42C37 42 30 51 30 62Z" fill="hsl(' + h + ',48%,36%)"/>' +
      head + '</svg>';


  }

  function nightOn() { return localStorage.getItem('semsemty.night') !== '0'; }

  function treeSvg() {
    return '<svg viewBox="0 0 200 250" width="100%" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="tg3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f1449"/><stop offset="40%" stop-color="#5b2d80"/><stop offset="100%" stop-color="#210d33"/></linearGradient>' +
      '<radialGradient id="tgA" gradientUnits="userSpaceOnUse" cx="80" cy="96" r="98"><stop offset="0" stop-color="#b79bfb"/><stop offset="46%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#3b0f70"/></radialGradient>' +
      '<radialGradient id="tgC" gradientUnits="userSpaceOnUse" cx="78" cy="94" r="60"><stop offset="0" stop-color="#efe6ff" stop-opacity=".85"/><stop offset="70%" stop-color="#c4a2ff" stop-opacity=".35"/><stop offset="100%" stop-color="#c4a2ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="tg4" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#a855f7" stop-opacity=".26"/><stop offset="100%" stop-color="#a855f7" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="100" cy="150" rx="94" ry="88" fill="url(#tg4)"/>' +
      '<ellipse cx="100" cy="243" rx="40" ry="8" fill="rgba(0,0,0,.42)"/>' +
      '<path d="M92 245c0-30 1-52 1-74" stroke="url(#tg3)" stroke-width="18" stroke-linecap="round" fill="none"/>' +
      '<path d="M100 196c-10-7-17-16-20-27" stroke="#3a1b57" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M102 178c10-6 17-15 20-25" stroke="#3a1b57" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<g fill="url(#tgA)">' +
      '<ellipse cx="100" cy="158" rx="60" ry="30"/>' +
      '<ellipse cx="58" cy="150" rx="34" ry="24"/>' +
      '<ellipse cx="142" cy="150" rx="34" ry="24"/>' +
      '<ellipse cx="100" cy="132" rx="50" ry="28"/>' +
      '<ellipse cx="70" cy="124" rx="31" ry="23"/>' +
      '<ellipse cx="130" cy="124" rx="31" ry="23"/>' +
      '<ellipse cx="100" cy="106" rx="34" ry="24"/>' +
      '<ellipse cx="100" cy="90" rx="21" ry="16"/>' +
      '</g>' +
      '<g fill="#2a0f45" opacity=".28">' +
      '<ellipse cx="100" cy="176" rx="52" ry="14"/>' +
      '<ellipse cx="150" cy="158" rx="26" ry="12"/>' +
      '<ellipse cx="50" cy="158" rx="26" ry="12"/>' +
      '</g>' +
      '<path d="M52 126c8-22 26-38 48-44" stroke="#e9d5ff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".16"/>' +
      '<g fill="#c4a2ff" opacity=".30">' +
      '<ellipse cx="78" cy="104" rx="18" ry="12"/><ellipse cx="108" cy="96" rx="14" ry="10"/><ellipse cx="120" cy="116" rx="12" ry="9"/>' +
      '</g>' +
      '<path d="M56 132c6-16 20-30 40-38" stroke="#f0e4ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".22"/>' +
      '<circle cx="118" cy="118" r="3" fill="#fdf4ff" opacity=".5"/>' +
      '<circle cx="72" cy="142" r="2.6" fill="#fdf4ff" opacity=".38"/>' +
      '<circle cx="126" cy="146" r="2.4" fill="#fdf4ff" opacity=".32"/>' +
      '<circle cx="104" cy="88" r="2.2" fill="#fdf4ff" opacity=".45"/>' +
      '</svg>';
  }

  function flySvg() {
    return '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
      '<path d="M12 6.4c-1.6-3-6-4-6.6-.6-.5 3 3 5.2 6.6 6.6" fill="#f3e8ff" opacity=".95"/>' +
      '<path d="M12 6.4c1.6-3 6-4 6.6-.6.5 3-3 5.2-6.6 6.6" fill="#d8b4fe" opacity=".95"/>' +
      '<path d="M12 13.4c-1.4 2.6-4.6 3.4-5 .6-.4-2.4 2.6-4 5-4.8" fill="#c084fc" opacity=".9"/>' +
      '<path d="M12 13.4c1.4 2.6 4.6 3.4 5 .6.4-2.4-2.6-4-5-4.8" fill="#a855f7" opacity=".9"/>' +
      '<path d="M12 6.4v8" stroke="#3b1257" stroke-width="1.3" stroke-linecap="round"/></svg>';
  }

  /* ---------- garden: the living flower (canvas) ---------- */
  var G_CYCLE = 48;
  var gAnim = { raf: 0, audio: null, replay: 0, hits: [], cv: null, ctx: null, onResize: null, chip: null };

  function gardenStart() {
    var rows = (S.garden || []).map(function (row) {
      var d = row && row.created_at ? new Date(row.created_at) : null;
      return d && !isNaN(d.getTime()) ? d : null;
    }).filter(Boolean);
    rows.sort(function (a, b) { return a - b; });
    if (rows.length) return rows[0];
    if (S.space && S.space.created_at) {
      var spaceStart = new Date(S.space.created_at);
      if (!isNaN(spaceStart.getTime())) return spaceStart;
    }
    return null;
  }
  function gardenDays() {
    var s = gardenStart();
    return s ? Math.max(0, Math.floor((Date.now() - s.getTime()) / 86400000)) : 0;
  }
  function gsmooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function flowerPhase(day) {
    var p = (((day % G_CYCLE) + G_CYCLE) % G_CYCLE) / G_CYCLE;
    var grow = 0.42 + 0.58 * gsmooth(0.0, 0.24, p);
    var bloom = 0.68 + 0.24 * (0.5 + 0.5 * Math.sin((p * Math.PI * 2) - Math.PI / 2));
    var wilt = gsmooth(0.9, 1, p) * 0.18;
    var label = p < 0.16 ? 'بتكبر' : p < 0.9 ? 'مزهرة' : 'بتذبل';
    return { p: p, grow: grow, bloom: bloom, wilt: wilt, label: label };
  }

  function hslRgb(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return Math.round((r + m) * 255) + ',' + Math.round((g + m) * 255) + ',' + Math.round((b + m) * 255);
  }

  var G_SPR = {};
  function gsp(rgb) {
    var c = document.createElement('canvas'); c.width = c.height = 32;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(' + rgb + ',1)');
    g.addColorStop(.3, 'rgba(' + rgb + ',.6)');
    g.addColorStop(.62, 'rgba(' + rgb + ',.18)');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    return c;
  }
  function gpal(hue, night) {
    var k = hue + '|' + (night ? 'n' : 'd');
    if (G_SPR[k]) return G_SPR[k];
    var o = night
      ? { stem: gsp('126,245,208'), leaf: gsp('94,234,212'), petal: gsp(hslRgb(hue, 96, 62)), pink: gsp(hslRgb(hue + 12, 100, 78)), core: gsp('255,244,255') }
      : { stem: gsp('31,132,102'), leaf: gsp('24,110,84'), petal: gsp(hslRgb(hue, 84, 40)), pink: gsp(hslRgb(hue + 10, 88, 52)), core: gsp(hslRgb(hue, 74, 24)) };
    return (G_SPR[k] = o);
  }
  function gdot(ctx, spr, x, y, s, a) {
    if (a <= 0.01 || s <= 0.1) return;
    ctx.globalAlpha = a > 1 ? 1 : a;
    ctx.drawImage(spr, x - s, y - s, s * 2, s * 2);
  }

  /* one flower: stem, leaves, a bloom that opens ring by ring, and wilts */
  function drawFlower(ctx, sp, cx, baseY, h, ph, t, night, seed, small) {
    var grow = ph.grow, bloom = ph.bloom, wilt = ph.wilt;
    var HH = h * (0.2 + 0.8 * grow);
    if (HH < 3) return;
    var sway = (small ? 2.4 : 5) + (small ? 4 : 13) * grow;
    var topX = cx, topY = baseY - HH;
    var n = small ? 34 : 92, i, u, x, y;
    for (i = 0; i <= n; i++) {
      u = i / n;
      y = baseY - HH * u;
      x = cx + Math.sin(u * 2.1 + t * 0.85 + seed) * sway * u * u;
      gdot(ctx, sp.stem, x, y, (small ? 3 : 5.4) * (1 - u * 0.3), (night ? 0.92 : 0.95) * (0.55 + u * 0.45));
      if (u > 0.95) { topX = x; topY = y; }
    }
    var leafAt = [0.28, 0.48, 0.66];
    for (var L = 0; L < leafAt.length; L++) {
      var lu = leafAt[L];
      if (grow < lu - 0.02) continue;
      var ly = baseY - HH * lu;
      var lx = cx + Math.sin(lu * 2.1 + t * 0.85 + seed) * sway * lu * lu;
      var dir = L % 2 ? 1 : -1;
      var ll = (small ? 7 : 19) * (0.5 + grow * 0.7);
      for (var k = 0; k <= 9; k++) {
        var ku = k / 9;
        gdot(ctx, sp.leaf, lx + dir * ll * ku, ly - Math.sin(ku * Math.PI) * ll * 0.62 - ku * ll * 0.12,
          (small ? 2.2 : 3.6) * (1 - ku * 0.45), (night ? 0.62 : 0.85) * (1 - wilt * 0.7));
      }
    }
    {
      var fade = 1 - wilt;
      var br = (small ? 13 : 36) * bloom * (1 + wilt * 0.4);
      var rings = small ? 2 : 4, per = small ? 7 : 8, pts = small ? 3 : 6;
      for (var r = 0; r < rings; r++) {
        var rr = br * (0.34 + r * 0.3);
        var spr = r < rings - 1 ? sp.petal : sp.pink;
        for (var a = 0; a < per; a++) {
          var ang = (a / per) * Math.PI * 2 + r * 0.52 + seed * 0.7;
          var open = bloom * (1 + Math.sin(t * 1.1 + a + r) * 0.045);
          for (var q = 0; q < pts; q++) {
            var qu = pts > 1 ? q / (pts - 1) : 0;
            var rad = rr * (0.72 + qu * 0.48) * open;
            var wx = topX + Math.cos(ang) * rad * 1.18;
            var wy = topY - Math.sin(ang) * rad * 0.92;
            if (wilt > 0) {
              wy += wilt * (small ? 14 : 40) * (0.35 + qu * 1.1) * (0.6 + 0.4 * Math.sin(a + r));
              wx += wilt * Math.cos(ang) * (small ? 12 : 30) * qu;
            }
            gdot(ctx, spr, wx, wy, (small ? 2.8 : 5.2) * (1 - qu * 0.2) * (1 - wilt * 0.55), (night ? 0.88 : 0.92) * fade * (1 - qu * 0.22));
          }
        }
      }
      var coreN = small ? 5 : 11;
      for (var c2 = 0; c2 < coreN; c2++) {
        var ca = (c2 / coreN) * Math.PI * 2 + t * 0.5;
        gdot(ctx, sp.core, topX + Math.cos(ca) * br * 0.19, topY + Math.sin(ca) * br * 0.15,
          (small ? 3 : 5.4) * bloom * (1 - wilt * 0.4), (night ? 0.92 : 0.85) * fade);
      }
    }
  }

  function stopGarden() {
    if (gAnim.raf) { cancelAnimationFrame(gAnim.raf); gAnim.raf = 0; }
    if (gAnim.onResize && gAnim.cv) { window.removeEventListener('resize', gAnim.onResize); gAnim.onResize = null; }
    gardenMusic(false);
  }

  function startGarden(cv, list) {
    if (!cv) return;
    var ctx = cv.getContext('2d');
    var night = nightOn();
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = 0, H = 0;
    function size() {
      var r = cv.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    size();
    gAnim.cv = cv;
    gAnim.onResize = function () { size(); };
    window.addEventListener('resize', gAnim.onResize);
    var t0 = performance.now();
    var hits = gAnim.hits; hits.length = 0;

    function frame(now) {
      if (S.tab !== 'garden') { gAnim.raf = 0; return; }
      var t = (now - t0) / 1000;
      var ph = flowerPhase(gardenDays());
      if (gAnim.replay) {
        var rp = Math.min(1, (now - gAnim.replay) / 11000);
        ph = flowerPhase(rp * G_CYCLE);
        if (gAnim.chip) gAnim.chip.innerHTML = '<b>بتتعاد من الأول</b> · ' + ph.label;
        if (rp >= 1) { gAnim.replay = 0; paintChip(ph); }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = night ? 'lighter' : 'source-over';
      var baseY = H * 0.885;
      hits.length = 0;
      for (var pi = 0; pi < (list || []).length; pi++) {
        var p = list[pi];
        var px = W * Math.min(0.94, Math.max(0.06, Number(p.x) / 100));
        var py = H * (0.74 + (Math.min(100, Math.max(50, Number(p.y) || 80)) - 60) / 30 * 0.15);
        var spp = gpal(Number(p.hue) || 300, night);
        drawFlower(ctx, spp, px, py, H * 0.2, ph, t, night, pi * 1.9, true);
        hits.push({ x: px, y: py - H * 0.1, r: 24, item: p });
      }
      drawFlower(ctx, gpal(310, night), W * 0.5, baseY, H * 0.6, ph, t, night, 1.7, false);
      ctx.globalAlpha = 1;
      gAnim.raf = requestAnimationFrame(frame);
    }
    gAnim.raf = requestAnimationFrame(frame);

    function paintChip(ph) {
      if (!gAnim.chip) return;
      gAnim.chip.innerHTML = 'عمر الحديقة <b>' + ar(gardenDays()) + '</b> يوم · ' + ph.label;
    }
    paintChip(flowerPhase(gardenDays()));

    cv.addEventListener('pointerdown', function (ev) {
      var r = cv.getBoundingClientRect();
      var x = ev.clientX - r.left, y = ev.clientY - r.top;
      var best = null, bd = 1e9;
      for (var i = 0; i < hits.length; i++) {
        var d = Math.hypot(hits[i].x - x, hits[i].y - y);
        if (d < hits[i].r && d < bd) { bd = d; best = hits[i]; }
      }
      if (best) { haptic(6); plantSheet(best.item); return; }
      if (y > H * 0.16 && Math.abs(x - W * 0.5) < W * 0.3) {
        haptic(8); gAnim.replay = performance.now();
      }
    });
  }

  /* ---------- garden: ambient sound, off until asked ---------- */
  function gardenMusic(want) {
    var a = gAnim.audio;
    if (!want) {
      if (a && a.on) {
        a.on = false;
        try { a.master.gain.cancelScheduledValues(a.ac.currentTime); a.master.gain.linearRampToValueAtTime(0, a.ac.currentTime + 0.5); } catch (e) { }
      }
      return false;
    }
    if (!a) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      var ac = new AC();
      var master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      var filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 820; filt.Q.value = 0.7;
      filt.connect(master);
      var notes = [110, 146.83, 164.81, 220, 277.18];
      notes.forEach(function (f, i) {
        var o = ac.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine';
        o.frequency.value = f * (1 + (i - 2) * 0.0014);
        var g = ac.createGain(); g.gain.value = 0.2 / (i + 1.4);
        var lfo = ac.createOscillator(); lfo.frequency.value = 0.05 + i * 0.013;
        var lg = ac.createGain(); lg.gain.value = g.gain.value * 0.55;
        lfo.connect(lg); lg.connect(g.gain); lfo.start();
        o.connect(g); g.connect(filt); o.start();
      });
      var f2 = ac.createOscillator(); f2.frequency.value = 0.035;
      var f2g = ac.createGain(); f2g.gain.value = 260; f2.connect(f2g); f2g.connect(filt.frequency); f2.start();
      a = gAnim.audio = { ac: ac, master: master, on: false };
    }
    if (a.ac.state === 'suspended') a.ac.resume();
    a.on = true;
    a.master.gain.cancelScheduledValues(a.ac.currentTime);
    a.master.gain.linearRampToValueAtTime(0.2, a.ac.currentTime + 1.6);
    return true;
  }

  function renderGarden() {
    var st = $('#gardenStage'); if (!st) return;
    var pb = $('#btnPlant'); if (pb) pb.hidden = $('#petView') ? !$('#petView').hidden : false;
    var night = nightOn();
    st.className = 'garden' + (night ? '' : ' garden--day');
    st.innerHTML = '';

    st.appendChild(el('div', 'garden__sky'));
    st.appendChild(el('div', night ? 'garden__moon' : 'garden__sun'));

    if (night) {
      for (var i = 0; i < 16; i++) {
        var s = el('i', 'garden__star');
        s.style.top = (Math.random() * 46 + 3).toFixed(1) + '%';
        s.style.insetInlineStart = (Math.random() * 90 + 3).toFixed(1) + '%';
        s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
        st.appendChild(s);
      }
    }

    for (var f = 0; f < 3; f++) {
      var fly = el('div', 'garden__fly');
      fly.innerHTML = flySvg();
      fly.style.top = (16 + f * 13) + '%';
      fly.style.insetInlineStart = (18 + f * 26) + '%';
      fly.style.animationDelay = (f * 2.4).toFixed(1) + 's';
      st.appendChild(fly);
    }

    var hills = el('div', 'garden__hills');
    hills.appendChild(el('div', 'garden__hill garden__hill--far'));
    hills.appendChild(el('div', 'garden__hill garden__hill--near'));
    st.appendChild(hills);
    st.appendChild(el('div', 'garden__path'));

    var grass = el('div', 'garden__grass');
    for (var g = 0; g < 30; g++) {
      var blade = el('i');
      blade.style.width = (3 + Math.random() * 4).toFixed(1) + 'px';
      blade.style.height = (12 + Math.random() * 46).toFixed(0) + '%';
      blade.style.opacity = (0.4 + Math.random() * 0.55).toFixed(2);
      blade.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      grass.appendChild(blade);
    }
    st.appendChild(grass);

    /* particles: petals in the day, fireflies at night */
    var parts = el('div', 'garden__parts');
    var pcount = night ? 16 : 11;
    for (var pi = 0; pi < pcount; pi++) {
      var pp = el('i', 'gpart ' + (night ? 'gpart--fly' : 'gpart--petal'));
      pp.style.insetInlineStart = (Math.random() * 94 + 2).toFixed(1) + '%';
      pp.style.top = (Math.random() * 66 + 8).toFixed(1) + '%';
      pp.style.animationDelay = (Math.random() * 8).toFixed(2) + 's';
      pp.style.animationDuration = (6 + Math.random() * 7).toFixed(1) + 's';
      if (Math.random() > 0.55) pp.classList.add('gpart--alt');
      parts.appendChild(pp);
    }
    st.appendChild(parts);

    /* scenery that unlocks as the garden fills up */
    var gcount = (S.garden || []).length;
    var decor = el('div', 'garden__decor');
    if (gcount >= 3) decor.innerHTML += decorFountain();
    if (gcount >= 6) decor.innerHTML += decorSwing();
    if (gcount >= 10) decor.innerHTML += decorLanterns();
    st.appendChild(decor);

    var chip = el('div', 'gstageChip');
    st.appendChild(chip);
    gAnim.chip = chip;
    var cv = el('canvas', 'garden__canvas');
    cv.setAttribute('aria-label', 'شجرة الحب');
    st.appendChild(cv);

    var toggle = el('button', 'gbtn');
    toggle.type = 'button';
    toggle.setAttribute('aria-label', night ? 'خليها نهار' : 'خليها ليل');
    toggle.innerHTML = ic(night ? 'sun' : 'moon', 17);
    toggle.addEventListener('click', function () {
      haptic(6);
      localStorage.setItem('semsemty.night', night ? '0' : '1');
      renderGarden();
    });
    st.appendChild(toggle);

    var waterBtn = el('button', 'gbtn gbtn--water');
    waterBtn.type = 'button';
    waterBtn.setAttribute('aria-label', 'اسقي الحديقة');
    waterBtn.innerHTML = ic('drop', 17);
    waterBtn.addEventListener('click', function () { waterGarden(st, waterBtn); });
    st.appendChild(waterBtn);

    var mus = el('button', 'gbtn gbtn--music' + (gAnim.audio && gAnim.audio.on ? ' is-on' : ''));
    mus.type = 'button';
    mus.setAttribute('aria-label', 'صوت الحديقة');
    mus.setAttribute('aria-pressed', gAnim.audio && gAnim.audio.on ? 'true' : 'false');
    mus.innerHTML = ic(gAnim.audio && gAnim.audio.on ? 'sound' : 'mute', 17);
    mus.addEventListener('click', function () {
      haptic(6);
      var on = !(gAnim.audio && gAnim.audio.on);
      var ok = gardenMusic(on);
      if (!ok) { toast('الصوت مش شغال على الجهاز ده'); return; }
      mus.classList.toggle('is-on', on);
      mus.setAttribute('aria-pressed', on ? 'true' : 'false');
      mus.innerHTML = ic(on ? 'sound' : 'mute', 17);
    });
    st.appendChild(mus);

    if (wateredRecently()) st.classList.add('is-watered');

    var list = S.garden || [];
    if (!list.length) {
      var eh = el('div', 'ghint ghint--in');
      eh.textContent = 'دوس على الزراعة وازرع أول وردة جنبها';
      st.appendChild(eh);
    }
    renderUnlocks();
    startGarden(cv, list);
  }

  /* ---------- garden: scenery, water, unlockables ---------- */
  function decorFountain() {
    return '<svg class="decor decor--fountain" viewBox="0 0 120 90" width="104" aria-hidden="true">' +
      '<ellipse cx="60" cy="86" rx="46" ry="7" fill="rgba(0,0,0,.35)"/>' +
      '<path d="M22 78c0-9 17-16 38-16s38 7 38 16z" fill="#4c2a70"/>' +
      '<ellipse cx="60" cy="70" rx="38" ry="9" fill="#7c3aed" opacity=".55"/>' +
      '<ellipse cx="60" cy="69" rx="27" ry="6" fill="#c4b5fd" opacity=".35"/>' +
      '<rect x="55" y="38" width="10" height="30" rx="5" fill="#6d28d9"/>' +
      '<ellipse cx="60" cy="38" rx="16" ry="5" fill="#8b5cf6"/>' +
      '<path d="M60 34c-9 0-14-7-14-14 6 0 11 4 14 10 3-6 8-10 14-10 0 7-5 14-14 14z" fill="#e9d5ff" opacity=".8"/></svg>';
  }
  function decorSwing() {
    return '<svg class="decor decor--swing" viewBox="0 0 90 120" width="74" aria-hidden="true">' +
      '<path d="M18 118V14M72 118V14" stroke="#3b1d57" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M18 16h54" stroke="#4c2a70" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M36 18v42M54 18v42" stroke="#d8b4fe" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>' +
      '<rect x="30" y="58" width="30" height="7" rx="3.5" fill="#a855f7"/>' +
      '<path d="M18 40c-6 6-6 14 0 20M72 40c6 6 6 14 0 20" stroke="#7c3aed" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
  }
  function decorLanterns() {
    return '<svg class="decor decor--lanterns" viewBox="0 0 220 70" width="100%" aria-hidden="true">' +
      '<path d="M0 8c40 14 80 16 110 6 30-10 70-8 110 4" stroke="#5b2d80" stroke-width="2.4" fill="none"/>' +
      '<g>' +
      '<path d="M40 12v10" stroke="#5b2d80" stroke-width="2"/><circle cx="40" cy="32" r="9" fill="#fde68a" opacity=".9"/><circle cx="40" cy="32" r="15" fill="#fbbf24" opacity=".18"/>' +
      '<path d="M96 16v8" stroke="#5b2d80" stroke-width="2"/><circle cx="96" cy="33" r="8" fill="#fbcfe8" opacity=".9"/><circle cx="96" cy="33" r="14" fill="#f472b6" opacity=".18"/>' +
      '<path d="M152 16v8" stroke="#5b2d80" stroke-width="2"/><circle cx="152" cy="33" r="8" fill="#ddd6fe" opacity=".9"/><circle cx="152" cy="33" r="14" fill="#a855f7" opacity=".2"/>' +
      '</g></svg>';
  }

  function waterKey() { return 'semsemty.water.' + ((S.space && S.space.space_id) || 'x'); }
  function wateredRecently() {
    var t = Number(localStorage.getItem(waterKey()) || 0);
    return t && (Date.now() - t) < 12 * 3600 * 1000;
  }

  function waterGarden(st, btn) {
    haptic(8);
    localStorage.setItem(waterKey(), String(Date.now()));
    st.classList.add('is-watered', 'is-raining');
    if (btn) { btn.classList.remove('is-on'); void btn.offsetWidth; btn.classList.add('is-on'); }
    var rain = el('div', 'garden__rain');
    for (var i = 0; i < 26; i++) {
      var drop = el('i');
      drop.style.insetInlineStart = (Math.random() * 98).toFixed(1) + '%';
      drop.style.animationDelay = (Math.random() * 0.9).toFixed(2) + 's';
      drop.style.animationDuration = (0.7 + Math.random() * 0.6).toFixed(2) + 's';
      rain.appendChild(drop);
    }
    st.appendChild(rain);
    var burst = el('div', 'garden__burst');
    for (var b = 0; b < 12; b++) {
      var sp = el('i');
      sp.style.insetInlineStart = (Math.random() * 90 + 5).toFixed(1) + '%';
      sp.style.top = (Math.random() * 60 + 20).toFixed(1) + '%';
      sp.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
      burst.appendChild(sp);
    }
    st.appendChild(burst);
    setTimeout(function () {
      st.classList.remove('is-raining');
      if (rain.parentNode) rain.remove();
      if (burst.parentNode) burst.remove();
    }, 2600);
    toast('اتسقت الحديقة');
  }

  var UNLOCKS = [
    { need: 3, name: 'نافورة', kind: 'fountain' },
    { need: 6, name: 'مرجيحة', kind: 'swing' },
    { need: 10, name: 'نور معلّق', kind: 'lanterns' }
  ];

  function renderUnlocks() {
    var box = $('#gardenUnlocks'); if (!box) return;
    var n = (S.garden || []).length;
    box.innerHTML = '';
    UNLOCKS.forEach(function (u) {
      var on = n >= u.need;
      var c = el('div', 'unlock' + (on ? ' is-on' : ''));
      c.innerHTML = '<b>' + esc(u.name) + '</b><span>' + (on ? 'اتفتحت' : 'بعد ' + ar(Math.max(0, u.need - n)) + ' زرعة') + '</span>' +
        '<div class="unlock__bar"><i style="width:' + Math.min(100, Math.round(n / u.need * 100)) + '%"></i></div>';
      box.appendChild(c);
    });
  }

  function plantSheet(existing) {
    var kinds = [['flower', 'وردة', '🌷'], ['tree', 'شجرة', '🌳'], ['star', 'نجمة', '✨'], ['heart', 'قلب', '💜']];
    var box = openSheet('<h3 class="sh">' + (existing ? 'حاجة مزروعة' : 'ازرع حاجة') + '</h3>' +
      '<div class="moods" id="pk"></div>' +
      '<label class="p2fld">كلام معاها (اختياري)</label>' +
      '<textarea id="pnote" class="p2ta" rows="2" maxlength="60" placeholder="سيب لها كلمة صغيرة">' + esc(existing && existing.note ? existing.note : '') + '</textarea>' +
      '<button class="btn" id="pgo" type="button">' + (existing ? 'امسحها' : 'ازرع') + '</button>');
    var sel = existing ? existing.kind : 'flower';
    var grid = box.querySelector('#pk');
    kinds.forEach(function (k) {
      var b = el('button', 'mood' + (k[0] === sel ? ' on' : '')); b.type = 'button';
      b.innerHTML = '<i class="pk">' + plantSvg(k[0], 292, 24) + '</i><span>' + esc(k[1]) + '</span>';
      b.addEventListener('click', function () {
        sel = k[0];
        $$('.mood', grid).forEach(function (x) { x.classList.toggle('on', x === b); });
      });
      grid.appendChild(b);
    });
    var go2 = box.querySelector('#pgo');
    go2.addEventListener('click', async function () {
      if (existing) {
        armDelete(go2, async function () {
          closeSheet();
          var r = await db.from('garden').delete().eq('id', existing.id);
          if (r.error) { toast('مش قادر يمسحها'); return; }
          await loadGarden(); renderGarden(); toast('اتشالت');
        });
        return;
      }
      var note = (box.querySelector('#pnote').value || '').trim();
      closeSheet();
      var hues = [280, 300, 320, 265, 250];
      var r = await db.from('garden').insert({
        space_id: S.space.space_id, kind: sel,
        x: 14 + Math.random() * 72, y: 60 + Math.random() * 30,
        hue: hues[Math.floor(Math.random() * hues.length)],
        note: note || null, created_by: S.me
      });
      if (r.error) { toast('مش قادر يزرع دلوقتي'); return; }
      await loadGarden(); renderGarden();
      toast('زرعت، وبقت عندها'); blip(660, .16);
      logActivity('plant', note || null);
    });
  }

  /* ---------- pet: layered 3D-look character (gradients only, no filters) ---------- */
  function petSvg(hue, mood) {
    var h = (typeof hue === 'number' && isFinite(hue)) ? hue : 280;
    var m = mood || 'happy';
    function C(l, s2, a) { return 'hsl(' + h + ',' + (s2 || 70) + '%,' + l + '%,' + (a === undefined ? 1 : a) + ')'; }
    var ink = '#2a1038';

    /* ---- eyes ---- */
    function eyePair(inner) {
      return '<g class="fawn-eye fawn-eye--l">' + inner('158') + '</g><g class="fawn-eye fawn-eye--r">' + inner('181') + '</g>';
    }
    var eyes;
    if (m === 'sleep') {
      eyes = '<g class="fawn-eye"><path d="M152 99q8 8 16 0" stroke="' + ink + '" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>' +
             '<g class="fawn-eye"><path d="M174 99q8 8 16 0" stroke="' + ink + '" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>';
    } else if (m === 'party') {
      eyes = '<g class="fawn-eye"><path d="M152 103q8-13 16 0" stroke="' + ink + '" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>' +
             '<g class="fawn-eye"><path d="M174 103q8-13 16 0" stroke="' + ink + '" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>';
    } else if (m === 'love') {
      eyes = '<g class="fawn-eye"><path d="M160 92c-6-6-16-2.6-16 4.2 0 6 8.8 10.8 16 15 7.2-4.2 16-9 16-15 0-6.8-10-10.2-16-4.2Z" fill="' + ink + '"/></g>' +
             '<g class="fawn-eye"><path d="M182 92c-6-6-16-2.6-16 4.2 0 6 8.8 10.8 16 15 7.2-4.2 16-9 16-15 0-6.8-10-10.2-16-4.2Z" fill="' + ink + '"/></g>';
    } else if (m === 'sad') {
      eyes = '<g class="fawn-eye"><ellipse cx="160" cy="102" rx="8" ry="8.6" fill="' + ink + '"/><circle cx="155" cy="101" r="2.8" fill="#fff" opacity=".92"/><path d="M150 90q10-5 20 1" stroke="' + ink + '" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>' +
             '<g class="fawn-eye"><ellipse cx="182" cy="102" rx="8" ry="8.6" fill="' + ink + '"/><circle cx="178" cy="101" r="2.8" fill="#fff" opacity=".92"/><path d="M172 91q10-6 20-1" stroke="' + ink + '" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>';
    } else if (m === 'angry') {
      eyes = '<g class="fawn-eye"><ellipse cx="160" cy="102" rx="7.6" ry="8" fill="' + ink + '"/><circle cx="155.4" cy="101" r="2.6" fill="#fff" opacity=".9"/><path d="M150 91l18 5" stroke="' + ink + '" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
             '<g class="fawn-eye"><ellipse cx="182" cy="102" rx="7.6" ry="8" fill="' + ink + '"/><circle cx="178.4" cy="101" r="2.6" fill="#fff" opacity=".9"/><path d="M192 91l-18 5" stroke="' + ink + '" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
    } else if (m === 'calm') {
      eyes = '<g class="fawn-eye"><ellipse cx="160" cy="103" rx="8.2" ry="7" fill="' + ink + '"/><circle cx="155.4" cy="102.6" r="2.6" fill="#fff" opacity=".9"/><path d="M150 96q10-4 20 0" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>' +
             '<g class="fawn-eye"><ellipse cx="182" cy="103" rx="8.2" ry="7" fill="' + ink + '"/><circle cx="178.4" cy="102.6" r="2.6" fill="#fff" opacity=".9"/><path d="M172 96q10-4 20 0" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>';
    } else {
      eyes = '<g class="fawn-eye"><ellipse cx="160" cy="101" rx="9" ry="10" fill="' + ink + '"/>' +
             '<ellipse cx="160" cy="101" rx="9" ry="10" fill="none" stroke="' + C(88, 92, .6) + '" stroke-width="1.2"/>' +
             '<circle cx="155" cy="99" r="3.4" fill="#fff" opacity=".96"/><circle cx="161.5" cy="107" r="1.7" fill="#fff" opacity=".6"/></g>' +
             '<g class="fawn-eye"><ellipse cx="182" cy="101" rx="9" ry="10" fill="' + ink + '"/>' +
             '<ellipse cx="182" cy="101" rx="9" ry="10" fill="none" stroke="' + C(88, 92, .6) + '" stroke-width="1.2"/>' +
             '<circle cx="178" cy="99" r="3.4" fill="#fff" opacity=".96"/><circle cx="184.5" cy="107" r="1.7" fill="#fff" opacity=".6"/></g>';
    }

    var mouth = m === 'sad' ? '<path d="M164 119q6-4 12 0" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      : m === 'angry' ? '<path d="M163 118q7 5 14 0" stroke="' + ink + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : m === 'sleep' ? '<ellipse cx="170" cy="118" rx="3.8" ry="4.2" fill="' + ink + '" opacity=".7"/>'
      : m === 'party' ? '<path d="M162 115q8 12 16 0q-8 4-16 0Z" fill="' + ink + '"/>'
      : m === 'love' ? '<path d="M162 115q8 9 16 0" stroke="' + ink + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : '<path d="M164 116q6 7 12 0" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';

    var blush = (m === 'love' || m === 'party')
      ? '<ellipse cx="150" cy="112" rx="6.4" ry="3.6" fill="' + C(70, 95, .5) + '"/><ellipse cx="190" cy="111" rx="6.4" ry="3.6" fill="' + C(70, 95, .5) + '"/>' : '';

    var zzz = m === 'sleep'
      ? '<g class="fawn-zzz" fill="#e9d5ff" opacity=".9"><text x="196" y="70" font-size="17" font-weight="800" font-family="Cairo,sans-serif">ز</text>' +
        '<text x="210" y="52" font-size="12" font-weight="800" font-family="Cairo,sans-serif" opacity=".7">ز</text></g>' : '';

    var sparks = (m === 'party' || m === 'love')
      ? '<g class="fawn-sparks"><path d="M62 96l2.6 7 7 2.6-7 2.6-2.6 7-2.6-7-7-2.6 7-2.6Z" fill="#fde68a"/>' +
        '<path d="M204 128l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2Z" fill="#f0abfc"/></g>' : '';

    return '<svg id="petSvg" class="pet fawn" viewBox="0 0 240 268" width="100%" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="fBody" cx="40%" cy="26%" r="82%">' +
        '<stop offset="0" stop-color="' + C(86, 92) + '"/><stop offset="52%" stop-color="' + C(68, 82) + '"/>' +
        '<stop offset="100%" stop-color="' + C(36, 62) + '"/></radialGradient>' +
      '<radialGradient id="fBelly" cx="50%" cy="40%" r="64%">' +
        '<stop offset="0" stop-color="' + C(96, 78, .92) + '"/><stop offset="100%" stop-color="' + C(80, 64, 0) + '"/></radialGradient>' +
      '<linearGradient id="fHead" x1="0.15" y1="0" x2="0.85" y2="1">' +
        '<stop offset="0" stop-color="' + C(88, 92) + '"/><stop offset="58%" stop-color="' + C(70, 84) + '"/>' +
        '<stop offset="100%" stop-color="' + C(44, 66) + '"/></linearGradient>' +
      '<linearGradient id="fLeg" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + C(62, 76) + '"/><stop offset="100%" stop-color="' + C(34, 58) + '"/></linearGradient>' +
      '<linearGradient id="fRim" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="fCore" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".98"/><stop offset="42%" stop-color="' + C(90, 100, .9) + '"/>' +
        '<stop offset="100%" stop-color="' + C(76, 95, 0) + '"/></radialGradient>' +
      '<radialGradient id="fShadow" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0" stop-color="#1a0726" stop-opacity=".55"/><stop offset="100%" stop-color="#1a0726" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="fAntler" x1="0" y1="1" x2="0" y2="0">' +
        '<stop offset="0" stop-color="' + C(72, 70, .9) + '"/><stop offset="100%" stop-color="' + C(96, 100, .95) + '"/></linearGradient>' +
      '</defs>' +

      '<ellipse cx="128" cy="241" rx="66" ry="10" fill="url(#fShadow)"/>' +

      /* crescent mane along the back */
      '<path class="fawn-mane" d="M176 92a62 62 0 1 0 4 76 52 52 0 1 1-4-76z" fill="' + C(56, 68, .55) + '"/>' +
      '<path class="fawn-mane" d="M176 92a62 62 0 1 0 4 76 52 52 0 1 1-4-76z" fill="none" stroke="' + C(96, 100, .35) + '" stroke-width="1.2"/>' +

      /* far legs */
      '<g class="fawn-leg fawn-leg--fb"><path d="M114 186c-3 12-5 22-3 30 2 8 2 14 0 20" stroke="' + C(40, 62) + '" stroke-width="11" stroke-linecap="round" fill="none"/><ellipse cx="110" cy="237" rx="6.2" ry="4" fill="' + C(24, 48) + '"/></g>' +
      '<g class="fawn-leg fawn-leg--ff"><path d="M143 186c3 12 5 22 3 30-2 8-2 14 0 20" stroke="' + C(42, 64) + '" stroke-width="11" stroke-linecap="round" fill="none"/><ellipse cx="147" cy="237" rx="6.2" ry="4" fill="' + C(24, 48) + '"/></g>' +

      /* tail plume */
      '<g class="fawn-tail"><path d="M100 156c-14-4-26 2-30 14-3 10 3 17 11 15 9-2 16-13 19-29Z" fill="' + C(74, 84) + '"/>' +
        '<path d="M92 166c-8 1-13 6-14 13" stroke="' + C(96, 100, .6) + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<circle class="fawn-orb" cx="76" cy="180" r="3" fill="#fff" opacity=".85"/></g>' +

      /* body */
      '<path d="M96 166c0-22 14-36 32-36s32 14 32 36-14 32-32 32-32-10-32-32Z" fill="url(#fBody)"/>' +
      '<ellipse cx="128" cy="176" rx="22" ry="17" fill="url(#fBelly)"/>' +
      '<path d="M104 148c6-12 18-18 30-18" stroke="url(#fRim)" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".6"/>' +
      '<ellipse cx="116" cy="170" rx="4.6" ry="3" fill="' + C(96, 92, .3) + '" transform="rotate(-18 116 170)"/>' +
      '<ellipse cx="136" cy="160" rx="3.8" ry="2.6" fill="' + C(96, 92, .26) + '" transform="rotate(14 136 160)"/>' +
      '<circle class="fawn-core" cx="130" cy="172" r="9.5" fill="url(#fCore)"/>' +

      /* near legs */
      '<g class="fawn-leg fawn-leg--nb"><path d="M103 184c-4 13-6 24-4 33 2 8 1 15-1 21" stroke="url(#fLeg)" stroke-width="12" stroke-linecap="round" fill="none"/><ellipse cx="98" cy="238" rx="6.6" ry="4.4" fill="' + C(28, 52) + '"/></g>' +
      '<g class="fawn-leg fawn-leg--nf"><path d="M153 184c4 13 6 24 4 33-2 8-1 15 1 21" stroke="url(#fLeg)" stroke-width="12" stroke-linecap="round" fill="none"/><ellipse cx="157" cy="238" rx="6.6" ry="4.4" fill="' + C(28, 52) + '"/></g>' +

      /* neck */
      '<path d="M136 150c4-16 12-26 22-32l12 16c-10 6-17 15-20 26Z" fill="' + C(64, 78) + '"/>' +

      /* head */
      '<ellipse cx="170" cy="102" rx="27.5" ry="25" fill="url(#fHead)"/>' +
      '<path d="M150 88c6-11 19-15 31-11" stroke="url(#fRim)" stroke-width="2.8" fill="none" stroke-linecap="round" opacity=".65"/>' +
      '<ellipse cx="170" cy="117" rx="14" ry="9" fill="' + C(93, 86, .5) + '"/>' +
      '<ellipse cx="170" cy="114" rx="4" ry="3" fill="' + C(38, 58) + '"/>' +
      blush + eyes + mouth +

      /* ears */
      '<g class="fawn-ear fawn-ear--l"><path d="M156 84c-7-12-12-26-12-38 8 1 17 9 22 22 3 6 3 12 2 16Z" fill="' + C(74, 82) + '"/>' +
        '<path d="M154 80c-4-9-8-18-9-26 5 2 10 8 14 17" fill="' + C(96, 90, .45) + '"/></g>' +
      '<g class="fawn-ear fawn-ear--r"><path d="M184 84c7-12 12-26 12-38-8 1-17 9-22 22-3 6-3 12-2 16Z" fill="' + C(78, 84) + '"/>' +
        '<path d="M186 80c4-9 8-18 9-26-5 2-10 8-14 17" fill="' + C(96, 90, .45) + '"/></g>' +

      /* antlers of light */
      '<g class="fawn-antlers" fill="none" stroke="url(#fAntler)" stroke-width="2.4" stroke-linecap="round">' +
        '<path d="M162 78c-4-14-3-27 3-40"/><path d="M161 54c-7-3-11-7-13-13"/><path d="M164 44c-3-4-4-8-4-12"/>' +
        '<path d="M178 78c4-14 3-27-3-40"/><path d="M179 54c7-3 11-7 13-13"/><path d="M176 44c3-4 4-8 4-12"/>' +
      '</g>' +
      '<circle class="fawn-orb" cx="156" cy="34" r="3.6" fill="#fff" opacity=".95"/>' +
      '<circle class="fawn-orb" cx="184" cy="34" r="3.6" fill="#fff" opacity=".95"/>' +
      '<circle class="fawn-orb" cx="162" cy="30" r="2.2" fill="' + C(96, 100, .9) + '"/>' +
      '<circle class="fawn-orb" cx="178" cy="30" r="2.2" fill="' + C(96, 100, .9) + '"/>' +
      petAccSvg(h) + sparks + zzz +
      '</svg>';
  }

  function accKey() { return 'semsemty.acc.' + ((S.space && S.space.space_id) || 'x'); }
  function petAcc() { return localStorage.getItem(accKey()) || 'none'; }
  function setPetAcc(k) { localStorage.setItem(accKey(), k); renderPet(); }

  function petAccSvg(h) {
    var k = petAcc();
    function C(l, s2, a) { return 'hsl(' + h + ',' + (s2 || 70) + '%,' + l + '%,' + (a === undefined ? 1 : a) + ')'; }
    if (k === 'hat') {
      return '<g class="fawn-acc fawn-acc--hat">' +
        '<path d="M158 64c2-14 6-24 12-30 6 6 10 16 12 30Z" fill="#fde68a"/>' +
        '<path d="M158 64c2-14 6-24 12-30 3 3 5 8 7 14-6 4-10 10-13 16Z" fill="#fef3c7"/>' +
        '<ellipse cx="170" cy="64" rx="16" ry="5" fill="#f59e0b"/>' +
        '<circle cx="170" cy="33" r="3.8" fill="#fff"/></g>';
    }
    if (k === 'collar') {
      return '<g class="fawn-acc fawn-acc--collar">' +
        '<path d="M146 138c8 7 26 7 34-2" stroke="' + C(60, 72) + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<circle cx="163" cy="147" r="5.6" fill="#fde68a"/><circle cx="163" cy="145.8" r="2.2" fill="#fff" opacity=".75"/></g>';
    }
    if (k === 'flower') {
      return '<g class="fawn-acc fawn-acc--flower">' +
        '<g transform="translate(152 82)">' +
        '<circle cx="0" cy="-8" r="5.4" fill="#f9a8d4"/><circle cx="8" cy="-2.6" r="5.4" fill="#f9a8d4"/>' +
        '<circle cx="5.4" cy="7" r="5.4" fill="#f472b6"/><circle cx="-5.4" cy="7" r="5.4" fill="#f472b6"/>' +
        '<circle cx="-8" cy="-2.6" r="5.4" fill="#f9a8d4"/><circle cx="0" cy="0" r="4" fill="#fde68a"/></g></g>';
    }
    if (k === 'scarf') {
      return '<g class="fawn-acc fawn-acc--scarf">' +
        '<path d="M143 134c10 9 29 9 38-1 4 8-2 15-11 17-10 2-21 2-29-1-8-2-10-9 2-15Z" fill="#f472b6"/>' +
        '<path d="M181 148c7 5 9 14 6 25-2 7-9 7-11 2-2-8-1-19 5-27Z" fill="#db2777"/>' +
        '<path d="M147 138c10 6 26 6 35 0" stroke="#fbcfe8" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<circle cx="163" cy="147" r="3.4" fill="#fde68a"/></g>';
    }
    return '';
  }

  function accKey() { return 'semsemty.acc.' + ((S.space && S.space.space_id) || 'x'); }
  function petAcc() { return localStorage.getItem(accKey()) || 'none'; }
  function setPetAcc(k) { localStorage.setItem(accKey(), k); renderPet(); }

  function petAccSvg(h) {
    var k = petAcc();
    var C = function (l, s2, a) { return 'hsl(' + h + ',' + (s2 || 70) + '%,' + l + '%,' + (a === undefined ? 1 : a) + ')'; };
    if (k === 'hat') {
      return '<g class="c-acc c-acc--hat"><g transform="translate(116 66) scale(1.2) translate(-116 -66)">' +
        '<path d="M96 66c6-30 12-46 20-52 8 6 14 22 20 52Z" fill="' + C(74, 78) + '"/>' +
        '<path d="M96 66c6-30 12-46 20-52 4 3 8 9 11 18-9 5-18 17-23 34Z" fill="' + C(88, 84, .85) + '"/>' +
        '<ellipse cx="116" cy="66" rx="21" ry="7" fill="' + C(56, 70) + '"/>' +
        '<circle cx="116" cy="14" r="5" fill="#fde68a"/>' +
        '</g></g>';
    }
    if (k === 'collar') {
      return '<g class="c-acc c-acc--collar">' +
        '<path d="M78 150c12 14 72 14 84 0" stroke="' + C(62, 72) + '" stroke-width="9" fill="none" stroke-linecap="round"/>' +
        '<circle cx="120" cy="162" r="7.5" fill="#fde68a"/>' +
        '<circle cx="120" cy="160" r="3" fill="#fff" opacity=".7"/>' +
        '</g>';
    }
    if (k === 'flower') {
      return '<g class="c-acc c-acc--flower">' +
        '<g transform="translate(72 78)">' +
        '<circle cx="0" cy="-9" r="6" fill="#f9a8d4"/><circle cx="9" cy="-3" r="6" fill="#f9a8d4"/>' +
        '<circle cx="6" cy="8" r="6" fill="#f472b6"/><circle cx="-6" cy="8" r="6" fill="#f472b6"/>' +
        '<circle cx="-9" cy="-3" r="6" fill="#f9a8d4"/><circle cx="0" cy="0" r="4.6" fill="#fde68a"/>' +
        '</g></g>';
    }
    if (k === 'scarf') {
      return '<g class="c-acc c-acc--scarf">' +
        '<path d="M80 148c14 12 66 12 80 0 4 10-2 20-12 22-18 4-38 4-56 0-10-2-16-12-12-22Z" fill="' + C(66, 74) + '"/>' +
        '<path d="M150 166c8 4 10 14 6 26-2 7-10 8-12 2-3-9-2-20 6-28Z" fill="' + C(58, 72) + '"/>' +
        '<path d="M84 152c12 8 60 8 72 0" stroke="' + C(82, 80, .7) + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '</g>';
    }
    return '';
  }

  var ACCS = [
    { k: 'none', t: 'زي ما هو' },
    { k: 'hat', t: 'قبعة' },
    { k: 'collar', t: 'طوق' },
    { k: 'flower', t: 'وردة' },
    { k: 'scarf', t: 'وشاح' }
  ];

  function renderAccRow() {
    var row = $('#accRow'); if (!row) return;
    var cur = petAcc();
    row.innerHTML = '';
    ACCS.forEach(function (a) {
      var b = el('button', 'accChip' + (a.k === cur ? ' on' : ''));
      b.type = 'button';
      b.textContent = a.t;
      b.addEventListener('click', function () { haptic(5); setPetAcc(a.k); });
      row.appendChild(b);
    });
  }

  function petMoodKey() {
    if (S.petMood) return S.petMood;
    var f = (S.pet && S.pet.fed) || 0;
    return ['happy', 'love', 'party', 'sleep'][f % 4];
  }

  function petMoodText() {
    var k = petMoodKey();
    var t = {
      happy: 'مبسوط وبيلف حواليك',
      love: 'قلبه مليان حب',
      party: 'فرحان النهاردة',
      sleep: 'داخل ينام شوية',
      sad: 'زعلان شوية',
      calm: 'هادي ومطمن'
    };
    return t[k] || 'مبسوط';
  }

  function renderPet() {
    var st = $('#petStage'); if (!st) return;
    var hue = S.pet ? S.pet.hue : 280;
    var mood = petMoodKey();
    st.className = 'petStage';
    st.innerHTML = '<div class="petStage__glow"></div>' +
      '<div class="fawnSky"><i class="fawnMoon"></i><i class="fawnStar" style="top:16%;inset-inline-start:22%;animation-delay:.6s"></i>' +
      '<i class="fawnStar" style="top:10%;inset-inline-start:68%;animation-delay:1.9s"></i>' +
      '<i class="fawnStar" style="top:28%;inset-inline-start:46%;animation-delay:3.1s"></i></div>' +
      '<div class="fawnHill fawnHill--a"></div><div class="fawnHill fawnHill--b"></div>' +
      '<div class="fawnGrass"></div>' +
      '<i class="fawnFly" style="top:52%;inset-inline-start:18%;animation-delay:.2s"></i>' +
      '<i class="fawnFly" style="top:60%;inset-inline-start:76%;animation-delay:1.4s"></i>' +
      '<i class="fawnFly" style="top:44%;inset-inline-start:62%;animation-delay:2.6s"></i>' +
      petSvg(hue, mood) + '<div class="hearts" id="hearts"></div>';
    renderAccRow();
    var nm = $('#petName'), md = $('#petMood');
    if (nm) nm.textContent = (S.pet && S.pet.name) || 'سمسم';
    if (md) md.textContent = petMoodText();
    var ps = $('#petStats');
    if (ps) {
      var fed = (S.pet && S.pet.fed) || 0;
      var moodPct = { happy: 92, love: 98, party: 100, calm: 74, sad: 38, angry: 30, sleep: 62 }[mood] || 80;
      var pstart = counterStart();
      var days = pstart ? Math.max(0, Math.floor((Date.now() - pstart.getTime()) / 86400000)) : 0;
      var rows = [
        ['شبع', Math.min(100, 30 + fed * 5)],
        ['مزاج', moodPct],
        ['عشرة', Math.min(100, Math.round(days / 3.65))]
      ];
      var html = '';
      for (var i = 0; i < rows.length; i++) {
        html += '<div class="pstat"><div class="pstat__top"><span>' + rows[i][0] + '</span><b>' +
          ar(rows[i][1]) + '٪</b></div><div class="pstat__bar"><i style="width:' + rows[i][1] + '%"></i></div></div>';
      }
      html += '<div class="pstat__days">مع بعض من <b>' + ar(days) + '</b> يوم</div>';
      ps.innerHTML = html;
    }
  }

  async function petDo(kind, btn) {
    haptic(10); if (btn) bump(btn);
    if (kind === 'edit') { petSheet(); return; }

    var row = {
      space_id: S.space.space_id,
      name: (S.pet && S.pet.name) || 'سمسم',
      hue: (S.pet && S.pet.hue) || 280,
      fed: ((S.pet && S.pet.fed) || 0) + 1,
      updated_at: new Date().toISOString()
    };
    var r = await db.from('pets').upsert(row, { onConflict: 'space_id' });
    if (r.error) { toast('سمسم مش حاسس بيك دلوقتي'); return; }
    S.pet = row;
    S.petMood = kind === 'feed' ? 'party' : kind === 'play' ? 'happy' : 'love';
    renderPet();
    var pp = $('#petSvg');
    if (pp) { pp.classList.remove('jump'); void pp.offsetWidth; pp.classList.add('jump'); }
    clearTimeout(S.petMoodT);
    S.petMoodT = setTimeout(function () { S.petMood = null; renderPet(); }, 4200);
    burstHearts(kind === 'feed' ? 'candy' : kind === 'play' ? 'ball' : 'heart');
    blip(kind === 'feed' ? 720 : 640, .14);
    logActivity(kind === 'feed' ? 'feed' : kind === 'play' ? 'play' : 'pat');
  }

  function burstHearts(ch) {
    var h = $('#hearts'); if (!h) return;
    for (var i = 0; i < 7; i++) {
      var n = el('i', null, '');
      n.innerHTML = ic(ch, 20);
      n.style.left = (16 + Math.random() * 66).toFixed(1) + '%';
      n.style.animationDelay = (Math.random() * .5).toFixed(2) + 's';
      n.style.transform = 'rotate(' + (-14 + Math.random() * 28).toFixed(0) + 'deg)';
      h.appendChild(n);
      (function (node) { setTimeout(function () { if (node.parentNode) node.remove(); }, 2300); })(n);
    }
  }

  function petSheet() {
    var hues = [280, 320, 250, 200];
    var box = openSheet('<h3 class="sh">سمسم بتاعنا</h3>' +
      '<label class="p2fld">اسمه</label>' +
      '<input id="petNameIn" class="p2in" type="text" maxlength="14" value="' + esc((S.pet && S.pet.name) || 'سمسم') + '">' +
      '<label class="p2fld">لونه</label>' +
      '<div class="moods" id="hueGrid"></div>' +
      '<button class="btn" id="petSave" type="button">احفظ</button>');
    var sel = (S.pet && S.pet.hue) || 280;
    var g = box.querySelector('#hueGrid');
    hues.forEach(function (h) {
      var b = el('button', 'mood' + (h === sel ? ' on' : '')); b.type = 'button';
      b.innerHTML = '<i><svg class="ic" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="7.6" fill="hsl(' + h + ',82%,66%)" stroke="none"/></svg></i><span>لون</span>';
      b.addEventListener('click', function () { sel = h; $$('.mood', g).forEach(function (x) { x.classList.toggle('on', x === b); }); });
      g.appendChild(b);
    });
    box.querySelector('#petSave').addEventListener('click', async function () {
      var nm = (box.querySelector('#petNameIn').value || '').trim() || 'سمسم';
      closeSheet();
      var row = { space_id: S.space.space_id, name: nm, hue: sel, fed: (S.pet && S.pet.fed) || 0, updated_at: new Date().toISOString() };
      var r = await db.from('pets').upsert(row, { onConflict: 'space_id' });
      if (r.error) { toast('مش قادر أحفظ'); return; }
      S.pet = row; renderPet(); toast('اتحفظ');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindPass2);
  else bindPass2();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  /* ================= camera ================= */
  var CAM = { stream: null, track: null, caps: {}, facing: 'environment', torch: false, shot: null };

  function camSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  async function openCam() {
    if (!camSupported()) { $('#filePhoto').click(); return; }
    var box = $('#cam');
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    try {
      await camStart();
    } catch (e) {
      box.hidden = true;
      document.body.style.overflow = '';
      toast('محتاج إذن الكاميرا');
      $('#filePhoto').click();
    }
  }

  async function camStart() {
    camStop();
    var v = $('#camVideo');
    var stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: CAM.facing,
        width: { ideal: 4096 }, height: { ideal: 3072 },
        frameRate: { ideal: 30 }
      }
    });
    CAM.stream = stream;
    CAM.track = stream.getVideoTracks()[0];
    CAM.caps = (CAM.track && CAM.track.getCapabilities) ? CAM.track.getCapabilities() : {};
    v.srcObject = stream;
    try { await v.play(); } catch (e) {}
    try {
      if (CAM.caps.focusMode && CAM.caps.focusMode.indexOf('continuous') > -1) {
        await CAM.track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
      }
    } catch (e) {}
    var z = $('#camZoom');
    if (z) {
      if (CAM.caps.zoom) {
        z.hidden = false;
        z.min = CAM.caps.zoom.min; z.max = CAM.caps.zoom.max; z.step = 0.1; z.value = CAM.caps.zoom.min;
      } else { z.hidden = true; }
    }
    var tf = $('#camTorch'); if (tf) { tf.hidden = !CAM.caps.torch; tf.classList.remove('on'); CAM.torch = false; }
  }

  function camStop() {
    if (CAM.stream) { CAM.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} }); }
    CAM.stream = null; CAM.track = null;
  }

  function closeCam() {
    camStop();
    var box = $('#cam'); if (box) box.hidden = true;
    document.body.style.overflow = '';
    var lv = $('#camLive'), rv = $('#camReview');
    if (lv) lv.hidden = false; if (rv) rv.hidden = true;
    var im = $('#camShotImg'); if (im && im.src) { URL.revokeObjectURL(im.src); im.removeAttribute('src'); }
    CAM.shot = null;
  }

  async function camFocusAt(clientX, clientY) {
    var ring = $('#camFocus');
    if (ring) {
      ring.style.left = clientX + 'px'; ring.style.top = clientY + 'px';
      ring.classList.remove('on'); void ring.offsetWidth; ring.classList.add('on');
      setTimeout(function () { ring.classList.remove('on'); }, 900);
    }
    if (!CAM.track || !CAM.caps.focusMode) return;
    var v = $('#camVideo');
    if (!v.videoWidth) return;
    var r = v.getBoundingClientRect();
    var x = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    var y = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
    try {
      await CAM.track.applyConstraints({ advanced: [{ pointsOfInterest: [{ x: x, y: y }], focusMode: 'single-shot' }] });
    } catch (e) {}
    try {
      await CAM.track.applyConstraints({ advanced: [{ exposureMode: 'continuous' }] });
    } catch (e) {}
  }

  async function camShoot() {
    var v = $('#camVideo');
    if (!v || !v.videoWidth) return toast('الكاميرا لسه بتفتح');
    var c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    var ctx = c.getContext('2d');
    if (CAM.facing === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(v, 0, 0, c.width, c.height);
    var blob = await new Promise(function (res) { c.toBlob(res, 'image/jpeg', 0.95); });
    if (!blob) return toast('مش قادر أصوّر');
    CAM.shot = { blob: blob, w: c.width, h: c.height };
    $('#camShotImg').src = URL.createObjectURL(blob);
    $('#camShotMeta').textContent = ar(c.width) + ' × ' + ar(c.height);
    $('#camLive').hidden = true;
    $('#camReview').hidden = false;
    haptic(14);
  }

  async function camUse() {
    if (!CAM.shot) return;
    var blob = CAM.shot.blob;
    closeCam();
    if (!S.space) return;
    toast('برفع الصورة…');
    try {
      var out = await shrink(blob, 1600, .85);
      if (S.coverPending) { await setCover(out.blob, out.type); S.coverPending = false; return; }
      await post('photo', out.blob, out.type, null, null);
      toast('وصلت');
    } catch (e) { toast('مش قادر أرفع الصورة'); }
  }

  function bindCam() {
    var by = function (id) { return document.getElementById(id); };
    if (by('camClose')) by('camClose').addEventListener('click', closeCam);
    if (by('camShutter')) by('camShutter').addEventListener('click', camShoot);
    if (by('camRetake')) by('camRetake').addEventListener('click', function () {
      CAM.shot = null;
      var im = $('#camShotImg'); if (im && im.src) { URL.revokeObjectURL(im.src); im.removeAttribute('src'); }
      $('#camReview').hidden = true; $('#camLive').hidden = false;
    });
    if (by('camUse')) by('camUse').addEventListener('click', camUse);
    if (by('camLib')) by('camLib').addEventListener('click', function () { closeCam(); $('#filePhoto').click(); });
    if (by('camFlip')) by('camFlip').addEventListener('click', async function () {
      CAM.facing = CAM.facing === 'environment' ? 'user' : 'environment';
      haptic(6);
      try { await camStart(); } catch (e) { toast('مش قادر أقلب الكاميرا'); }
    });
    if (by('camTorch')) by('camTorch').addEventListener('click', async function () {
      CAM.torch = !CAM.torch;
      try {
        await CAM.track.applyConstraints({ advanced: [{ torch: CAM.torch }] });
        by('camTorch').classList.toggle('on', CAM.torch);
      } catch (e) { toast('الفلاش مش متاح'); }
    });
    var z = by('camZoom');
    if (z) z.addEventListener('input', async function () {
      try { await CAM.track.applyConstraints({ advanced: [{ zoom: Number(z.value) }] }); } catch (e) {}
    });
    var v = by('camVideo');
    if (v) v.addEventListener('pointerdown', function (e) { camFocusAt(e.clientX, e.clientY); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && CAM.stream) camStop();
      else if (!document.hidden && !$('#cam').hidden) camStart().catch(function () {});
    });
  }

  /* ================= messaging center ================= */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function clockOf(d) { return ar(d.getHours()) + ':' + ar(pad2(d.getMinutes())); }
  function dayOf(d) {
    var now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var dd = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var diff = Math.round((t0 - dd) / 86400000);
    if (diff === 0) return 'النهارده';
    if (diff === 1) return 'امبارح';
    if (diff < 7 && diff > 0) return 'من ' + ar(diff) + ' أيام';
    return ar(d.getDate()) + ' ' + ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][d.getMonth()];
  }

  function renderMsgs() {
    var box = $('#msgList'); if (!box) return;
    var msgs = (S.posts || []).filter(function (p) { return p.kind === 'text'; })
      .slice().sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
    box.innerHTML = '';
    var c = $('#msgCount'); if (c) c.textContent = msgs.length ? (msgs.length === 1 ? 'رسالة واحدة' : msgs.length === 2 ? 'رسالتين' : ar(msgs.length) + ' رسائل') : 'لسه';
    if (!msgs.length) {
      var e = el('div', 'msgEmpty');
      e.innerHTML = '<i>' + ic('bell', 28) + '</i><b>لسه مفيش كلام مكتوب</b><span>اكتب أول رسالة من تحت، وبتتحفظ على طول وبتوصلها.</span>';
      box.appendChild(e);
    } else {
      var lastDay = '';
      msgs.forEach(function (m) {
        var d = new Date(m.created_at);
        var dl = dayOf(d);
        if (dl !== lastDay) { lastDay = dl; box.appendChild(el('div', 'msgDay', dl)); }
        var mine = m.author_id === S.me;
        var row = el('div', 'msgRow' + (mine ? ' msgRow--me' : ''));
        var b = el('div', 'msgBub');
        b.innerHTML = '<span class="msgBub__t">' + esc(m.body || '') + '</span>' +
          '<em class="msgBub__m">' + clockOf(d) + (mine ? ' · انت' : ' · ' + esc(memberName(m.author_id))) + '</em>';
        b.addEventListener('click', function () { msgSheet(m, mine); });
        row.appendChild(b);
        box.appendChild(row);
      });
    }
    setTimeout(function () { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 80);
  }

  function msgSheet(m, mine) {
    haptic(5);
    var box = openSheet('<h3 class="sh">الرسالة</h3><p class="shSub">' + esc((m.body || '').slice(0, 120)) + '</p><div class="sheetOpts" id="msgOpts"></div>');
    var g = box.querySelector('#msgOpts');
    var cp = el('button', 'sheetOpt'); cp.type = 'button';
    cp.innerHTML = '<b>انسخ الكلام</b><i></i>';
    cp.addEventListener('click', function () { closeSheet(); copy(m.body || '', 'اتنسخ'); });
    g.appendChild(cp);
    var hint = el('p', 'shSub', 'مسح الرسائل من الإعدادات.');
    box.appendChild(hint);
  }

  async function sendMsg() {
    var inp = $('#msgInput'); if (!inp) return;
    var v = (inp.value || '').trim();
    if (!v) { toast('اكتب حاجة الأول'); inp.focus(); return; }
    if (!S.space || !S.me) { toast('مش متصل بالمساحة'); return; }
    var btn = $('#msgSend'); if (btn) btn.classList.add('is-busy');
    var r = await db.from('posts').insert({ space_id: S.space.space_id, author_id: S.me, kind: 'text', body: v }).select().single();
    if (btn) btn.classList.remove('is-busy');
    if (r.error) { toast('مش قادر أبعت، جرّب تاني'); return; }
    inp.value = ''; inp.style.height = '';
    haptic(8);
    var sent = r.data;
    if (sent && !(S.posts || []).some(function (p) { return p.id === sent.id; })) S.posts.push(sent);
    renderMsgs(); renderSpace(); saveSnap();
    toast('وصلت');
  }

  /* ================= real sheets behind the launcher ================= */
  function upcomingSheet() {
    var ups = upcomingItems();
    var html = '<h3 class="sh">اللي جاي</h3>';
    if (!ups.length) html += '<p class="shSub">مفيش مناسبات لسه. ضيف تاريخ وهتلاقيه هنا بالعد التنازلي.</p>';
    var box = openSheet(html + '<div class="sheetOpts" id="upOpts"></div>');
    var g = box.querySelector('#upOpts');
    ups.slice(0, 8).forEach(function (u) {
      var b = el('button', 'sheetOpt'); b.type = 'button';
      b.innerHTML = '<b>' + esc(u.d.title) + '</b><i>' +
        (u.days === 0 ? 'النهارده' : 'فاضل ' + ar(u.days) + ' يوم') + '</i>';
      b.addEventListener('click', function () { closeSheet(); go('dates'); });
      g.appendChild(b);
    });
    if (!ups.length) {
      var add = el('button', 'sheetOpt'); add.type = 'button';
      add.innerHTML = '<b>ضيف تاريخ</b><i>من هنا</i>';
      add.addEventListener('click', function () { closeSheet(); dateSheet(); });
      g.appendChild(add);
    }
  }

  function countersSheet() {
    var ds = S.dates || [];
    var box = openSheet('<h3 class="sh">العدادات</h3><div class="sheetOpts" id="cntOpts"></div>');
    var g = box.querySelector('#cntOpts');
    if (!ds.length) {
      var add = el('button', 'sheetOpt'); add.type = 'button';
      add.innerHTML = '<b>مفيش عدادات لسه</b><i>اضغط لتضيف تاريخ</i>';
      add.addEventListener('click', function () { closeSheet(); dateSheet(); });
      g.appendChild(add); return;
    }
    ds.forEach(function (d) {
      var v = dateValue(d);
      var b = el('button', 'sheetOpt'); b.type = 'button';
      b.innerHTML = '<b>' + esc(d.title) + '</b><i>' + esc(v.num) + ' ' + (d.mode === 'until' ? 'يوم فاضل' : 'يوم') + '</i>';
      b.addEventListener('click', function () { closeSheet(); dateSheet(d); });
      g.appendChild(b);
    });
  }

  function themesSheet() {
    var cur = localStorage.getItem('semsemty.accent') || 'a';
    var box = openSheet('<h3 class="sh">لون المساحة</h3><p class="shSub">بيتغير على الجهاز ده بس.</p><div class="sheetOpts" id="thOpts"></div>');
    var g = box.querySelector('#thOpts');
    [['a', 'بنفسجي', '#a855f7'], ['b', 'سماوي', '#8b5cf6'], ['c', 'وردي', '#d946ef'], ['d', 'نيلي', '#6366f1']].forEach(function (p) {
      var b = el('button', 'sheetOpt' + (cur === p[0] ? ' on' : '')); b.type = 'button';
      b.innerHTML = '<span class="sheetOpt__sw sheetOpt__sw--' + p[0] + '"></span><b>' + esc(p[1]) + '</b>' + (cur === p[0] ? '<i>مختار</i>' : '');
      b.addEventListener('click', function () { haptic(6); applyAccent(p[0]); closeSheet(); toast('اللون اتغير'); });
      g.appendChild(b);
    });
  }

  function applyWall(k) {
    document.body.setAttribute('data-wall', k || 'w0');
    localStorage.setItem('semsemty.wall', k || 'w0');
  }
  function applyFrame(k) {
    document.body.setAttribute('data-frame', k || 'f0');
    localStorage.setItem('semsemty.frame', k || 'f0');
  }

  function wallsSheet() {
    var cur = localStorage.getItem('semsemty.wall') || 'w0';
    var box = openSheet('<h3 class="sh">خلفية الصفحة</h3><p class="shSub">بتتغير على الجهاز ده بس.</p><div class="sheetOpts" id="wlOpts"></div>');
    var g = box.querySelector('#wlOpts');
    [['w0', 'الأصلية', 'w1'], ['w1', 'بنفسجي غامق', 'w1'], ['w2', 'نبيتي', 'w2'], ['w3', 'لبني ليلي', 'w3'], ['w4', 'رمادي هادي', 'w4']].forEach(function (p) {
      var b = el('button', 'sheetOpt' + (cur === p[0] ? ' on' : '')); b.type = 'button';
      b.innerHTML = '<span class="sheetOpt__sw sheetOpt__sw--' + p[2] + '"></span><b>' + esc(p[1]) + '</b>' + (cur === p[0] ? '<i>مختارة</i>' : '');
      b.addEventListener('click', function () { haptic(6); applyWall(p[0] === 'w0' ? 'w0' : p[0]); closeSheet(); toast('الخلفية اتغيرت'); });
      g.appendChild(b);
    });
  }

  function framesSheet() {
    var cur = localStorage.getItem('semsemty.frame') || 'f0';
    var box = openSheet('<h3 class="sh">إطار الصور</h3><p class="shSub">بيبان على الصور في كل الشاشات.</p><div class="sheetOpts" id="frOpts"></div>');
    var g = box.querySelector('#frOpts');
    [['f0', 'من غير إطار', 'f3'], ['f1', 'بنفسجي رفيع', 'f1'], ['f2', 'وردي سميك', 'f2'], ['f3', 'متقطع', 'f3']].forEach(function (p) {
      var b = el('button', 'sheetOpt' + (cur === p[0] ? ' on' : '')); b.type = 'button';
      b.innerHTML = '<span class="sheetOpt__sw sheetOpt__sw--' + p[2] + '"></span><b>' + esc(p[1]) + '</b>' + (cur === p[0] ? '<i>مختار</i>' : '');
      b.addEventListener('click', function () { haptic(6); applyFrame(p[0]); closeSheet(); toast('الإطار اتغير'); });
      g.appendChild(b);
    });
  }

})();

/* perf: stop every animation while the app is backgrounded */
(function(){try{
  var root=document.documentElement;
  function sync(){root.classList.toggle('is-hidden',!!document.hidden);}
  document.addEventListener('visibilitychange',sync);sync();
}catch(e){}
})();
