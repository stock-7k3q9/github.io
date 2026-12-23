/* Barcode scanner shared by Count and Audit Check.
   Uses the phone camera on this device. Nothing is recorded or uploaded.
   Remembered item names are stored on this device only (localStorage "qsc_items"). */
(function () {
  "use strict";
  var KEY = "qsc_items";

  function readMap() {
    try {
      var m = JSON.parse(localStorage.getItem(KEY) || "{}");
      return m && typeof m === "object" ? m : {};
    } catch (e) { return {}; }
  }
  function lookup(code) {
    var m = readMap();
    return Object.prototype.hasOwnProperty.call(m, code) ? String(m[code]) : "";
  }
  function writeMap(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
  function has(m, k) { return Object.prototype.hasOwnProperty.call(m, k); }
  function remove(code) { var m = readMap(); delete m[code]; writeMap(m); }
  function rename(code, name) {
    name = String(name || "").trim().slice(0, 80);
    var m = readMap();
    if (!code || !name || !has(m, code)) return false;
    m[code] = name; writeMap(m); return true;
  }
  function clearAll() { try { localStorage.removeItem(KEY); } catch (e) {} }
  // Used when restoring a backup: names in the backup win over names already here.
  function merge(obj) {
    if (!obj || typeof obj !== "object") return;
    var m = readMap();
    Object.keys(obj).slice(0, 500).forEach(function (k) {
      var code = String(k).slice(0, 40), v = String(obj[k] == null ? "" : obj[k]).trim().slice(0, 80);
      if (code && v) { delete m[code]; m[code] = v; }
    });
    var keys = Object.keys(m);
    if (keys.length > 500) keys.slice(0, keys.length - 500).forEach(function (k) { delete m[k]; });
    writeMap(m);
  }
  function saveName(code, name) {
    code = String(code || "").slice(0, 40);
    name = String(name || "").trim().slice(0, 80);
    if (!code || !name || name === code) return;
    var m = readMap();
    delete m[code];
    m[code] = name; // re-adding moves it to the end, so the newest are kept
    var keys = Object.keys(m);
    if (keys.length > 500) keys.slice(0, keys.length - 500).forEach(function (k) { delete m[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {}
  }

  var css = ".nm-head{font-size:13px;color:var(--muted);margin:0 0 8px}" +
    ".nm-search{width:100%;height:44px;font-size:16px;font-weight:400;margin:0 0 6px}" +
    ".nm-row{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line)}" +
    ".nm-t{flex:1;min-width:0}.nm-t b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".nm-t small{display:block;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}" +
    ".nm-row input{flex:1;min-width:0;height:44px;font-size:16px;font-weight:500}" +
    ".nm-b{display:flex;gap:6px;flex:none}.nm-b button{min-height:40px;padding:0 12px;font-size:14px}.nm-b .nm-d{color:var(--danger)}" +
    ".nm-all{width:100%;margin-top:8px;min-height:44px;background:transparent;color:var(--danger)}" +
    ".scn{position:fixed;top:0;right:0;bottom:0;left:0;z-index:1000;background:#000;color:#fff;font:16px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
    ".scn video{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover}" +
    ".scn .bar{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;gap:12px;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 24px;background:linear-gradient(rgba(0,0,0,.65),transparent)}" +
    ".scn button{font:inherit;font-weight:600;color:#fff;background:rgba(255,255,255,.2);border:0;border-radius:14px;min-height:46px;padding:0 18px;cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}" +
    ".scn button:active{opacity:.7}.scn button[hidden]{display:none}" +
    ".scn .mi{display:flex;gap:8px;max-width:460px;margin:0 auto}.scn .mi[hidden]{display:none}" +
    ".scn .mi input{flex:1;min-width:0;height:48px;border-radius:12px;border:0;padding:0 14px;font:inherit;font-size:17px;font-weight:600;text-transform:uppercase;color:#111;background:#fff}" +
    ".scn .frame{position:absolute;left:50%;top:42%;width:min(84vw,560px);aspect-ratio:2.4/1;transform:translate(-50%,-50%);border:3px solid rgba(255,255,255,.95);border-radius:18px;box-shadow:0 0 0 100vmax rgba(0,0,0,.5)}" +
    ".scn .frame.off{display:none}" +
    ".scn .bot{position:absolute;left:0;right:0;bottom:0;padding:32px 20px calc(18px + env(safe-area-inset-bottom,0px));text-align:center;background:linear-gradient(transparent,rgba(0,0,0,.75))}" +
    ".scn .msg{margin:0 auto 14px;max-width:420px}" +
    ".scn-note{position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);max-width:min(88vw,460px);background:rgba(28,32,40,.96);color:#fff;border-radius:14px;padding:11px 16px;font:15px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;z-index:999;text-align:center}";
  var styled = false;
  function addStyle() {
    if (styled) return;
    var s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
    styled = true;
  }

  var zxPromise = null;
  function loadZX() {
    if (window.ZXing) return Promise.resolve();
    if (zxPromise) return zxPromise;
    zxPromise = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "zxing.min.js";
      s.onload = function () { res(); };
      s.onerror = function () { zxPromise = null; rej(new Error("load")); };
      document.head.appendChild(s);
    });
    return zxPromise;
  }

  var noteTimer = 0;
  function say(text) {
    addStyle();
    var old = document.querySelector(".scn-note");
    if (old) old.remove();
    var n = document.createElement("div");
    n.className = "scn-note";
    n.setAttribute("role", "status");
    n.textContent = text;
    document.body.appendChild(n);
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { n.remove(); }, 3200);
  }

  // Resolves with {code, format}, or null if the person cancels or the camera cannot be used.
  function open(opts) {
    opts = opts || {};
    addStyle();
    return new Promise(function (resolve) {
      var prevFocus = document.activeElement;
      var ov = document.createElement("div");
      ov.className = "scn";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.setAttribute("aria-label", "Scan a barcode");
      ov.innerHTML =
        '<video playsinline muted autoplay></video>' +
        '<div class="frame"></div>' +
        '<div class="bar"><button type="button" class="cx">Cancel</button><button type="button" class="tc" hidden>Light</button></div>' +
        '<div class="bot"><p class="msg" role="status">Starting the camera\u2026</p><button type="button" class="mn">Type it instead</button>' +
        '<div class="mi" hidden><input type="text" class="mt" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="24" aria-label="Type it here"><button type="button" class="mok">Use</button><button type="button" class="mcl" hidden>Clear</button></div></div>';
      document.body.appendChild(ov);
      var video = ov.querySelector("video"), frame = ov.querySelector(".frame"),
          msg = ov.querySelector(".msg"), cx = ov.querySelector(".cx"),
          tc = ov.querySelector(".tc"), mn = ov.querySelector(".mn"),
          mi = ov.querySelector(".mi"), mt = ov.querySelector(".mt"), mok = ov.querySelector(".mok"), mcl = ov.querySelector(".mcl");
      var done = false, timer = 0, torchOn = false;

      function cleanup() {
        clearTimeout(timer);
        try {
          var st = video.srcObject;
          if (st) st.getTracks().forEach(function (t) { t.stop(); });
        } catch (e) {}
        document.removeEventListener("keydown", onKey);
        ov.remove();
        try { if (prevFocus && prevFocus.focus) prevFocus.focus(); } catch (e) {}
      }
      function finish(val) {
        if (done) return;
        done = true;
        cleanup();
        resolve(val);
      }
      function showManual() {
        mi.hidden = false; mn.hidden = true;
        mt.placeholder = opts.placeholder || "Type it here";
        mt.value = opts.current || "";
        mcl.hidden = !opts.current;
        setTimeout(function () { try { mt.focus(); mt.select(); } catch (e) {} }, 50);
      }
      mok.onclick = function () { var v = mt.value.trim().toUpperCase(); if (v) finish({ code: v, typed: true }); };
      mcl.onclick = function () { finish({ code: "", cleared: true }); };
      mt.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); mok.click(); } });
      function fail(text) {
        frame.className = "frame off";
        msg.textContent = text;
        tc.hidden = true;
        if (opts.manual) showManual(); else mn.textContent = "Close";
      }
      function onKey(e) { if (e.key === "Escape") finish(null); }
      document.addEventListener("keydown", onKey);
      cx.onclick = function () { finish(null); };
      mn.onclick = function () { if (opts.manual) showManual(); else finish(null); };
      try { cx.focus(); } catch (e) {}

      if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
        fail("This device cannot use the camera here. Type the number instead.");
        return;
      }

      loadZX().then(function () {
        if (done) return;
        var Z = window.ZXing, F = Z.BarcodeFormat, hints = new Map();
        hints.set(Z.DecodeHintType.POSSIBLE_FORMATS,
          [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.CODE_128, F.CODE_39, F.ITF, F.QR_CODE, F.DATA_MATRIX]);
        hints.set(Z.DecodeHintType.TRY_HARDER, true);
        var mfr = new Z.MultiFormatReader();
        var canvas = document.createElement("canvas");
        var ctx = canvas.getContext("2d", { willReadFrequently: true });
        return navigator.mediaDevices.getUserMedia(
          { audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } }
        ).then(function (stream) {
          if (done) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
          video.srcObject = stream;
          return Promise.resolve(video.play()).catch(function () {}).then(function () {
            if (done) return;
            msg.textContent = opts.title || "Point the camera at the barcode";
            try {
              var tr = stream.getVideoTracks()[0];
              var caps = tr && tr.getCapabilities ? tr.getCapabilities() : {};
              if (caps && caps.torch) {
                tc.hidden = false;
                tc.onclick = function () {
                  torchOn = !torchOn;
                  tr.applyConstraints({ advanced: [{ torch: torchOn }] }).catch(function () { torchOn = !torchOn; });
                  tc.textContent = torchOn ? "Light off" : "Light";
                };
              }
            } catch (e) {}
            // Read a frame about eight times a second until a code is found.
            (function tick() {
              if (done) return;
              try {
                var vw = video.videoWidth, vh = video.videoHeight;
                if (vw && vh) {
                  var sc = Math.min(1, 1280 / Math.max(vw, vh));
                  canvas.width = Math.round(vw * sc);
                  canvas.height = Math.round(vh * sc);
                  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                  var bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas)));
                  var res = mfr.decode(bmp, hints);
                  if (res && !done) {
                    try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
                    finish({ code: String(res.getText()).trim(), format: F[res.getBarcodeFormat()] });
                    return;
                  }
                }
              } catch (e) { /* nothing readable in this frame yet */ }
              timer = setTimeout(tick, 120);
            })();
          });
        });
      }).catch(function (e) {
        var n = e && e.name;
        if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") {
          fail("Camera access is off. Allow the camera for this app in your phone's settings, or type the number instead.");
        } else if (n === "NotFoundError" || n === "OverconstrainedError" || n === "DevicesNotFoundError") {
          fail("No camera was found. Type the number instead.");
        } else if (e && e.message === "load") {
          fail("The scanner could not load. Connect to the internet once, then try again.");
        } else {
          fail("The camera could not start. Type the number instead.");
        }
      });
    });
  }

  // ---- Saved item names: view, rename, delete ----
  var filterText = "", editing = "", armed = "", armTimer = 0;
  function renderNames() {
    var box = document.getElementById("namesBox");
    if (!box) return;
    addStyle();
    var m = readMap(), codes = Object.keys(m).reverse();
    box.textContent = "";
    var head = document.createElement("div");
    head.className = "nm-head";
    head.textContent = codes.length ? codes.length + " saved. Scan an item, change its name, and save to update it." : "None yet. Scan a barcode and give it a name.";
    box.appendChild(head);
    if (!codes.length) return;
    if (codes.length > 6) {
      var q = document.createElement("input");
      q.type = "search"; q.className = "nm-search"; q.placeholder = "Search names or numbers"; q.value = filterText;
      q.setAttribute("aria-label", "Search saved names");
      q.addEventListener("input", function () { filterText = q.value; renderNames(); var n = document.querySelector(".nm-search"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
      box.appendChild(q);
    }
    var f = filterText.trim().toLowerCase();
    codes.filter(function (c) { return !f || c.toLowerCase().indexOf(f) >= 0 || String(m[c]).toLowerCase().indexOf(f) >= 0; }).forEach(function (c) {
      var row = document.createElement("div"); row.className = "nm-row";
      var t = document.createElement("div"); t.className = "nm-t";
      var b = document.createElement("div"); b.className = "nm-b";
      if (editing === c) {
        var inp = document.createElement("input");
        inp.type = "text"; inp.value = m[c]; inp.setAttribute("aria-label", "Name for " + c); inp.maxLength = 80;
        row.appendChild(inp);
        var sv = document.createElement("button"); sv.type = "button"; sv.textContent = "Save"; sv.className = "primary";
        var cn = document.createElement("button"); cn.type = "button"; cn.textContent = "Cancel";
        sv.onclick = function () { if (rename(c, inp.value)) { editing = ""; renderNames(); } };
        cn.onclick = function () { editing = ""; renderNames(); };
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") sv.click(); if (e.key === "Escape") cn.click(); });
        b.append(sv, cn); row.appendChild(b); box.appendChild(row);
        setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 0);
        return;
      }
      var nm = document.createElement("b"); nm.textContent = m[c];
      var cd = document.createElement("small"); cd.textContent = c;
      t.append(nm, cd);
      var ed = document.createElement("button"); ed.type = "button"; ed.textContent = "Edit";
      var dl = document.createElement("button"); dl.type = "button"; dl.className = "nm-d"; dl.textContent = armed === c ? "Sure?" : "Delete";
      ed.onclick = function () { editing = c; armed = ""; renderNames(); };
      dl.onclick = function () {
        if (armed === c) { armed = ""; remove(c); renderNames(); return; }
        armed = c; renderNames(); clearTimeout(armTimer);
        armTimer = setTimeout(function () { armed = ""; renderNames(); }, 2500);
      };
      b.append(ed, dl); row.append(t, b); box.appendChild(row);
    });
    var all = document.createElement("button");
    all.type = "button"; all.className = "nm-all"; all.textContent = armed === "*" ? "Tap again to delete all names" : "Delete all saved names";
    all.onclick = function () {
      if (armed === "*") { armed = ""; clearAll(); renderNames(); return; }
      armed = "*"; renderNames(); clearTimeout(armTimer);
      armTimer = setTimeout(function () { armed = ""; renderNames(); }, 3000);
    };
    box.appendChild(all);
  }
  function allNames() { return readMap(); }
  window.addEventListener("storage", function (e) { if (e.key === KEY) renderNames(); });
  var g = document.getElementById("gear");
  if (g) g.addEventListener("click", function () { setTimeout(renderNames, 0); });
  renderNames();

  window.StockScan = { open: open, lookup: lookup, saveName: saveName, say: say, all: allNames, merge: merge, remove: remove, rename: rename, clear: clearAll, render: renderNames };
})();


/* Shared interface helpers: entry layout switch and keyboard flow. */
(function () {
  "use strict";
  var DK = "qsc_density";
  function get() { try { return localStorage.getItem(DK) === "roomy" ? "roomy" : "compact"; } catch (e) { return "compact"; } }
  function apply() {
    var d = get();
    document.documentElement.setAttribute("data-density", d);
    document.querySelectorAll("#denSeg button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-d") === d); });
  }
  document.querySelectorAll("#denSeg button").forEach(function (b) {
    b.addEventListener("click", function () {
      try { localStorage.setItem(DK, b.getAttribute("data-d")); } catch (e) {}
      apply();
    });
  });
  window.addEventListener("storage", function (e) { if (e.key === DK) apply(); });
  apply();

  // Enter or Next moves to the next number field; on the last one the keyboard closes.
  function nums() {
    return Array.prototype.filter.call(document.querySelectorAll('main input[type="number"]'), function (i) {
      var d = i.closest("details");
      return i.offsetParent !== null && !i.disabled && (!i.readOnly || i.dataset.pad === "1") && !i.closest(".opts") && !(d && !d.open);
    });
  }
  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (!(t && t.matches && t.matches('main input[type="number"]') && !t.closest(".opts"))) return;
    var a = nums();
    t.enterKeyHint = a.indexOf(t) < a.length - 1 ? "next" : "done";
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    var t = e.target;
    if (!(t && t.matches)) return;
    var a = nums();
    if (t.matches('main input[type="number"]') && !t.closest(".opts")) {
      var k = a.indexOf(t);
      if (k < 0) return;
      e.preventDefault();
      if (k < a.length - 1) a[k + 1].focus(); else t.blur();
    } else if (t.id === "product" || t.id === "lab") {
      var nxt = a.filter(function (i) { return t.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING; })[0];
      if (nxt) { e.preventDefault(); nxt.focus(); }
    }
  });
})();


/* The app's own number pad. It replaces the phone keyboard for the number boxes, so the screen
   never resizes or jumps when you type. Hardware keyboards and desktop browsers are untouched. */
(function () {
  "use strict";
  var PK = "qsc_keypad";
  function detectTouch() {
    try { if (window.matchMedia && window.matchMedia("(pointer:coarse)").matches) return "pointer"; } catch (e) {}
    var ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod|Android/i.test(ua)) return "device";
    if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return "device";
    return "";
  }
  var touchWhy = detectTouch();
  var coarse = !!touchWhy;
  function mode() { try { return localStorage.getItem(PK) === "system" ? "system" : "app"; } catch (e) { return "app"; } }
  function enabled() { return coarse && mode() === "app"; }
  function eligible(t) {
    return !!(t && t.matches && t.matches('main input[type="number"]') && !t.closest(".opts") && !t.disabled && (!t.readOnly || t.dataset.pad === "1"));
  }
  var pad = null, cur = null, fresh = false;

  function fields() {
    return Array.prototype.filter.call(document.querySelectorAll('main input[type="number"]'), function (i) {
      var d = i.closest("details");
      return eligible(i) && i.offsetParent !== null && !(d && !d.open);
    });
  }
  function buzz() { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} }
  function setVal(v) { cur.value = v; cur.dispatchEvent(new Event("input", { bubbles: true })); }
  function markFresh(on) {
    fresh = on;
    if (cur) cur.classList.toggle("padfresh", on);
  }

  function build() {
    pad = document.createElement("div");
    pad.className = "pad";
    pad.hidden = true;
    pad.setAttribute("role", "group");
    pad.setAttribute("aria-label", "Number pad");
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0", "next"], html = "";
    keys.forEach(function (k) {
      if (k === "back") html += '<button type="button" class="padk" data-k="back" aria-label="Delete"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="M17 9l-5 6M12 9l5 6"/></svg></button>';
      else if (k === "next") html += '<button type="button" class="padk go" data-k="next">Next</button>';
      else html += '<button type="button" class="padk" data-k="' + k + '">' + k + "</button>";
    });
    pad.innerHTML = '<div class="padkeys">' + html + "</div>";
    document.body.appendChild(pad);
    // Keep focus in the number box while keys are pressed.
    pad.addEventListener("mousedown", function (e) { e.preventDefault(); });
    pad.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (!b || !cur) return;
      press(b.getAttribute("data-k"));
    });
  }

  function press(k) {
    buzz();
    if (k === "back") {
      if (fresh) { setVal(""); markFresh(false); } else setVal(String(cur.value).slice(0, -1));
    } else if (k === "next") {
      advance();
    } else {
      var base = fresh ? "" : String(cur.value);
      if (base.length >= 7) return;
      setVal(base === "0" ? k : base + k);
      markFresh(false);
    }
  }

  function advance() {
    var a = fields(), i = a.indexOf(cur);
    if (i >= 0 && i < a.length - 1) a[i + 1].focus();
    else { var c = cur; hide(); if (c) c.blur(); }
  }

  function sizeVar() {
    if (pad && !pad.hidden) document.documentElement.style.setProperty("--padh", pad.offsetHeight + "px");
  }

  function show(t) {
    if (!pad) build();
    if (cur && cur !== t) cur.classList.remove("padfresh");
    cur = t;
    pad.hidden = false;
    document.documentElement.classList.add("kp");
    var a = fields(), last = a.indexOf(t) >= a.length - 1;
    pad.querySelector('[data-k="next"]').textContent = last ? "Done" : "Next";
    markFresh(true);
    sizeVar();
    setTimeout(function () {
      try { t.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
    }, 40);
  }

  function hide() {
    if (!pad) return;
    pad.hidden = true;
    document.documentElement.classList.remove("kp");
    if (cur) cur.classList.remove("padfresh");
    cur = null; fresh = false;
  }

  function arm() {
    document.querySelectorAll('main input[type="number"]').forEach(function (i) {
      if (i.closest(".opts")) return;
      if (enabled()) {
        i.setAttribute("inputmode", "none");
        i.setAttribute("readonly", "");
        i.dataset.pad = "1";
      } else {
        i.setAttribute("inputmode", "numeric");
        if (i.dataset.pad === "1") { i.removeAttribute("readonly"); delete i.dataset.pad; }
      }
    });
  }

  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (enabled() && eligible(t)) show(t);
    else if (pad && !pad.contains(t)) hide();
  });
  document.addEventListener("focusout", function () {
    setTimeout(function () { if (!eligible(document.activeElement)) hide(); }, 0);
  });
  // Plus and minus buttons must not close the pad, and the box is ready to be retyped afterwards.
  document.addEventListener("mousedown", function (e) {
    if (pad && !pad.hidden && e.target.closest && e.target.closest(".step button")) e.preventDefault();
  });
  document.addEventListener("click", function (e) {
    if (cur && e.target.closest && e.target.closest(".step button")) markFresh(true);
  }, true);
  window.addEventListener("resize", sizeVar);
  document.addEventListener("keydown", function (e) {
    if (!cur || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(e.key); }
    else if (e.key === "Backspace") { e.preventDefault(); press("back"); }
  });

  var main = document.querySelector("main");
  if (main && window.MutationObserver) new MutationObserver(arm).observe(main, { childList: true, subtree: true });
  arm();

  // Setting: App keypad or Phone keyboard
  function status() {
    var el = document.getElementById("kpStat");
    if (!el) return;
    if (mode() === "system") el.textContent = "Using the phone keyboard.";
    else if (enabled()) el.textContent = "App keypad is on (touch screen detected).";
    else el.textContent = "Touch screen not detected here, so the phone keyboard is used.";
  }
  function applySetting() {
    var m = mode();
    status();
    document.querySelectorAll("#kpSeg button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-k") === m); });
    arm();
    if (!enabled()) hide();
  }
  document.querySelectorAll("#kpSeg button").forEach(function (b) {
    b.addEventListener("click", function () {
      try { localStorage.setItem(PK, b.getAttribute("data-k")); } catch (e) {}
      applySetting();
    });
  });
  window.addEventListener("storage", function (e) { if (e.key === PK) applySetting(); });
  applySetting();

  window.StockPad = { active: function (t) { return enabled() && eligible(t); }, on: enabled };
})();


/* Spoken labels for the plus and minus buttons and number boxes. */
(function () {
  "use strict";
  function label() {
    document.querySelectorAll(".step").forEach(function (s) {
      var btns = s.querySelectorAll("button");
      if (btns.length < 2) return;
      var f = s.closest(".field"), l = f && f.querySelector("label");
      var name = (l ? l.textContent.trim() : "value").toLowerCase();
      var pal = s.closest(".pal"), pt = pal && pal.querySelector(".pt");
      var where = pt ? ", " + pt.textContent.trim().toLowerCase() : "";
      btns[0].setAttribute("aria-label", "Decrease " + name + where);
      btns[btns.length - 1].setAttribute("aria-label", "Increase " + name + where);
      var inp = s.querySelector("input");
      if (inp && !inp.id && !inp.getAttribute("aria-label")) inp.setAttribute("aria-label", name + where);
    });
  }
  var main = document.querySelector("main");
  if (main && window.MutationObserver) new MutationObserver(label).observe(main, { childList: true, subtree: true });
  label();
})();


/* Save confirmation, quick tour for new users, and a "What's new" note after an update. */
(function () {
  "use strict";
  var NOTES = {
    "1.14.0": [
      "Sharper outlines on the number boxes, easier to see in bright light",
      "A quick tour for new users (open Help, then Show the quick tour)",
      "A short checkmark confirms each save",
      "A one-page cheat sheet with a QR code (open Help, then Print the cheat sheet)"
    ]
  };
  var TIPS = {
    count: [
      ["Enter the pallet", "Type the cases per layer, the full layers and any partial layer. Tap a box for the number pad, or use + and \u2212."],
      ["Read the total", "The bar at the bottom shows the count as you go. Tap Add to tally to keep it."],
      ["Scan and compare", "Tap the scan icon to read a barcode. Compare to system sends the pallet to Audit Check."]
    ],
    audit: [
      ["Enter what the system says", "Pick Cases, Packs or Items, then type the system number."],
      ["Count each pallet", "Enter its layers. Tap + Add another pallet for more, and Location to say where each one is."],
      ["Check the verdict", "The bar shows Matches, Probably fine or Count again. Save & next keeps it. Recount is in Saved items."]
    ]
  };
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  var isEmbed = embedded || document.documentElement.classList.contains("embed");
  var page = document.getElementById("add") ? "count" : (document.getElementById("next") ? "audit" : "");
  var VER = (typeof VERSION !== "undefined") ? VERSION : "";

  var css = ".flash{position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:950;display:flex;align-items:center;gap:8px;background:rgba(22,26,32,.96);color:#fff;border-radius:999px;padding:11px 18px 11px 14px;font:600 15px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28);animation:qscFlash 1.15s ease forwards;pointer-events:none}" +
    ".flash svg{color:#5FD68F;flex:none}" +
    "@keyframes qscFlash{0%{opacity:0;transform:translateX(-50%) translateY(8px) scale(.96)}15%{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(-4px)}}" +
    "@media(prefers-reduced-motion:reduce){.flash{animation:none}}" +
    "html.kp .flash{bottom:calc(var(--padh,300px) + 110px)}body.split .flash{left:25%}" +
    ".tour{position:fixed;top:0;right:0;bottom:0;left:0;z-index:900;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;padding:16px}" +
    ".tour-card{width:100%;max-width:480px;background:var(--card);color:var(--ink);border-radius:22px;padding:22px 20px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 12px 40px rgba(0,0,0,.35)}" +
    ".tour-card h2{margin:0 0 14px;font-size:20px}" +
    ".tour-card ol{list-style:none;margin:0 0 16px;padding:0;counter-reset:t}" +
    ".tour-card li{counter-increment:t;position:relative;padding:0 0 14px 38px}" +
    ".tour-card li::before{content:counter(t);position:absolute;left:0;top:0;width:26px;height:26px;border-radius:50%;background:var(--green);color:var(--on);font-weight:700;font-size:14px;text-align:center;line-height:26px}" +
    ".tour-card li b{display:block;font-size:16px}.tour-card li span{color:var(--muted);font-size:14px;line-height:1.4}" +
    ".tour-card .tour-go{width:100%}" +
    ".news{background:var(--card);border-radius:18px;padding:14px 16px;margin:0 0 12px;box-shadow:var(--shadow);border-left:4px solid var(--green)}" +
    ".news h3{margin:0 0 6px;font-size:15px}.news ul{margin:0 0 10px;padding-left:18px;font-size:14px;color:var(--muted)}" +
    ".news button{min-height:40px;padding:0 16px;font-size:14px}";
  var styled = false;
  function inject() {
    if (styled) return;
    var s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
    styled = true;
  }

  // ---- save confirmation ----
  var flashTimer = 0;
  function flash(text) {
    inject();
    var old = document.querySelector(".flash");
    if (old) old.remove();
    var f = document.createElement("div");
    f.className = "flash";
    f.setAttribute("role", "status");
    f.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    f.appendChild(document.createTextNode(text || "Saved"));
    document.body.appendChild(f);
    try { if (navigator.vibrate) navigator.vibrate([12, 40, 12]); } catch (e) {}
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { f.remove(); }, 1200);
  }
  if (window.StockScan) window.StockScan.flash = flash;

  // ---- data checks (so existing users are not shown the first-run tour) ----
  function parse(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function hasPageData() {
    if (page === "count") { var q = parse("qsc3"); return !!(q && q.log && q.log.length); }
    if (page === "audit") { var a = parse("auc1"); return !!(a && a.hist && a.hist.length); }
    return false;
  }
  function hasAnyData() {
    var q = parse("qsc3"), a = parse("auc1"), n = parse("qsc_items");
    return !!((q && q.log && q.log.length) || (a && a.hist && a.hist.length) || (n && Object.keys(n).length));
  }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // ---- quick tour ----
  function tour() {
    if (!page || document.querySelector(".tour")) return;
    inject();
    var prev = document.activeElement;
    var ov = document.createElement("div");
    ov.className = "tour";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-labelledby", "tourT");
    var items = TIPS[page].map(function (t) { return "<li><b>" + t[0] + "</b><span>" + t[1] + "</span></li>"; }).join("");
    ov.innerHTML = '<div class="tour-card"><h2 id="tourT">Quick tour</h2><ol>' + items + '</ol><button type="button" class="primary tour-go">Got it</button></div>';
    document.body.appendChild(ov);
    var go = ov.querySelector(".tour-go");
    function close() {
      set("qsc_tour_" + page, "1");
      document.removeEventListener("keydown", onKey);
      ov.remove();
      try { if (prev && prev.focus) prev.focus(); } catch (e) {}
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    go.onclick = close;
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    try { go.focus(); } catch (e) {}
  }
  var tb = document.getElementById("tourBtn");
  if (tb) tb.addEventListener("click", function () {
    var h = document.getElementById("help");
    if (h) h.classList.remove("open");
    var hb = document.getElementById("hbtn");
    if (hb) hb.setAttribute("aria-expanded", "false");
    tour();
  });

  // ---- what's new ----
  function news() {
    var main = document.querySelector("main");
    var notes = NOTES[VER];
    if (!main || !notes) return;
    inject();
    var d = document.createElement("div");
    d.className = "news";
    d.setAttribute("role", "status");
    d.innerHTML = "<h3>What\u2019s new in version " + VER + "</h3><ul>" + notes.map(function (n) { return "<li>" + n + "</li>"; }).join("") + '</ul><button type="button" class="primary">Got it</button>';
    d.querySelector("button").onclick = function () { d.remove(); };
    main.insertBefore(d, main.firstChild);
  }

  function start() {
    if (isEmbed || !page || !VER) return;
    var last = get("qsc_ver");
    var firstVisit = !last && !hasAnyData();
    if (last !== VER) set("qsc_ver", VER);
    if (get("qsc_tour_" + page) !== "1") {
      if (hasPageData()) set("qsc_tour_" + page, "1");
      else { setTimeout(tour, 450); return; }
    }
    if (last !== VER && !firstVisit) news();
  }
  start();
})();
