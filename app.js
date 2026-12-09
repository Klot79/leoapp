/* Léiere mam Leo – App-Logik (kein Framework, läuft offline im Browser) */
(() => {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const screen = $("#screen");
  const STORE_KEY = "leo-progress-v1";
  const LISTEN_ROUNDS = 8;
  const MAX_REC_MS = 5000;

  /* ---------- Fortschritt (lokal auf dem Gerät) ---------- */
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { progress = {}; }
  const getStars = (topic, mode) => (progress[topic]?.[mode]) || 0;
  function setStars(topic, mode, n) {
    progress[topic] = progress[topic] || {};
    if (n > (progress[topic][mode] || 0)) progress[topic][mode] = n;
    localStorage.setItem(STORE_KEY, JSON.stringify(progress));
    updateTotal();
  }
  function updateTotal() {
    let total = 0;
    for (const t of Object.values(progress)) for (const v of Object.values(t)) total += v;
    $("#stars-total").textContent = "⭐ " + total;
  }
  const starString = (n, max = 3) => "⭐".repeat(n) + "☆".repeat(max - n);

  /* ---------- Eigene Aufnahmen (IndexedDB, bleiben auf dem Gerät) ---------- */
  const recUrls = {};          // id -> Objekt-URL der gespeicherten Aufnahme
  let dbPromise = null;
  function db() {
    if (!dbPromise) dbPromise = new Promise((res, rej) => {
      const r = indexedDB.open("leo-audio", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("clips");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbPromise;
  }
  async function dbTx(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction("clips", mode);
      const out = fn(tx.objectStore("clips"));
      tx.oncomplete = () => res(out && out.result);
      tx.onerror = () => rej(tx.error);
    });
  }
  async function loadClips() {
    try {
      const d = await db();
      await new Promise((res, rej) => {
        const req = d.transaction("clips").objectStore("clips").openCursor();
        req.onsuccess = () => {
          const c = req.result;
          if (!c) return res();
          recUrls[c.key] = URL.createObjectURL(c.value);
          c.continue();
        };
        req.onerror = () => rej(req.error);
      });
    } catch (e) { console.warn("IndexedDB", e); }
  }
  async function saveClip(id, blob) {
    await dbTx("readwrite", st => st.put(blob, id));
    if (recUrls[id]) URL.revokeObjectURL(recUrls[id]);
    recUrls[id] = URL.createObjectURL(blob);
  }
  async function deleteClip(id) {
    await dbTx("readwrite", st => st.delete(id));
    if (recUrls[id]) URL.revokeObjectURL(recUrls[id]);
    delete recUrls[id];
  }
  async function allClips() {
    const d = await db();
    return new Promise((res, rej) => {
      const out = [];
      const req = d.transaction("clips").objectStore("clips").openCursor();
      req.onsuccess = () => { const c = req.result; if (!c) return res(out); out.push([c.key, c.value]); c.continue(); };
      req.onerror = () => rej(req.error);
    });
  }
  const ALL_ITEMS = [...TOPICS.flatMap(t => t.items), ...UI_PHRASES.map(p => ({ ...p, pic: "🦁" }))];

  /* ---------- Audio: Datei → luxemburgische Systemstimme → Hinweis ---------- */
  let currentAudio = null;
  let lbVoice = null;
  function findVoice() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices();
    lbVoice = vs.find(v => /^lb/i.test(v.lang)) || null;
  }
  if ("speechSynthesis" in window) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }

  let pendingResolve = null;
  function stopAudio() {
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    document.querySelectorAll(".leo.talk").forEach(l => l.classList.remove("talk"));
    if (pendingResolve) { const r = pendingResolve; pendingResolve = null; r(); }
  }

  /* Spielt audio/<id>.mp3. Fehlt die Datei, wird eine luxemburgische
     Systemstimme versucht; gibt es keine, erscheint ein kleiner Hinweis. */
  function speak(item) {
    stopAudio();
    const leo = $(".leo");
    leo?.classList.add("talk");
    return new Promise(resolve => {
      let settled = false;
      const finish = () => {
        if (settled) return; settled = true;
        if (pendingResolve === finish) pendingResolve = null;
        leo?.classList.remove("talk"); resolve();
      };
      pendingResolve = finish;
      const a = new Audio(recUrls[item.id] || ("audio/" + item.id + ".mp3"));
      currentAudio = a;
      let failed = false;
      const fail = () => {
        if (failed || settled) return; failed = true;
        if (currentAudio === a) currentAudio = null;
        if (lbVoice) {
          const u = new SpeechSynthesisUtterance(item.lb);
          u.voice = lbVoice; u.lang = lbVoice.lang; u.rate = 0.85;
          u.onend = finish; u.onerror = finish;
          speechSynthesis.speak(u);
        } else {
          toast("🔇 " + item.lb + " – nach net opgeholl / ainda não gravado");
          setTimeout(finish, 600);
        }
      };
      a.onended = finish;
      a.onerror = fail;
      a.play().catch(err => { if (err && err.name === "NotAllowedError") finish(); else fail(); });
    });
  }
  const speakUI = id => speak(UI_PHRASES.find(p => p.id === id));
  const praise = () => speakUI(["ui_super", "ui_bravo", "ui_flott"][Math.floor(Math.random() * 3)]);

  /* ---------- Mikrofon: aufnehmen & sich selbst anhören ---------- */
  const rec = { stream: null, recorder: null, url: null, timer: null };
  async function startRecording(onStop, maxMs = MAX_REC_MS) {
    stopAudio();
    if (!rec.stream) {
      rec.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/aac"];
    const mimeType = types.find(t => window.MediaRecorder?.isTypeSupported?.(t));
    const chunks = [];
    rec.recorder = new MediaRecorder(rec.stream, mimeType ? { mimeType } : undefined);
    rec.recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.recorder.onstop = () => {
      clearTimeout(rec.timer);
      if (rec.url) URL.revokeObjectURL(rec.url);
      const blob = new Blob(chunks, { type: rec.recorder.mimeType || "audio/webm" });
      rec.url = URL.createObjectURL(blob);
      onStop(rec.url, blob);
    };
    rec.recorder.start();
    rec.timer = setTimeout(stopRecording, maxMs);
  }
  function stopRecording() {
    if (rec.recorder && rec.recorder.state === "recording") rec.recorder.stop();
  }
  const isRecording = () => rec.recorder?.state === "recording";
  function playMine() {
    if (!rec.url) return Promise.resolve();
    stopAudio();
    return new Promise(res => {
      const a = new Audio(rec.url); currentAudio = a;
      a.onended = res; a.onerror = res; a.play().catch(res);
    });
  }

  /* ---------- Hilfsfunktionen für die Oberfläche ---------- */
  function h(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content; }
  const leoSvg = () => $("#tpl-leo").content.firstElementChild.cloneNode(true).outerHTML;
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2500);
  }
  function confetti() {
    const bits = ["⭐", "🎉", "🦁", "✨", "🎈"];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("div");
      s.className = "confetti"; s.textContent = bits[i % bits.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.animationDelay = Math.random() * .5 + "s";
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 2300);
    }
  }
  function leoMood(cls) {
    const l = $(".leo"); if (!l) return;
    l.classList.remove("happy", "sad"); void l.offsetWidth; l.classList.add(cls);
  }

  /* Portugiesische Hilfe: Knopf 🇵🇹 blendet Übersetzungen und eine Anleitung ein */
  let helpText = "";
  function setHelp(text) { helpText = text; renderHelp(); }
  function renderHelp() {
    const on = document.body.classList.contains("help");
    const box = $("#helpbox");
    box.hidden = !(on && helpText);
    box.textContent = helpText;
  }
  $("#btn-help").onclick = () => {
    document.body.classList.toggle("help");
    $("#btn-help").classList.toggle("on");
    renderHelp();
  };

  /* ---------- Navigation ---------- */
  const history = [];
  function go(fn, ...args) { history.push([fn, args]); stopAudio(); stopRecording(); fn(...args); }
  $("#btn-back").onclick = () => {
    if (history.length > 1) { history.pop(); const [fn, args] = history[history.length - 1]; stopAudio(); stopRecording(); fn(...args); }
  };
  function frame(title, back = true) {
    $("#title").textContent = title;
    $("#btn-back").hidden = !back;
    screen.innerHTML = ""; screen.scrollTop = 0;
  }

  /* ---------- Bildschirm: Start (Themen) ---------- */
  function showHome() {
    frame("Léiere mam Leo", false);
    setHelp("Toca num tema. 🔊 = ouvir");
    screen.append(h(`
      <div class="leo-row">${leoSvg()}
        <div class="bubble">Moien! Ech sinn de Leo.
          <div class="pt">Olá! Eu sou o Leo. Escolhe um tema!</div></div>
      </div>
      <div class="grid">${TOPICS.map(t => {
        const s = ["learn", "listen", "speak"].reduce((a, m) => a + getStars(t.id, m), 0);
        return `<button class="topic" style="--c:${t.color}" data-id="${t.id}">
          <span class="pic">${t.pic}</span><span class="name">${t.lb}</span>
          <span class="pt">${t.pt}</span><span class="stars">${starString(Math.round(s / 3))}</span>
        </button>`;
      }).join("")}</div>`));
    screen.append(h(`<div class="adult-row"><button class="adult-btn" id="adult">🎙️ Fir Erwuessener · Para adultos<br><small>Wierder ophuelen / gravar palavras (${Object.keys(recUrls).length}/${ALL_ITEMS.length})</small></button></div>`));
    screen.querySelectorAll(".topic").forEach(b => (b.onclick = () => go(showTopic, b.dataset.id)));
    $(".leo").onclick = () => speakUI("ui_moien_leo");
    $("#adult").onclick = () => {
      if (confirm("Bereich für Erwachsene: Wörter einsprechen.\nÁrea para adultos: gravar as palavras.\n\nÖffnen / Abrir?")) go(showRecorder, TOPICS[0].id);
    };
  }

  /* ---------- Bildschirm: Thema (drei Übungen) ---------- */
  const MODES = [
    { id: "learn",  pic: "📖", lb: "Léieren",     pt: "Aprender: ver e ouvir as palavras" },
    { id: "listen", pic: "👂", lb: "Lauschteren", pt: "Ouvir e tocar na imagem certa" },
    { id: "speak",  pic: "🎤", lb: "Nosoen",      pt: "Repetir: ouvir, gravar e comparar" }
  ];
  function showTopic(topicId) {
    const t = TOPICS.find(x => x.id === topicId);
    frame(t.lb);
    setHelp(t.pt + " – escolhe um exercício");
    screen.append(h(`
      <div class="leo-row">${leoSvg()}<div class="bubble">${t.pic} ${t.lb}<div class="pt">${t.pt}</div></div></div>
      <div class="modes">${MODES.map(m => `
        <button class="mode" style="--c:${t.color}" data-m="${m.id}">
          <span class="pic">${m.pic}</span><span class="name">${m.lb}</span>
          <span class="pt">${m.pt}</span><span class="stars">${starString(getStars(t.id, m.id))}</span>
        </button>`).join("")}</div>`));
    screen.querySelectorAll(".mode").forEach(b => (b.onclick = () => {
      const fn = { learn: showLearn, listen: showListen, speak: showSpeak }[b.dataset.m];
      go(fn, topicId);
    }));
  }

  function progressDots(n, i, doneSet) {
    return `<div class="progress">${Array.from({ length: n }, (_, k) =>
      `<i class="${k === i ? "now" : doneSet.has(k) ? "done" : ""}"></i>`).join("")}</div>`;
  }

  /* ---------- Übung 1: Léieren (Karten ansehen & anhören) ---------- */
  function showLearn(topicId) {
    const t = TOPICS.find(x => x.id === topicId);
    const seen = new Set();
    let i = 0;
    frame("📖 " + t.lb);
    setHelp("Ouve a palavra 🔊. Depois toca ➡️.");
    function render() {
      const it = t.items[i];
      seen.add(i);
      screen.innerHTML = "";
      screen.append(h(`
        <div class="stage" style="--c:${t.color}">
          ${progressDots(t.items.length, i, seen)}
          <div class="card pop"><span class="pic">${it.pic}</span>
            <span class="word">${it.lb}</span><span class="pt">${it.pt}</span></div>
          <div class="controls">
            <button class="big-btn" id="prev" ${i === 0 ? "disabled" : ""}>⬅️</button>
            <button class="big-btn play" id="play">🔊</button>
            <button class="big-btn" id="next">${i === t.items.length - 1 ? "🏁" : "➡️"}</button>
          </div>
          <div class="leo-row">${leoSvg()}</div>
        </div>`));
      $("#play").onclick = () => speak(it);
      $(".card").onclick = () => speak(it);
      $("#prev").onclick = () => { i--; render(); };
      $("#next").onclick = () => {
        if (i < t.items.length - 1) { i++; render(); }
        else { setStars(t.id, "learn", 3); showResult(t, "learn", 3); }
      };
      speak(it);
    }
    render();
  }

  /* ---------- Übung 2: Lauschteren (hören & richtiges Bild antippen) ---------- */
  function showListen(topicId) {
    const t = TOPICS.find(x => x.id === topicId);
    const order = shuffle(t.items).slice(0, Math.min(LISTEN_ROUNDS, t.items.length));
    const done = new Set();
    let round = 0, mistakes = 0;
    frame("👂 " + t.lb);
    setHelp("Ouve 🔊 e toca na imagem certa.");
    function render() {
      const target = order[round];
      const others = shuffle(t.items.filter(x => x.id !== target.id)).slice(0, 3);
      const opts = shuffle([target, ...others]);
      let locked = false;
      screen.innerHTML = "";
      screen.append(h(`
        <div class="stage" style="--c:${t.color}">
          ${progressDots(order.length, round, done)}
          <div class="leo-row">${leoSvg()}
            <button class="big-btn play" id="play">🔊<small>nach eng Kéier</small></button></div>
          <div class="choices">${opts.map(o => `<button class="choice" data-id="${o.id}"><span class="cpic">${o.pic}</span><span class="pt">${o.pt}</span></button>`).join("")}</div>
        </div>`));
      $("#play").onclick = () => speak(target);
      screen.querySelectorAll(".choice").forEach(b => (b.onclick = async () => {
        if (locked || b.classList.contains("wrong")) return;
        if (b.dataset.id === target.id) {
          locked = true;
          b.classList.add("right"); leoMood("happy"); done.add(round);
          await praise();
          await new Promise(r => setTimeout(r, 300));
          round++;
          if (round < order.length) render();
          else {
            const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
            setStars(t.id, "listen", stars); showResult(t, "listen", stars);
          }
        } else {
          mistakes++;
          b.classList.add("wrong"); leoMood("sad");
          await speakUI("ui_nach_eng");
          speak(target);
        }
      }));
      speak(target);
    }
    render();
  }

  /* ---------- Übung 3: Nosoen (anhören, nachsprechen, vergleichen) ---------- */
  function showSpeak(topicId) {
    const t = TOPICS.find(x => x.id === topicId);
    const items = t.items;
    const good = new Set();
    let i = 0;
    frame("🎤 " + t.lb);
    setHelp("1. Ouve 🔊  2. Grava 🎤 e diz a palavra  3. Ouve-te ▶️  4. Correu bem? 😊");
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      toast("🎤 Mikro net disponibel / Microfone não disponível");
    }
    function render() {
      const it = items[i];
      screen.innerHTML = "";
      screen.append(h(`
        <div class="stage" style="--c:${t.color}">
          ${progressDots(items.length, i, good)}
          <div class="card pop"><span class="pic">${it.pic}</span>
            <span class="word">${it.lb}</span><span class="pt">${it.pt}</span></div>
          <div class="controls">
            <button class="big-btn play" id="play">🔊<small>Leo</small></button>
            <button class="big-btn rec" id="rec">🎤<small>Ech</small></button>
            <button class="big-btn me" id="mine" disabled>▶️<small>Ech lauschteren</small></button>
          </div>
          <div class="controls">
            <button class="big-btn again" id="again" disabled>🔁<small>Nach eng Kéier</small></button>
            <button class="big-btn good" id="good" disabled>😊<small>Gutt!</small></button>
          </div>
          <div class="leo-row">${leoSvg()}<div class="bubble">Lauschter gutt!<div class="pt">Ouve com atenção!</div></div></div>
        </div>`));
      if (rec.url) { URL.revokeObjectURL(rec.url); rec.url = null; }
      const btnRec = $("#rec"), btnMine = $("#mine"), btnGood = $("#good"), btnAgain = $("#again");
      const bubble = $(".bubble");
      $("#play").onclick = () => speak(it);
      $(".card").onclick = () => speak(it);
      let starting = false;
      btnRec.onclick = async () => {
        if (starting) return;
        if (isRecording()) { stopRecording(); return; }
        starting = true;
        try {
          btnRec.classList.add("on"); btnRec.innerHTML = "⏹️<small>Stopp</small>";
          await startRecording(async () => {
            btnRec.classList.remove("on"); btnRec.innerHTML = "🎤<small>Ech</small>";
            btnMine.disabled = btnGood.disabled = btnAgain.disabled = false;
            bubble.innerHTML = 'Lauschter dech selwer! 🔊 ↔️ ▶️<div class="pt">Ouve-te e compara com o Leo.</div>';
            await playMine();
            await new Promise(r => setTimeout(r, 300));
            await speak(it);
          });
          starting = false;
        } catch (e) {
          starting = false;
          btnRec.classList.remove("on"); btnRec.innerHTML = "🎤<small>Ech</small>";
          toast("🎤 Mikro net erlaabt / Microfone bloqueado");
        }
      };
      btnMine.onclick = () => playMine();
      btnAgain.onclick = () => { speak(it); btnRec.focus(); };
      btnGood.onclick = async () => {
        good.add(i); leoMood("happy"); confettiSmall();
        await praise();
        next();
      };
      speak(it).then(() => { bubble.innerHTML = 'Elo bass du drun. So et! 🎤<div class="pt">Agora és tu. Diz! 🎤</div>'; });
    }
    function next() {
      if (i < items.length - 1) { i++; render(); }
      else {
        const ratio = good.size / items.length;
        const stars = ratio >= .9 ? 3 : ratio >= .6 ? 2 : 1;
        setStars(t.id, "speak", stars); showResult(t, "speak", stars);
      }
    }
    render();
  }
  function confettiSmall() {
    const s = document.createElement("div");
    s.className = "confetti"; s.textContent = "⭐"; s.style.left = "50vw";
    document.body.appendChild(s); setTimeout(() => s.remove(), 1800);
  }

  /* ---------- Ergebnis ---------- */
  function showResult(t, mode, stars) {
    stopRecording();
    screen.innerHTML = "";
    setHelp("Muito bem! Toca 🔁 para repetir ou 🏠 para voltar.");
    screen.append(h(`
      <div class="stage result" style="--c:${t.color}">
        <div class="leo-row">${leoSvg()}<div class="bubble">Super! Flott gemaach!<div class="pt">Ótimo! Muito bem feito!</div></div></div>
        <div class="stars-big">${"⭐".repeat(stars)}${'<span class="off">⭐</span>'.repeat(3 - stars)}</div>
        <div class="controls">
          <button class="big-btn again" id="re">🔁<small>Nach eng Kéier</small></button>
          <button class="big-btn play" id="home">🏠<small>Heem</small></button>
        </div>
      </div>`));
    leoMood("happy"); confetti(); speakUI("ui_flott");
    $("#re").onclick = () => { const fn = { learn: showLearn, listen: showListen, speak: showSpeak }[mode]; fn(t.id); };
    $("#home").onclick = () => { history.length = 0; go(showHome); };
  }

  /* ---------- Erwachsenen-Bereich: Wörter einsprechen ---------- */
  function showRecorder(topicId) {
    const groups = [...TOPICS, { id: "ui", lb: "Leo", pic: "🦁", color: "#e53935", items: ALL_ITEMS.filter(x => x.id.startsWith("ui_")) }];
    const g = groups.find(x => x.id === topicId) || groups[0];
    frame("🎙️ Ophuelen");
    setHelp("Toca 🎤, diz a palavra em luxemburguês, toca ⏹️. Ouve com ▶️.");
    const count = () => Object.keys(recUrls).length;
    screen.append(h(`
      <div class="rec-head">
        <p>Tippen Sie auf 🎤, sprechen Sie das Wort <b>langsam und deutlich</b> auf Luxemburgisch und tippen Sie auf ⏹️.
           Die Aufnahmen bleiben nur auf diesem Gerät.</p>
        <div class="rec-count"><b id="cnt">${count()}</b> / ${ALL_ITEMS.length} opgeholl</div>
        <div class="tabs">${groups.map(x => `<button class="tab ${x.id === g.id ? "on" : ""}" style="--c:${x.color}" data-id="${x.id}">${x.pic} ${x.lb}${x.items.every(i => recUrls[i.id]) ? " ✅" : ""}</button>`).join("")}</div>
      </div>
      <div class="rec-list">${g.items.map(it => `
        <div class="rec-item" data-id="${it.id}">
          <span class="pic">${it.pic}</span>
          <span class="txt"><b>${it.lb}</b><small>${it.pt}</small></span>
          <span class="state">${recUrls[it.id] ? "✅" : "⚪"}</span>
          <button class="mini rec">🎤</button>
          <button class="mini play" ${recUrls[it.id] ? "" : "disabled"}>▶️</button>
          <button class="mini del" ${recUrls[it.id] ? "" : "disabled"}>🗑️</button>
        </div>`).join("")}</div>
      <div class="backup">
        <button class="mini wide" id="export">💾 Sécherung späicheren / Guardar cópia</button>
        <label class="mini wide">📂 Sécherung lueden / Carregar cópia<input type="file" id="import" accept=".json,application/json" hidden></label>
      </div>`));
    screen.querySelectorAll(".tab").forEach(b => (b.onclick = () => { stopRecording(); showRecorder(b.dataset.id); }));
    screen.querySelectorAll(".rec-item").forEach(row => {
      const it = ALL_ITEMS.find(x => x.id === row.dataset.id);
      const bRec = $(".rec", row), bPlay = $(".play", row), bDel = $(".del", row), st = $(".state", row);
      let busy = false;
      bRec.onclick = async () => {
        if (busy) return;
        if (isRecording()) {
          if (row.classList.contains("recording")) stopRecording();
          return;
        }
        busy = true;
        try {
          row.classList.add("recording"); bRec.textContent = "⏹️";
          await startRecording(async (url, blob) => {
            row.classList.remove("recording"); bRec.textContent = "🎤";
            if (blob.size < 1500) { toast("Ze kuerz / Muito curto – nach eng Kéier"); return; }
            await saveClip(it.id, blob);
            st.textContent = "✅"; bPlay.disabled = bDel.disabled = false;
            $("#cnt").textContent = count();
            speak(it);
          }, 8000);
        } catch (e) {
          row.classList.remove("recording"); bRec.textContent = "🎤";
          toast("🎤 Mikro net erlaabt / Microfone bloqueado");
        }
        busy = false;
      };
      bPlay.onclick = () => speak(it);
      bDel.onclick = async () => {
        if (!confirm("Aufnahme löschen? / Apagar gravação?\n" + it.lb)) return;
        await deleteClip(it.id);
        st.textContent = "⚪"; bPlay.disabled = bDel.disabled = true;
        $("#cnt").textContent = count();
      };
    });
    $("#export").onclick = exportClips;
    $("#import").onchange = e => e.target.files[0] && importClips(e.target.files[0], g.id);
  }

  const blobToDataUrl = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
  async function exportClips() {
    const clips = await allClips();
    if (!clips.length) return toast("Nach keng Opnamen / Ainda sem gravações");
    const data = { app: "leo", version: 1, clips: {} };
    for (const [id, blob] of clips) data.clips[id] = await blobToDataUrl(blob);
    const file = new File([JSON.stringify(data)], "leo-opnamen.json", { type: "application/json" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "Leo – Opnamen" }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async function importClips(file, backTo) {
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "leo" || !data.clips) throw new Error("format");
      let n = 0;
      for (const [id, dataUrl] of Object.entries(data.clips)) {
        if (!ALL_ITEMS.some(x => x.id === id)) continue;
        const blob = await (await fetch(dataUrl)).blob();
        await saveClip(id, blob); n++;
      }
      toast("✅ " + n + " Opnamen gelueden / gravações carregadas");
      showRecorder(backTo);
    } catch (e) {
      toast("⚠️ Datei net gëlteg / Ficheiro inválido");
    }
  }

  /* ---------- Start ---------- */
  updateTotal();
  navigator.storage?.persist?.().catch(() => {});
  loadClips().then(() => go(showHome));
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
