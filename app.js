/* Semsemty — مساحة بين اتنين. Supabase: anonymous auth + pairing link + private bucket. */
(function () {
  'use strict';

  var SB_URL = 'https://obcdndfgipnwdrqgiptr.supabase.co';
  var SB_KEY = 'sb_publishable_AvZuOolYh-cSWNg0SvtcMw_OSlXRQfy';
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
    me: null, space: null, member: null, members: [], posts: [], dates: [], albums: [],
    urls: {}, tab: 'home', pin: '', tick: null, chan: null, seen: {}, album: 'all', mediaTab: 'all',
    tick: null, rec: null, audio: null, badge: 0, notif: true
  };

  /* ================= boot ================= */
  boot();

  async function boot() {
    paintParticles();
    applyAccent(localStorage.getItem('semsemty.accent') || 'a');
    applyWall(localStorage.getItem('semsemty.wall') || 'w0');
    applyFrame(localStorage.getItem('semsemty.frame') || 'f0');
    S.notif = localStorage.getItem('semsemty.notif') !== '0';
    startTicks();
    S.t0 = Date.now();
    setTimeout(hideSplash, 2600);
    bindLock(); bindShell();

    var pre = null;
    try { pre = JSON.parse(localStorage.getItem('semsemty.space') || 'null'); } catch (e) {}
    S.fast = !!(pre && pre.space_id && localStorage.getItem('semsemty.on') === '1');
    if (S.fast) { S.space = pre; toLock(); }
    try {
      var s = await db.auth.getSession();
      if (!s.data.session) { var r = await db.auth.signInAnonymously(); if (r.error) throw r.error; s = await db.auth.getSession(); }
      S.me = s.data.session.user.id;
    } catch (e) { toast('مش قادر أوصل دلوقتي'); }

    var pair = (location.hash.match(/pair=([A-Za-z0-9]+)/) || [])[1];
    if (pair) {
      var ok = await redeem(pair);
      history.replaceState(null, '', location.pathname + location.search);
      if (ok) { localStorage.setItem('semsemty.on', '1'); return toLock(); }
      toast('اللينك مش شغال أو مستعمل قبل كده');
    }
    if (S.fast) {
      mySpace().then(function (fresh) {
        if (fresh) { S.space = fresh; cacheSpace(); }
        else { localStorage.removeItem('semsemty.space'); localStorage.removeItem('semsemty.on'); }
      });
      return;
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

  async function mySpace() {
    var r = await db.rpc('my_space');
    if (r.error || !r.data || !r.data.length) return null;
    return r.data[0];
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
      '<button class="btn" id="mk" type="button">أنا اللي هبدأ</button>' +
      '<button class="btn btn--ghost" id="paste" type="button">عندي لينك</button>'
    );
    box.querySelector('#mk').addEventListener('click', async function () {
      var nm = S.member && S.member.display_name ? S.member.display_name : '';
      var r = await db.rpc('create_space', { display_name: nm });
      if (r.error) return toast('مش قادر أعمل المساحة');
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
    await loadAll();
    markSeen();
    go(S.tab || 'home');
    subscribe();
    startPoll();
  }

  /* ---------- keep both phones in step ---------- */
  var seenAct = {}, pollT = null, polling = false;
  function markSeen() { (S.activity || []).forEach(function (a) { seenAct[a.id] = 1; }); }
  function startPoll() {
    stopPoll();
    pollT = setInterval(function () {
      if (document.hidden || !S.space) return;
      refreshAll();
    }, 45000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && S.space && !$('#app').hidden) refreshAll();
    });
  }
  function stopPoll() { if (pollT) { clearInterval(pollT); pollT = null; } }
  async function refreshAll() {
    if (polling || !S.space) return;
    polling = true;
    try {
      await Promise.all([loadMembers(), loadDates(), loadAlbums(), loadPosts(), loadActivity(), loadStatuses(), loadGarden(), loadPet()]);
      (S.activity || []).forEach(function (a) {
        if (seenAct[a.id]) return;
        seenAct[a.id] = 1;
        if (!a.actor || a.actor === S.me) return;
        if (a.kind === 'miss') showMoment(ic('heart', 66), 'وحشتيني', 'قالت لك وحشتني دلوقتي', 'قافل');
        else if (a.kind === 'hug') showMoment(ic('hug', 66), 'وصل حضن', 'حضن منها ليك', 'قافل');
        else if (ACT[a.kind]) toast(memberName(a.actor) + ' ' + ACT[a.kind].t);
        if (S.notif) blip(840, .12);
      });
      if (S.tab === 'home') { renderTop(); renderDatesRow(); renderStatusRow(); renderMoodButton(); renderTimeline(); }
      if (S.tab === 'garden') { renderGarden(); renderPet(); }
      if (S.tab === 'gallery') renderGallery();
      if (S.tab === 'voice') renderVoice();
      if (S.tab === 'dates') renderDates();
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
    $('#btnCover').addEventListener('click', function () { pickCover(); });
    var sp = $('#scr-space');
    if (sp) sp.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var fn = SPACE_ACT[b.getAttribute('data-act')];
      if (fn) { haptic(7); fn(); }
    });
    var bc = $('#btnCrop'); if (bc) bc.addEventListener('click', function (e) { e.stopPropagation(); openCrop(); });
    $('#coverEmpty').addEventListener('click', function () { pickCover(); });
    $('#btnCoverDel').addEventListener('click', function (e) { e.stopPropagation(); confirmCoverRemove(); });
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
    var ms = $('#msgSend'); if (ms) ms.addEventListener('click', sendMsg);
    var mi = $('#msgInput');
    if (mi) {
      mi.addEventListener('input', function () { mi.style.height = 'auto'; mi.style.height = Math.min(110, mi.scrollHeight) + 'px'; });
      mi.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); } });
    }
  }

  function go(tab) {
    S.tab = tab;
    ['home', 'space', 'dates', 'gallery', 'voice', 'msgs', 'garden', 'settings'].forEach(function (k) {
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
    if (tab === 'garden') renderGarden();
    if (tab === 'settings') renderSettings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ================= data ================= */
  async function loadAll() {
    if (!S.space) return;
    cacheSpace();
    await Promise.all([loadMembers(), loadDates(), loadAlbums(), loadPosts(), loadActivity(), loadStatuses(), loadGarden(), loadPet()]);
    renderTop(); loadCover();
  }

  async function loadMembers() {
    var r = await db.from('members').select('*').eq('space_id', S.space.space_id);
    S.members = r.data || [];
    S.member = S.members.filter(function (m) { return m.user_id === S.me; })[0] || null;
    if (S.member && S.member.avatar_path) {
      var u = await sign(S.member.avatar_path);
      if (u) { $('#meAvatar').src = u; $('#meAvatar').hidden = false; $('#meAvatarEmpty').hidden = true; }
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
    var r = await db.storage.from('media').createSignedUrl(path, 60 * 60 * 12);
    if (r.data && r.data.signedUrl) { S.urls[path] = r.data.signedUrl; return r.data.signedUrl; }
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
          loadPosts().then(function () { if (S.tab === 'gallery') renderGallery(); if (S.tab === 'voice') renderVoice(); });
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dates', filter: 'space_id=eq.' + sid }, function () {
        schedule('dates', function () {
          loadDates().then(function () { if (S.tab === 'dates') renderDates(); if (S.tab === 'home') renderDatesRow(); });
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'albums', filter: 'space_id=eq.' + sid }, function () {
        schedule('albums', function () { loadAlbums().then(function () { if (S.tab === 'gallery') renderGallery(); }); });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members', filter: 'space_id=eq.' + sid }, function () {
        schedule('members', function () { loadMembers().then(renderTop); });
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
      .on('postgres_changes', { event: '*', schema: 'public', table: 'garden', filter: 'space_id=eq.' + sid }, function () {
        schedule('garden', function () { loadGarden().then(function () { if (S.tab === 'garden') renderGarden(); }); });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pets', filter: 'space_id=eq.' + sid }, function () {
        schedule('pets', function () { loadPet().then(function () { if (S.tab === 'garden') renderPet(); }); });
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
  async function loadCover() {
    var p = S.space && S.space.cover_path;
    if (!p) { $('#coverImg').removeAttribute('src'); coverEmpty(true); return; }
    coverEmpty(false);
    var u = await sign(p);
    if (u) $('#coverImg').src = u; else coverEmpty(true);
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

  function confirmCoverRemove() {
    var b = $('#btnCoverDel');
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
    S.space.cover_path = null; coverEmpty(true);
    if (old) await db.storage.from('media').remove([old]);
    toast('اتشالت'); if (S.tab === 'settings') renderSettings();
  }

  async function setCover(blob, type) {
    var path = S.space.space_id + '/cover-' + Date.now() + '.' + ext(type);
    var up = await db.storage.from('media').upload(path, blob, { contentType: type });
    if (up.error) return toast('مش قادر أحفظ الصورة');
    var r = await db.rpc('set_cover', { p_path: path });
    if (r.error) return toast('مش قادر أحفظ الصورة');
    S.space.cover_path = path;
    var u = await sign(path);
    if (u) { $('#coverImg').src = u; }
    coverEmpty(false);
    applyCrop();
    toast('بقت صورتنا'); if (S.tab === 'settings') renderSettings();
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

  function mediaTile(p) {
    var isVid = p.kind === 'video';
    var box = el('div', 'gitem' + (isVid ? ' gitem--wide gitem--vid' : ''));

    if (isVid) {
      /* video card: header strip + player (no overlays on the controls) */
      var head = el('div', 'gvid__head');
      head.innerHTML = '<span class="gvid__cap">' + esc(p.caption || 'فيديو') + '</span>';
      box.appendChild(head);

      var v = el('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata';
      sign(p.media_path).then(function (u) { if (u) v.src = u; });
      box.appendChild(v);
      return box;
    }

    var img = el('img'); img.alt = ''; img.loading = 'lazy';
    sign(p.media_path).then(function (u) { if (u) img.src = u; });
    img.addEventListener('click', function () {
      if (!img.src) return;
      $('#viewerImg').src = img.src; $('#viewerCap').textContent = p.caption || '';
      $('#viewer').hidden = false;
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
      var out = await shrink(f, 2400, .92);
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
      $('#meAvatar').hidden = false; $('#meAvatarEmpty').hidden = true;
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
      row.appendChild(l); row.appendChild(cap); row.appendChild(del);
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
    settings: function () { go('settings'); }
  };

  function renderSettings() {
    var list = $('#settingsList'); list.innerHTML = '';
    list.className = 'setWrap';
    var hasCover = !!(S.space && S.space.cover_path);
    var posts = S.posts || [];
    var photos = posts.filter(function (p) { return p.kind === 'photo'; }).length;
    var vids = posts.filter(function (p) { return p.kind === 'video'; }).length;
    var voices = posts.filter(function (p) { return p.kind === 'voice'; }).length;
    var other = (S.members || []).filter(function (m) { return m.user_id !== S.me; })[0];

    statStrip('#setStats', [
      { v: ar(photos), t: 'صورة', on: true },
      { v: ar(vids), t: 'فيديو' },
      { v: ar(voices), t: 'صوت' },
      { v: ar((S.dates || []).length), t: 'تاريخ' }
    ]);

    var g1 = setGroupWrap('user', 'حسابي');
    g1.card.appendChild(setRow('صورتي', 'تظهر جنب اسمك في التطبيق', [
      { t: 'غيّر', fn: function () { $('#fileAvatar').click(); } }
    ]));
    g1.card.appendChild(setRow('اسمي', (S.member && S.member.display_name) || 'مش مكتوب', [
      { t: 'عدّل', fn: nameSheet }
    ]));
    var coverBtns = [{ t: hasCover ? 'غيّر' : 'ضيف', fn: pickCover }];
    if (hasCover) coverBtns.push({ t: 'شيل', danger: true, fn: removeCover });
    g1.card.appendChild(setRow('صورة المساحة', 'اللي فوق في أول الشاشة', coverBtns));
    list.appendChild(g1.g);

    var g2 = setGroupWrap('palette', 'المظهر');
    var themes = el('div', 'setRow');
    var tl = el('div', 'setRow__l');
    tl.appendChild(el('b', null, 'لون التطبيق'));
    tl.appendChild(el('span', null, 'بيتغير على الجهاز ده بس'));
    var sw = el('div', 'swatches');
    [['a', '#a855f7'], ['b', '#8b5cf6'], ['c', '#d946ef'], ['d', '#6366f1']].forEach(function (p) {
      var b = el('button', 'swatch' + ((localStorage.getItem('semsemty.accent') || 'a') === p[0] ? ' on' : ''));
      b.type = 'button'; b.style.background = p[1];
      b.addEventListener('click', function () { haptic(6); applyAccent(p[0]); renderSettings(); });
      sw.appendChild(b);
    });
    themes.appendChild(tl); themes.appendChild(sw);
    g2.card.appendChild(themes);
    g2.card.appendChild(setSwitch('حديقتنا بالليل', 'تقدري تخليها نهار وقت ما تحبي', nightOn(), function () {
      localStorage.setItem('semsemty.night', nightOn() ? '0' : '1');
      renderSettings();
      if (S.tab === 'garden') renderGarden();
    }));
    list.appendChild(g2.g);

    var g4 = setGroupWrap('spark', 'المحتوى');
    g4.card.appendChild(setRow('الذكريات', 'ضيف أو عدّل أو امسح أي تاريخ', [{ t: 'افتح', fn: manageDates }]));
    g4.card.appendChild(setRow('الصور والفيديوهات', 'كلام على الصور ومسح', [{ t: 'افتح', fn: manageMedia }]));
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

  function haptic(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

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
  function blip(freq, dur) {
    var a = ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.value = freq || 660;
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.14, a.currentTime + 0.01);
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
    if (!S.space) return;
    var r = await db.from('activity').insert({ space_id: S.space.space_id, actor: S.me, kind: kind, note: note || null });
    if (r.error) { toast('مش قادر أسجّلها دلوقتي'); return; }
    await loadActivity();
    if (S.tab === 'home') renderTimeline();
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

    var tr = el('div', 'garden__tree');
    tr.innerHTML = treeSvg();
    st.appendChild(tr);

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

    if (wateredRecently()) st.classList.add('is-watered');

    var list = S.garden || [];
    if (!list.length) {
      var e = el('div', 'gempty');
      e.innerHTML = '<i class="gempty__ic">' + ic('flower', 34) + '</i>' +
        '<b>الحديقة لسه فاضية</b><span>ازرع أول وردة، وهتظهر عندها على طول</span>';
      st.appendChild(e);
      renderUnlocks();
      return;
    }
    list.forEach(function (p, idx) {
      var w = p.kind === 'tree' ? 96 : p.kind === 'star' ? 40 : p.kind === 'heart' ? 48 : 64;
      var d = el('div', 'plant' + (p.kind === 'tree' ? ' plant--tree' : ''));
      d.style.left = Number(p.x) + '%';
      d.style.top = Number(p.y) + '%';
      d.style.animationDelay = (Math.random() * 3).toFixed(2) + 's, ' + (idx * 0.12).toFixed(2) + 's';
      d.innerHTML = plantSvg(p.kind, p.hue, w) + (p.note ? '<span class="plant__note">' + esc(p.note) + '</span>' : '');
      d.addEventListener('click', function () {
        haptic(6);
        if (p.note) { d.classList.toggle('show'); return; }
        plantSheet(p);
      });
      st.appendChild(d);
    });
    renderUnlocks();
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
    var C = function (l, s2, a) { return 'hsl(' + h + ',' + (s2 || 70) + '%,' + l + '%,' + (a === undefined ? 1 : a) + ')'; };

    /* eyes: mood drives the shape */
    var eyes = '';
    if (m === 'sleep') {
      eyes = '<g class="c-eye"><path d="M74 118q16 14 32 0" stroke="#2b1240" stroke-width="5.5" fill="none" stroke-linecap="round"/></g>' +
             '<g class="c-eye"><path d="M134 118q16 14 32 0" stroke="#2b1240" stroke-width="5.5" fill="none" stroke-linecap="round"/></g>';
    } else if (m === 'love') {
      eyes = '<g class="c-eye"><path d="M90 106c-8-8-22-3.6-22 5.6 0 8.2 12.4 15 22 20.6 9.6-5.6 22-12.4 22-20.6 0-9.2-14-13.6-22-5.6Z" fill="#31154a"/></g>' +
             '<g class="c-eye"><path d="M150 106c-8-8-22-3.6-22 5.6 0 8.2 12.4 15 22 20.6 9.6-5.6 22-12.4 22-20.6 0-9.2-14-13.6-22-5.6Z" fill="#31154a"/></g>';
    } else if (m === 'party') {
      eyes = '<g class="c-eye"><path d="M78 108l12 8-12 8M102 108l-12 8 12 8" stroke="#2b1240" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
             '<g class="c-eye"><path d="M138 108l12 8-12 8M162 108l-12 8 12 8" stroke="#2b1240" stroke-width="5" fill="none" stroke-linecap="round"/></g>';
    } else if (m === 'sad') {
      eyes = '<g class="c-eye"><ellipse cx="90" cy="120" rx="14" ry="15" fill="#2b1240"/><circle cx="85" cy="114" r="4.4" fill="#fff" opacity=".9"/><path d="M76 100q14-6 28 0" stroke="#2b1240" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>' +
             '<g class="c-eye"><ellipse cx="150" cy="120" rx="14" ry="15" fill="#2b1240"/><circle cx="145" cy="114" r="4.4" fill="#fff" opacity=".9"/><path d="M136 100q14-6 28 0" stroke="#2b1240" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>';
    } else if (m === 'angry') {
      eyes = '<g class="c-eye"><ellipse cx="90" cy="120" rx="13" ry="14" fill="#2b1240"/><circle cx="85.5" cy="115" r="4" fill="#fff" opacity=".85"/><path d="M74 102l30 8" stroke="#2b1240" stroke-width="4.4" fill="none" stroke-linecap="round"/></g>' +
             '<g class="c-eye"><ellipse cx="150" cy="120" rx="13" ry="14" fill="#2b1240"/><circle cx="145.5" cy="115" r="4" fill="#fff" opacity=".85"/><path d="M136 110l30-8" stroke="#2b1240" stroke-width="4.4" fill="none" stroke-linecap="round"/></g>';
    } else {
      eyes = '<g class="c-eye"><ellipse cx="90" cy="120" rx="15" ry="16.5" fill="#2b1240"/><ellipse cx="90" cy="120" rx="15" ry="16.5" fill="none" stroke="' + C(86, 90, .55) + '" stroke-width="1.4"/><circle cx="85" cy="113" r="5.2" fill="#fff" opacity=".95"/><circle cx="95" cy="126" r="2.6" fill="#fff" opacity=".55"/></g>' +
             '<g class="c-eye"><ellipse cx="150" cy="120" rx="15" ry="16.5" fill="#2b1240"/><ellipse cx="150" cy="120" rx="15" ry="16.5" fill="none" stroke="' + C(86, 90, .55) + '" stroke-width="1.4"/><circle cx="145" cy="113" r="5.2" fill="#fff" opacity=".95"/><circle cx="155" cy="126" r="2.6" fill="#fff" opacity=".55"/></g>';
    }

    var mouth = m === 'sad' ? '<path d="M112 158q8-6 16 0" stroke="#31154a" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
      : m === 'angry' ? '<path d="M110 156q10 7 20 0" stroke="#31154a" stroke-width="3.6" fill="none" stroke-linecap="round"/>'
      : m === 'sleep' ? '<ellipse cx="120" cy="156" rx="6" ry="7" fill="#31154a" opacity=".75"/>'
      : m === 'party' ? '<path d="M108 150q12 18 24 0q-12 6-24 0Z" fill="#31154a"/>'
      : '<path d="M111 150q9 11 18 0" stroke="#31154a" stroke-width="3.6" fill="none" stroke-linecap="round"/>';

    var stars = '';
    if (m === 'party') {
      stars = '<g class="c-spark">' +
        '<path d="M52 70l3.4 9.2 9.2 3.4-9.2 3.4L52 95l-3.4-9L39.4 82.6l9.2-3.4Z" fill="#fde68a"/>' +
        '<path d="M196 54l2.8 7.6 7.6 2.8-7.6 2.8L196 75l-2.8-7.8-7.6-2.8 7.6-2.8Z" fill="#f0abfc"/>' +
        '<path d="M186 132l2.2 6 6 2.2-6 2.2-2.2 6-2.2-6-6-2.2 6-2.2Z" fill="#c4b5fd"/>' +
        '</g>';
    }
    var zzz = m === 'sleep'
      ? '<g class="c-zzz" fill="#e9d5ff" opacity=".85"><text x="186" y="72" font-size="19" font-weight="800" font-family="Cairo,sans-serif">ز</text>' +
        '<text x="204" y="52" font-size="14" font-weight="800" font-family="Cairo,sans-serif" opacity=".7">ز</text></g>'
      : '';

    return '<svg id="petSvg" class="pet c-pet" viewBox="0 0 240 268" width="100%" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="cBody" cx="42%" cy="30%" r="76%">' +
        '<stop offset="0" stop-color="' + C(92, 88) + '"/><stop offset="46%" stop-color="' + C(72, 78) + '"/>' +
        '<stop offset="100%" stop-color="' + C(42, 62) + '"/></radialGradient>' +
      '<radialGradient id="cBelly" cx="50%" cy="34%" r="70%">' +
        '<stop offset="0" stop-color="' + C(96, 70, .95) + '"/><stop offset="100%" stop-color="' + C(78, 60, .25) + '"/></radialGradient>' +
      '<linearGradient id="cEar" x1="0" y1="1" x2="1" y2="0">' +
        '<stop offset="0" stop-color="' + C(58, 70) + '"/><stop offset="60%" stop-color="' + C(76, 78) + '"/><stop offset="100%" stop-color="' + C(90, 85) + '"/></linearGradient>' +
      '<linearGradient id="cTail" x1="0" y1="1" x2="1" y2="0">' +
        '<stop offset="0" stop-color="' + C(52, 68) + '"/><stop offset="55%" stop-color="' + C(72, 80) + '"/><stop offset="100%" stop-color="' + C(90, 88, .9) + '"/></linearGradient>' +
      '<radialGradient id="cCore" cx="50%" cy="42%" r="52%">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="42%" stop-color="' + C(88, 95, .85) + '"/>' +
        '<stop offset="100%" stop-color="' + C(70, 90, 0) + '"/></radialGradient>' +
      '<radialGradient id="cShadow" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0" stop-color="rgba(0,0,0,.5)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
      '</defs>' +

      '<ellipse cx="120" cy="252" rx="58" ry="13" fill="url(#cShadow)"/>' +
      stars + zzz +

      /* tail: a floating crescent wisp */
      '<g class="c-tail">' +
        '<path d="M168 206c34-2 52-26 46-50-5-19-27-26-40-14 12 3 20 13 18 24-2 14-14 22-28 24Z" fill="url(#cTail)"/>' +
        '<circle cx="200" cy="156" r="3.4" fill="#f5ecff" opacity=".85"/>' +
        '<circle cx="192" cy="178" r="2.4" fill="#f5ecff" opacity=".6"/>' +
      '</g>' +

      /* ears */
      '<g class="c-ear c-ear--l"><path d="M92 78C78 52 66 34 58 24c-6-8 2-16 11-12 12 5 24 24 33 48Z" fill="url(#cEar)"/>' +
        '<path d="M88 70c-8-16-15-27-21-35" stroke="' + C(98, 80, .5) + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
      '<g class="c-ear c-ear--r"><path d="M148 78c14-26 26-44 34-54 6-8-2-16-11-12-12 5-24 24-33 48Z" fill="url(#cEar)"/>' +
        '<path d="M152 70c8-16 15-27 21-35" stroke="' + C(98, 80, .5) + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +

      /* body: a soft teardrop, no legs */
      '<g class="c-body">' +
        '<path d="M120 60c30 0 62 26 70 66 7 34-4 76-24 96-16 16-32 22-46 22s-30-6-46-22c-20-20-31-62-24-96 8-40 40-66 70-66Z" fill="url(#cBody)"/>' +
        '<ellipse cx="120" cy="176" rx="46" ry="52" fill="url(#cBelly)"/>' +
        '<ellipse cx="98" cy="86" rx="26" ry="18" fill="#fff" opacity=".18" transform="rotate(-18 98 86)"/>' +
        /* surface detail: soft spots, freckles and a rim light so the body is not flat */
        '<g opacity=".5">' +
        '<ellipse cx="76" cy="178" rx="13" ry="9" fill="' + C(96, 82, .5) + '" transform="rotate(-16 76 178)"/>' +
        '<ellipse cx="164" cy="196" rx="10" ry="7" fill="' + C(96, 82, .42) + '" transform="rotate(12 164 196)"/>' +
        '<ellipse cx="150" cy="96" rx="8" ry="5.6" fill="' + C(98, 78, .45) + '" transform="rotate(20 150 96)"/>' +
        '</g>' +
        '<g fill="' + C(100, 80, .55) + '">' +
        '<circle cx="72" cy="118" r="1.7"/><circle cx="66" cy="126" r="1.4"/><circle cx="78" cy="127" r="1.2"/>' +
        '<circle cx="168" cy="118" r="1.7"/><circle cx="174" cy="126" r="1.4"/><circle cx="162" cy="127" r="1.2"/>' +
        '</g>' +
        '<path d="M104 240c8 6 24 6 32 0" stroke="' + C(96, 70, .3) + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M148 92c10 14 14 32 12 50" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".16"/>' +
        '<path d="M62 132c-6 40 2 74 22 94" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".14"/>' +
        /* chest core */
        '<circle class="c-core" cx="120" cy="186" r="30" fill="url(#cCore)"/>' +
        '<path class="c-corestar" d="M120 174l3.6 8.4 8.4 3.6-8.4 3.6-3.6 8.4-3.6-8.4-8.4-3.6 8.4-3.6Z" fill="#fff" opacity=".9"/>' +
        /* paws */
        '<ellipse cx="97" cy="228" rx="14" ry="9" fill="' + C(84, 66) + '"/>' +
        '<ellipse cx="143" cy="228" rx="14" ry="9" fill="' + C(84, 66) + '"/>' +
        '<path d="M90 226h14M136 226h14" stroke="' + C(64, 60, .5) + '" stroke-width="1.6" stroke-linecap="round"/>' +
        /* face */
        '<ellipse cx="72" cy="140" rx="12" ry="7" fill="' + C(72, 90, .5) + '"/>' +
        '<ellipse cx="168" cy="140" rx="12" ry="7" fill="' + C(72, 90, .5) + '"/>' +
        /* head tuft + cheek fluff so the silhouette is not a plain egg */
        '<path d="M120 62c-3-10 2-18 10-22-2 7 1 11 6 13-6 1-11 4-16 9Z" fill="' + C(84, 82, .9) + '"/>' +
        '<path d="M52 150c-8-4-14-2-18 3 6 1 9 4 10 9 3-5 5-8 8-12Z" fill="' + C(78, 78, .85) + '"/>' +
        '<path d="M188 150c8-4 14-2 18 3-6 1-9 4-10 9-3-5-5-8-8-12Z" fill="' + C(78, 78, .85) + '"/>' +
        '<g class="c-eyes">' + eyes + '</g>' +
        '<path d="M120 136l-5 6h10Z" fill="' + C(46, 70) + '"/>' +
        mouth +
        /* whisker sparkles */
        '<g stroke="' + C(96, 80, .45) + '" stroke-width="1.8" stroke-linecap="round">' +
        '<path d="M60 128l-14-5M60 136l-15 3"/><path d="M180 128l14-5M180 136l15 3"/></g>' +
      '</g>' +

      petAccSvg(h) +

      /* little crown star, floats above */
      '<g class="c-star">' +
        '<path d="M120 14l4.6 11 11 4.6-11 4.6-4.6 11-4.6-11-11-4.6 11-4.6Z" fill="#fff" opacity=".92"/>' +
        '<circle cx="120" cy="34" r="12" fill="#fff" opacity=".12"/>' +
      '</g>' +
      '</svg>';
  }

  /* ---------- pet accessories ---------- */
  var ACCS = [
    { k: 'none', t: 'زي ما هو' },
    { k: 'hat', t: 'قبعة' },
    { k: 'collar', t: 'طوق' },
    { k: 'flower', t: 'وردة' },
    { k: 'scarf', t: 'وشاح' }
  ];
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
    st.innerHTML = '<div class="petStage__glow"></div><div class="petStage__floor"></div>' +
      '<i class="petStage__spark" style="top:14%;inset-inline-start:18%;animation-delay:.4s"></i>' +
      '<i class="petStage__spark" style="top:22%;inset-inline-start:74%;animation-delay:1.6s"></i>' +
      '<i class="petStage__spark" style="top:33%;inset-inline-start:36%;animation-delay:2.6s"></i>' +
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
      var out = await shrink(blob, 2400, .92);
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
    await loadPosts();
    renderMsgs(); renderSpace();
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
