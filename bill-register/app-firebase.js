/* Aasan Bill Register — Firebase connection, login, staff, photos, AI and settings.
   This file gives the main app the same tools it had on claude.ai:
   claude.use('db' | 'assets' | 'sample' | 'downloads'). */
(function () {
  'use strict';
  var C = window.APP_CONFIG || {};
  var SHOP = 'main';
  var auth = null, fs = null, shopRef = null, shopData = null, user = null;
  var readyRes; var ready = new Promise(function (r) { readyRes = r; });
  var photoCache = {};
  var $ = function (id) { return document.getElementById(id); };
  var low = function (s) { return String(s || '').trim().toLowerCase(); };

  /* ---------- screens ---------- */
  document.head.insertAdjacentHTML('beforeend',
    '<style>' +
    '#gate{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:24px}' +
    '#gate.off{display:none}' +
    '#gate .box{width:100%;max-width:420px;text-align:center}' +
    '#gate img{width:96px;height:96px;border-radius:24px;box-shadow:var(--shd)}' +
    '#gate h1{font-family:"Tiro Devanagari Hindi",Mukta,serif;font-weight:400;font-size:32px;margin:14px 0 4px;color:var(--ac)}' +
    '#gate p{color:var(--mut);font-weight:600;margin:6px 0 18px}' +
    '#gate button{width:100%;min-height:58px;font-size:19px;margin-top:10px}' +
    '#gate .g{background:var(--ac);color:#fff;border:0}' +
    '#gate input{margin-top:6px}' +
    '#gate .err{color:var(--due);font-weight:700;margin-top:12px;white-space:pre-line}' +
    '.hd #setb{background:transparent;border:1.5px solid var(--gold);color:var(--gold);min-height:46px;min-width:46px;border-radius:999px;padding:0 10px;font-size:20px;flex:none}' +
    '.stf{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid var(--line);font-weight:700;overflow-wrap:anywhere}' +
    '.stf:first-child{border-top:0}.stf button{min-height:40px;padding:2px 12px;font-size:14px;color:var(--due);background:var(--dueb);border:0;flex:none}' +
    '</style>');

  document.body.insertAdjacentHTML('afterbegin',
    '<div id="gate"><div class="box">' +
    '<img src="icons/icon-192.png" alt="">' +
    '<h1>Aasan Bill Register</h1>' +
    '<p id="gmsg">Khul raha hai…</p>' +
    '<div id="gbody"></div>' +
    '<div class="err" id="gerr"></div>' +
    '</div></div>');

  document.body.insertAdjacentHTML('beforeend',
    '<div class="ov" id="set"><div class="sh">' +
    '<h2>⚙️ Settings</h2>' +
    '<div class="dl" id="setme"></div>' +
    '<div id="setown">' +
    '<label for="sname">Dukaan ka naam</label><input id="sname" autocomplete="off">' +
    '<div class="sec">👥 Staff</div>' +
    '<div class="mut" style="font-size:14px;margin:0 2px 6px">Staff app kholkar login kare. Use jo <b>Login code</b> dikhe, woh yahan daalein (ya unka Gmail).</div>' +
    '<div class="lst" id="sstaff"></div>' +
    '<div class="row" style="margin-top:8px"><input id="semail" placeholder="Login code ya Gmail" autocomplete="off"><button id="sadd" class="p" style="flex:0 0 auto">+ Jodein</button></div>' +
    '<div class="sec">🤖 Bill ki photo se AI (Gemini)</div>' +
    '<label for="skey">Gemini API key</label><input id="skey" type="password" autocomplete="off" placeholder="AIza…">' +
    '<label for="smodel">Model ka naam</label><input id="smodel" autocomplete="off">' +
    '<div class="sec">📦 Purana data</div>' +
    '<input type="file" id="sfile" accept=".json,application/json" hidden>' +
    '<button id="simp" style="width:100%">📥 Purana data import (backup file)</button>' +
    '<div class="msg" id="simsg"></div>' +
    '<button id="ssave" class="p" style="width:100%;margin-top:8px">✅ Settings save karein</button>' +
    '</div>' +
    '<button id="sdl" style="width:100%;margin-top:8px">📲 App phone me download karein</button>' +
    '<div class="msg" id="smsg"></div>' +
    '<button id="sout" style="width:100%;margin-top:8px;color:var(--due)">Logout</button>' +
    '<button id="sx" style="width:100%;margin-top:8px">Band karein</button>' +
    '<div style="text-align:center;color:var(--mut);font-size:13px;margin-top:12px"><a href="privacy.html" style="color:var(--mut)">Privacy policy</a> · v1.0</div>' +
    '</div></div>');

  var head = document.querySelector('.hd .t');
  if (head) {
    var rep = $('rep');
    var wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;gap:6px;flex:none';
    var sb = document.createElement('button');
    sb.id = 'setb'; sb.textContent = '⚙️'; sb.setAttribute('aria-label', 'Settings');
    rep.parentNode.insertBefore(wrap, rep); wrap.appendChild(sb); wrap.appendChild(rep);
  }

  function gate(msg, html, err) {
    var g = $('gate'); if (!msg) { g.classList.add('off'); return; }
    g.classList.remove('off');
    $('gmsg').textContent = msg; $('gbody').innerHTML = html || ''; $('gerr').textContent = err || '';
  }
  function errText(e) {
    var c = e && e.code || '';
    if (c === 'auth/network-request-failed' || c === 'unavailable') return 'Internet nahi mil raha. Net chalu karke dobara koshish karein.';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return 'Login beech me band ho gaya. Dobara dabayein.';
    if (c === 'auth/unauthorized-domain') return 'Yeh website Firebase me "Authorized domains" me nahi hai (SETUP.md ka Step 3 dekhein).';
    return 'Kuch gadbad hui (' + (c || 'error') + ': ' + ((e && e.message) || '').slice(0, 160) + '). Dobara koshish karein.';
  }

  /* ---------- "Download app" button (like the Diwali app) ---------- */
  var a2hs = null;
  var standalone = function () { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '#dlbar{display:none;align-items:center;gap:10px;background:var(--card);border:1.5px solid var(--gold);border-radius:16px;padding:10px 12px;margin-bottom:12px;box-shadow:var(--shd)}' +
    '#dlbar.on{display:flex}#dlbar img{width:44px;height:44px;border-radius:12px;flex:none}' +
    '#dlbar .tx{flex:1 1 auto;min-width:0;font-weight:800;line-height:1.25;font-size:16px}#dlbar .tx small{display:block;font-weight:600;color:var(--mut);font-size:13px}' +
    '#dlbar button{flex:none;min-height:46px;background:var(--ac);color:#fff;border:0;border-radius:12px;padding:6px 14px}' +
    '#dlbar .x{background:transparent;color:var(--mut);min-width:36px;padding:0 6px}' +
    '#dlhelp{display:none;background:var(--ptb);border-radius:14px;padding:10px 12px;margin:-4px 0 12px;font-weight:600;font-size:15px;white-space:pre-line}' +
    '</style>');
  var qbar = document.querySelector('.qbar');
  if (qbar) qbar.insertAdjacentHTML('beforebegin',
    '<div id="dlbar"><img src="icons/icon-192.png" alt=""><div class="tx">Bill Register app<small>Phone me alag app</small></div>' +
    '<button id="dlgo">📲 Download</button><button class="x" id="dlx" aria-label="Band karein">✕</button></div><div id="dlhelp"></div>');
  function showDl(on) { var b = $('dlbar'); if (b) b.classList.toggle('on', !!on && !standalone()); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); a2hs = e; try { if (sessionStorage.getItem('dlx')) return; } catch (_) {} showDl(true); });
  window.addEventListener('appinstalled', function () { a2hs = null; showDl(false); var h = $('dlhelp'); if (h) { h.style.display = 'block'; h.textContent = '✔ App download ho gaya! Home screen par maroon ₹ wala "Bill Register" icon dekhein.'; } });
  function doInstall() {
    var h = $('dlhelp');
    if (a2hs) {
      a2hs.prompt();
      a2hs.userChoice.then(function (c) { if (c && c.outcome === 'accepted') showDl(false); a2hs = null; }).catch(function () {});
      return;
    }
    if (!h) return;
    h.style.display = 'block';
    h.textContent = standalone()
      ? '✔ Aap pehle se app me hain.'
      : (/iphone|ipad/i.test(navigator.userAgent)
        ? 'iPhone: neeche Share ⬆️ dabayein → "Add to Home Screen".'
        : 'App pehle se phone me download ho chuka hai — phone ki app list me "Bill Register" (maroon ₹ icon) dhoondhein.\nNa mile to Chrome ⋮ menu → "Install app" / "Add to Home screen".');
  }
  if ($('dlgo')) $('dlgo').onclick = doInstall;
  if ($('dlx')) $('dlx').onclick = function () { showDl(false); try { sessionStorage.setItem('dlx', '1'); } catch (_) {} };

  /* ---------- check config ---------- */
  var F = C.firebase || {};
  if (!window.firebase || !F.apiKey || !F.projectId) {
    gate('App abhi setup nahi hua hai.', '', 'bill-register/config.js me Firebase ki jaankari bharein (SETUP.md ka Step 2).');
    window.claude = { use: function () { return new Promise(function () {}); } };
    return;
  }
  var cfg = Object.assign({}, F);
  if (/\.(web\.app|firebaseapp\.com)$/.test(location.hostname)) cfg.authDomain = location.hostname;
  firebase.initializeApp(cfg);
  auth = firebase.auth();
  fs = firebase.firestore();
  try { fs.settings({ experimentalAutoDetectLongPolling: true, merge: true }); } catch (_) {}
  fs.enablePersistence({ synchronizeTabs: true }).catch(function () {});
  shopRef = fs.collection('shops').doc(SHOP);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  /* ---------- login ---------- */
  function showLogin(err) {
    gate('Apne Google (Gmail) account se login karein.',
      '<button class="g" id="glogin">G &nbsp;Google se login karein</button>', err);
    $('glogin').onclick = login;
  }
  function login() {
    var p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    $('gerr').textContent = '';
    auth.signInWithPopup(p).catch(function (e) {
      var c = e && e.code;
      if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment' || c === 'auth/web-storage-unsupported') {
        auth.signInWithRedirect(p).catch(function (e2) { showLogin(errText(e2)); });
      } else showLogin(errText(e));
    });
  }
  auth.getRedirectResult().catch(function (e) { showLogin(errText(e)); });

  function mailOf(u) {
    if (!u) return '';
    if (u.email) return u.email;
    var p = (u.providerData || []).filter(function (x) { return x && x.email; })[0];
    return p ? p.email : '';
  }
  function codeHtml(u) {
    return '<div class="dl" style="text-align:left;margin-top:14px"><div style="font-weight:800">Aapka login code</div>' +
      '<div id="gcode" style="font-family:monospace;font-size:15px;word-break:break-all;margin:6px 0"></div>' +
      '<button id="gcopy" style="width:100%;min-height:46px;margin-top:4px">📋 Code copy karein</button></div>';
  }
  function fillCode(u) {
    if (!$('gcode')) return; $('gcode').textContent = u.uid;
    $('gcopy').onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(u.uid) : Promise.reject()).then(function () { $('gcopy').textContent = '✔ Copy ho gaya'; })
        .catch(function () { var r = document.createRange(); r.selectNodeContents($('gcode')); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); $('gcopy').textContent = 'Code ko dabakar copy karein'; });
    };
  }
  function isOwnerLogin(u, em) { return (!!C.ownerUid && u.uid === C.ownerUid) || (!!em && low(em) === low(C.ownerEmail)); }
  auth.onAuthStateChanged(function (u) {
    user = u;
    if (!u) { showLogin(); return; }
    var uEmail = mailOf(u);
    gate('Dukaan khul rahi hai…');
    var timedOut = false;
    var tmr = setTimeout(function () {
      timedOut = true;
      gate('Database se jud nahi paaye.', '<button class="g" id="gre">Dobara koshish karein</button><button id="glo">Logout</button>',
        '20 second me database ne jawab nahi diya.\n1) Net check karein.\n2) Firebase me Firestore database "(default)" naam se, "Standard" edition me bana ho.\nLogin: ' + (uEmail || ''));
      $('gre').onclick = function () { location.reload(); };
      $('glo').onclick = function () { auth.signOut(); };
    }, 20000);
    shopRef.get().then(function (d) {
      if (timedOut) return; clearTimeout(tmr);
      if (!d.exists) {
        if (isOwnerLogin(u, uEmail)) {
          gate('Namaste! Pehli baar setup — apni dukaan ka naam likhein.',
            '<input id="gshop" placeholder="Jaise: Sharma Kirana Store" autocomplete="off"><button class="g" id="gcreate">✅ Dukaan banayein</button><button id="glo">Logout</button>');
          $('gcreate').onclick = function () {
            var n = $('gshop').value.trim() || 'Meri Dukaan';
            shopRef.set({ name: n, owner: u.uid, ownerEmail: low(uEmail), emails: [], members: [], ai_key: '', ai_model: C.geminiModel || 'gemini-3.5-flash', created: Date.now() })
              .then(function () { location.reload(); })
              .catch(function (e) { $('gerr').textContent = errText(e) + '\nFirestore rules me malik ka login code sahi daala hai? (SETUP.md ka Step 4)'; });
          };
          $('glo').onclick = function () { auth.signOut(); };
        } else {
          gate('Dukaan abhi bani nahi hai.', codeHtml(u) + '<button id="glo">Logout</button>',
            'Malik pehle login karke dukaan banayein. Agar aap hi malik hain, to upar ka login code setup karne wale ko bhejein.' + (uEmail ? '\nLogin: ' + uEmail : ''));
          fillCode(u);
          $('glo').onclick = function () { auth.signOut(); };
        }
        return;
      }
      shopData = d.data();
      shopRef.onSnapshot(function (x) { if (x.exists) { shopData = x.data(); if ($('set').classList.contains('on')) fillSettings(); } }, function () {});
      gate(null);
      readyRes();
    }).catch(function (e) {
      if (timedOut) return; clearTimeout(tmr);
      if (e && e.code === 'permission-denied') {
        u.getIdTokenResult().then(function (r) {
          var c = r.claims || {}, idt = (c.firebase && c.firebase.identities) || {};
          $('gerr').textContent += '\n\n[Jaanch] token email: ' + (c.email || 'nahi') + ' · verified: ' + String(c.email_verified) + ' · login: ' + ((c.firebase && c.firebase.sign_in_provider) || '?') + ' · google: ' + (idt['google.com'] ? 'haan' : 'nahi') + ' · uid: ' + u.uid;
        }).catch(function () {});
        gate('Aapko is dukaan me jagah nahi mili.', codeHtml(u) + '<button id="glo">Doosre account se login karein</button>',
          'Upar ka login code dukaan ke malik ko bhejein. Woh ⚙️ Settings → Staff me ise jod dein, phir app dobara kholein.' + (uEmail ? '\nLogin: ' + uEmail : ''));
        fillCode(u);
        $('glo').onclick = function () { auth.signOut(); };
      } else {
        gate('Dukaan nahi khul paayi.', '<button class="g" id="gre">Dobara koshish karein</button>', errText(e));
        $('gre').onclick = function () { location.reload(); };
      }
    });
  });

  /* ---------- tools for the main app ---------- */
  function blobToDataURL(blob, max, q) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(blob), im = new Image();
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        res(c.toDataURL('image/jpeg', q));
      };
      im.onerror = function (e) { URL.revokeObjectURL(u); rej(e); };
      im.src = u;
    });
  }
  function rid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  var db = { collection: function (n) { return shopRef.collection(n); } };

  var assets = {
    upload: function (blob) {
      return blobToDataURL(blob, 1000, 0.6).then(function (d) {
        if (d.length > 900000) return blobToDataURL(blob, 700, 0.5);
        return d;
      }).then(function (d) {
        var id = rid('p');
        photoCache[id] = d;
        return shopRef.collection('photos').doc(id).set({ d: d, t: Date.now() }).then(function () { return { id: id }; });
      });
    }
  };
  window.__getPhoto = function (id) {
    if (!id) return Promise.resolve('');
    if (photoCache[id]) return Promise.resolve(photoCache[id]);
    return shopRef.collection('photos').doc(id).get().then(function (d) {
      var v = d.exists ? d.data().d : ''; photoCache[id] = v; return v;
    });
  };

  var MIME = { xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', json: 'application/json' };
  var downloads = {
    save: function (o) {
      var ext = String(o.filename).split('.').pop(), type = MIME[ext] || 'application/octet-stream';
      var blob = new Blob([o.data], { type: type });
      var file = null; try { file = new File([blob], o.filename, { type: type }); } catch (_) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: o.filename }).catch(function (e) {
          if (e && e.name === 'AbortError') { var er = new Error('declined'); er.code = 'declined'; throw er; }
          plainDownload(blob, o.filename);
        });
      }
      plainDownload(blob, o.filename);
      return Promise.resolve();
    }
  };
  function plainDownload(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
  }

  var sample = {
    json: function (prompt, opt) {
      var key = shopData && shopData.ai_key;
      if (!key) { var e0 = new Error('no key'); e0.code = 'no_key'; return Promise.reject(e0); }
      var model = (shopData.ai_model || C.geminiModel || 'gemini-3.5-flash').trim();
      return blobToDataURL(opt.images[0], 1400, 0.85).then(function (d) {
        return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            contents: [{ parts: [{ inlineData: { mimeType: 'image/jpeg', data: d.split(',')[1] } }, { text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0 }
          })
        });
      }).then(function (r) {
        if (r.status === 429) { var e1 = new Error('rate'); e1.code = 'rate_limited'; throw e1; }
        if (!r.ok) throw new Error('AI error ' + r.status);
        return r.json();
      }).then(function (j) {
        var parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
        var t = parts.map(function (p) { return p.text || ''; }).join('').replace(/^```(json)?/i, '').replace(/```$/, '').trim();
        return JSON.parse(t);
      });
    }
  };

  window.claude = {
    use: function (name) {
      return ready.then(function () {
        if (name === 'db') return db;
        if (name === 'assets') return assets;
        if (name === 'downloads') return downloads;
        if (name === 'sample') return (shopData && shopData.ai_key) ? sample : null;
        return null;
      });
    }
  };

  /* ---------- settings ---------- */
  var isOwner = function () { return user && shopData && shopData.owner === user.uid; };
  function sheetOn(on) { $('set').classList.toggle('on', on); }
  function fillSettings() {
    var me = $('setme'); me.textContent = '';
    var a = document.createElement('div'); a.style.fontWeight = '800'; a.textContent = (shopData && shopData.name) || 'Meri Dukaan'; me.appendChild(a);
    var b = document.createElement('div'); b.textContent = 'Login: ' + (mailOf(user) || ('code ' + user.uid)) + (isOwner() ? ' (Malik)' : ' (Staff)'); me.appendChild(b);
    $('setown').style.display = isOwner() ? '' : 'none';
    if (!isOwner()) return;
    if (document.activeElement !== $('sname')) $('sname').value = shopData.name || '';
    if (document.activeElement !== $('skey')) $('skey').value = shopData.ai_key || '';
    if (document.activeElement !== $('smodel')) $('smodel').value = shopData.ai_model || C.geminiModel || 'gemini-3.5-flash';
    var L = $('sstaff'); L.textContent = '';
    var em = (shopData.emails || []).map(function (x) { return { v: x, f: 'emails', t: x }; })
      .concat((shopData.members || []).map(function (x) { return { v: x, f: 'members', t: 'Code: ' + x.slice(0, 6) + '…' + x.slice(-4) }; }));
    if (!em.length) { var e = document.createElement('div'); e.className = 'stf'; e.style.color = 'var(--mut)'; e.textContent = 'Abhi koi staff nahi jodaa.'; L.appendChild(e); }
    em.forEach(function (x) {
      var r = document.createElement('div'); r.className = 'stf';
      var s = document.createElement('span'); s.textContent = x.t;
      var d = document.createElement('button'); d.textContent = 'Hatayein';
      d.onclick = function () { var u = {}; u[x.f] = firebase.firestore.FieldValue.arrayRemove(x.v); shopRef.update(u).catch(function () { setMsg('Hata nahi paaye.', 1); }); };
      r.appendChild(s); r.appendChild(d); L.appendChild(r);
    });
  }
  function setMsg(t, bad) { var m = $('smsg'); m.textContent = t; m.className = 'msg ' + (bad ? 'bad' : 'good'); }
  $('setb').onclick = function () { if (!shopData) return; setMsg(''); fillSettings(); sheetOn(true); };
  $('sx').onclick = function () { sheetOn(false); };
  $('sdl').onclick = function () { sheetOn(false); doInstall(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  $('sout').onclick = function () { auth.signOut().then(function () { location.reload(); }); };
  $('sadd').onclick = function () {
    var raw = $('semail').value.trim(), isMail = raw.indexOf('@') > -1, v = isMail ? low(raw) : raw.replace(/\s+/g, '');
    if (isMail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { setMsg('Sahi Gmail likhein, jaise naam@gmail.com', 1); return; }
    if (!isMail && !/^[A-Za-z0-9]{20,40}$/.test(v)) { setMsg('Login code poora paste karein (staff ki app screen par dikhta hai).', 1); return; }
    var up = {}; up[isMail ? 'emails' : 'members'] = firebase.firestore.FieldValue.arrayUnion(v);
    shopRef.update(up)
      .then(function () { $('semail').value = ''; setMsg('✔ Jud gaya. Ab woh app dobara kholkar istemal kar sakte hain.'); })
      .catch(function () { setMsg('Jod nahi paaye, phir koshish karein.', 1); });
  };
  $('ssave').onclick = function () {
    var keyChanged = ($('skey').value.trim() !== (shopData.ai_key || '')) || ($('smodel').value.trim() !== (shopData.ai_model || ''));
    shopRef.update({ name: $('sname').value.trim() || 'Meri Dukaan', ai_key: $('skey').value.trim(), ai_model: $('smodel').value.trim() || 'gemini-3.5-flash' })
      .then(function () {
        setMsg('✔ Save ho gaya.' + (keyChanged ? ' App dobara khul raha hai…' : ''));
        if (keyChanged) setTimeout(function () { location.reload(); }, 1200);
      })
      .catch(function () { setMsg('Save nahi hua, phir koshish karein.', 1); });
  };

  /* ---------- import from the claude.ai backup ---------- */
  $('simp').onclick = function () { $('sfile').click(); };
  $('sfile').onchange = function (e) {
    var f = e.target.files[0]; e.target.value = ''; if (!f) return;
    var m = $('simsg'); m.className = 'msg'; m.textContent = '⏳ File padh rahe hain…';
    f.text().then(function (t) {
      var j = JSON.parse(t);
      if (!j || !Array.isArray(j.bills)) throw new Error('bad file');
      var list = j.bills, done = 0, skipped = 0;
      var billsCol = shopRef.collection('bills'), photosCol = shopRef.collection('photos');
      function one(b) {
        var x = {}; Object.keys(b).forEach(function (k) { if (b[k] !== undefined) x[k] = b[k]; });
        var id = String(x.id || rid('b')); delete x.id;
        var img = x.imgData; delete x.imgData; x.img = '';
        if (typeof x.ts !== 'number') { skipped++; return Promise.resolve(); }
        var p = Promise.resolve();
        if (img && img.length < 1000000) { var pid = 'p' + id; x.img = pid; p = photosCol.doc(pid).set({ d: img, t: x.ts }); }
        return p.then(function () { return billsCol.doc(id).set(x); }).then(function () {
          done++; m.textContent = '⏳ ' + done + '/' + list.length + ' bill import hue…';
        });
      }
      var i = 0;
      function next() {
        var chunk = list.slice(i, i + 8); i += 8;
        if (!chunk.length) return Promise.resolve();
        return Promise.all(chunk.map(one)).then(next);
      }
      return next().then(function () {
        m.className = 'msg good';
        m.textContent = '✔ ' + done + ' bill import ho gaye.' + (skipped ? ' (' + skipped + ' kharab entry chhod di)' : '') + ' Dobara import karne par bill do baar nahi banenge.';
      });
    }).catch(function () {
      m.className = 'msg bad';
      m.textContent = 'Yeh sahi backup file nahi hai. Purane app ki Report → "Poora data backup" wali file chunein.';
    });
  };
})();
