/* VetDoz Pro 3.3 – arayüz */
(function () {
  "use strict";
  const C = window.Calc, { fmt, fmtML, parseNum } = C;
  const I = window.I18N, T = I.t, SET = I.settings;
  C.setLocale(I.locale);
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d, s) { try { const v = (s || localStorage).getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v, s) { try { (s || localStorage).setItem(k, JSON.stringify(v)); } catch (e) { /* gizli sekme */ } }
  };
  let session = null; try { session = window.sessionStorage; } catch (e) { /* yok */ }

  const SP = { k: "Kedi", d: "Köpek" };
  const PRESETS = { k: [2.5, 3, 4, 5, 6], d: [5, 8.5, 15, 25, 35] };
  const CATS = ["Antibiyotik", "Antifungal", "Antiviral", "Antiparaziter", "Antiemetik", "Mide Koruyucu", "İştah Uyarıcı", "NSAID", "Analjezik", "Sedatif", "Anestezik", "Antikonvülsan", "Acil / CPR", "Diüretik", "Kalp", "Solunum", "Kortikosteroid", "Antihistaminik", "Toksikoloji", "Vitamin", "Onkoloji", "Pratik Klinik", "Hormon / Destek"]
    .filter((c) => DRUGS.some((d) => d.cat === c));
  const BY_NAME = new Map(DRUGS.map((d) => [d.n, d]));

  const norm = (s) => String(s).replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const INDEX = DRUGS.map((d) => ({ d, name: norm(d.n), all: norm([d.n, d.a, d.alias, d.cat].join(" ")) }));

  const state = {
    sp: SET.sp === "d" ? "d" : "k", kgText: "", kg: null, tab: "doz", q: "", cat: "",
    sel: null,
    fav: store.get("vd.fav", []).filter((n) => BY_NAME.has(n)),
    recent: store.get("vd.recent", []).filter((n) => BY_NAME.has(n)),
    list: store.get("vd.list", [], session), patient: store.get("vd.patient", "", session)
  };

  const weightOk = () => !C.weightError(state.kg);
  const kgLabel = () => fmt(state.kg, 2) + " kg";
  const regs = (d) => d[state.sp] || [];

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800);
  }
  function copy(text) {
    const done = () => toast("Kopyalandı");
    const fallback = () => {
      const a = document.createElement("textarea"); a.value = text; document.body.appendChild(a); a.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* yok */ }
      a.remove(); if (ok) done(); else toast("Kopyalanamadı");
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }

  /* ───────── İlaç listesi ───────── */
  function drugRow(d) {
    const none = !regs(d).length && d.status !== "blocked";
    let tag = "";
    if (d.status === "blocked") tag = '<span class="tag bad">Hesap kapalı</span>';
    else if (none) tag = '<span class="tag">' + SP[state.sp] + " dozu yok</span>";
    else if (d.status) tag = '<span class="tag warn">Doğrulanmadı</span>';
    const on = state.sel && state.sel.name === d.n ? " on" : "";
    return '<button type="button" class="drug' + on + (none ? " off" : "") + '" data-drug="' + esc(d.n) + '"><span><strong>' + esc(d.n) +
      "</strong><small>" + esc(d.a) + "</small></span>" + tag + "</button>";
  }

  const CRITICAL = '<details class="card critical"><summary><strong>Kritik klinik bilgiler</strong></summary><div><ul class="notes muted">' +
    "<li><strong>Doksisiklin (Monodoks):</strong> Kapsül dışı toz olarak verilmez. Kedide ardından mama veya sıvı verin.</li>" +
    "<li><strong>Meloksikam:</strong> İdame dozu kedide 0,05, köpekte 0,1 mg/kg. Kedide tekrarlayan doz böbrek riski taşır.</li>" +
    "<li><strong>Enrofloksasin (Baytril):</strong> Kedide günde tek doz; 5 mg/kg/gün aşılmaz.</li>" +
    "<li><strong>Flakonlar (ör. Novosef):</strong> mL hesabı sulandırma sonrası son konsantrasyona göre yapılır.</li>" +
    "</ul></div></details>";

  function renderList() {
    const el = $("#drugList");
    const q = norm(state.q.trim());
    let html = "";
    const inCat = (d) => !state.cat || (state.cat === "*" ? state.fav.includes(d.n) : d.cat === state.cat);
    const avail = (d) => (regs(d).length || d.status === "blocked" ? 0 : 1);
    if (q) {
      const words = q.split(/\s+/);
      const hits = INDEX.filter((x) => inCat(x.d) && words.every((w) => x.all.includes(w)))
        .sort((a, b) => avail(a.d) - avail(b.d) || (a.name.startsWith(q) ? 0 : 1) - (b.name.startsWith(q) ? 0 : 1) || a.d.n.localeCompare(b.d.n, "tr"));
      html = hits.map((x) => drugRow(x.d)).join("") ||
        '<div class="empty">Sonuç yok.' + (state.cat ? " Kategori filtresini kaldırmayı deneyin." : " Etken madde adıyla da arayabilirsiniz.") + "</div>";
    } else if (state.cat) {
      const hits = DRUGS.filter(inCat).sort((a, b) => avail(a) - avail(b));
      html = hits.map(drugRow).join("") || '<div class="empty">Henüz favori yok. İlaç sayfasındaki ☆ ile ekleyin.</div>';
    } else {
      const section = (title, names) => names.length ? "<h3>" + title + "</h3>" + names.map((n) => drugRow(BY_NAME.get(n))).join("") : "";
      html = CRITICAL + section("Favoriler", state.fav) + section("Son kullanılanlar", state.recent.filter((n) => !state.fav.includes(n)).slice(0, 4)) +
        CATS.map((c) => {
          const items = DRUGS.filter((d) => d.cat === c && avail(d) === 0);
          return items.length ? "<h3>" + esc(c) + "</h3>" + items.map(drugRow).join("") : "";
        }).join("");
    }
    el.innerHTML = html;
  }

  function renderCats() {
    const chip = (v, label) => '<button type="button" class="chip' + (state.cat === v ? " on" : "") + '" data-cat="' + esc(v) + '">' + esc(label) + "</button>";
    $("#cats").innerHTML = chip("", "Tümü") + chip("*", "★ Favoriler") + CATS.map((c) => chip(c, c)).join("");
  }

  /* ───────── İlaç detayı ───────── */
  function formsFor(d, reg) {
    const unit = C.parseUnit(reg.u).amount;
    if (unit === "mL") return null;               // konsantrasyon gerekmez
    if (unit === "g") return null;                // gram olarak verilir
    const massUnit = unit === "mg" || unit === "mcg";
    return d.forms.filter((f) => f.t === "ml" || massUnit);
  }
  const concLabel = (reg) => { const u = C.parseUnit(reg.u).amount; return (u === "U" ? "U" : u === "mEq" ? "mEq" : "mg") + "/mL"; };

  /* Elle girilen konsantrasyon: mg/mL, mcg/mL veya mg/tablet */
  function customForm(ct, v) {
    if (!(v > 0)) return null;
    const c = ct === "mcg" ? v / 1000 : v;
    if (ct !== "tab" && c > 1000) return null;
    return { t: ct === "tab" ? "tab" : "ml", c, ct, custom: true, l: ct === "mcg" ? fmt(v, 4) + " mcg/mL" : null };
  }
  function newSel(name) {
    const d = BY_NAME.get(name);
    const sel = { name, ri: 0, dose: null, doseText: "", form: null, customText: "", customType: "ml", vialMg: "", vialMl: "", confirmed: false, customOpen: false };
    const saved = store.get("vd.form", {})[name];
    if (saved && !d.vial) {
      if (saved.custom) { const ct = saved.ct || saved.t; sel.customText = String(ct === "mcg" ? Math.round(saved.c * 1e7) / 1e4 : saved.c).replace(".", ","); sel.customType = ct; sel.customOpen = true; sel.form = customForm(ct, parseNum(sel.customText)); }
      else { const f = d.forms.find((x) => x.t === saved.t && x.c === saved.c); if (f) sel.form = f; }
    }
    resetDose(sel);
    return sel;
  }
  function resetDose(sel) {
    const reg = regs(BY_NAME.get(sel.name))[sel.ri];
    sel.dose = reg ? reg.def : null;
    sel.doseText = reg ? String(reg.def).replace(".", ",") : "";
  }
  function rememberForm(sel) {
    if (BY_NAME.get(sel.name).vial) return;
    const m = store.get("vd.form", {});
    if (sel.form && !sel.form.vial) m[sel.name] = { t: sel.form.t, c: sel.form.c, custom: !!sel.form.custom, ct: sel.form.ct }; else delete m[sel.name];
    store.set("vd.form", m);
  }

  function openDrug(name, push) {
    if (!BY_NAME.has(name)) return;
    state.sel = newSel(name);
    state.recent = [name, ...state.recent.filter((n) => n !== name)].slice(0, 8);
    store.set("vd.recent", state.recent);
    const narrow = window.matchMedia("(max-width: 859px)").matches;
    if (push && narrow && !$(".doz").classList.contains("open")) {
      state.listScroll = window.scrollY;
      history.pushState({ drug: name }, "");
    }
    $(".doz").classList.add("open");
    renderDetail();
    $$(".drug", $("#drugList")).forEach((b) => b.classList.toggle("on", b.dataset.drug === name));
    if (narrow) window.scrollTo(0, 0);
  }
  function closeDrug() {
    $(".doz").classList.remove("open");
    state.sel = null; renderDetail(); renderList();
    window.scrollTo(0, state.listScroll || 0);
  }

  const range = (r) => (r.lo === r.hi ? fmt(r.lo, 4) : fmt(r.lo, 4) + "–" + fmt(r.hi, 4)) + " " + r.u;
  const bandText = (r) => r.bands.map(([max, v], i) => {
    const prev = i ? r.bands[i - 1][0] : null;
    const span = max >= 999 ? fmt(Math.ceil(prev), 0) + " kg üstü" : prev == null ? "≤ " + fmt(Math.ceil(max), 0) + " kg" : fmt(Math.ceil(prev), 0) + "–" + fmt(Math.ceil(max), 0) + " kg";
    return span + ": " + fmt(v, 3) + " " + r.u;
  }).join(" · ");

  function sourcesHtml(d) {
    const items = d.src.map((k) => SRC[k]).filter(Boolean)
      .map(([t, u]) => (u ? '<li><a href="' + esc(encodeURI(u)) + '" target="_blank" rel="noopener">' + "<span>" + esc(t) + "</span></a></li>" : "<li><span>" + esc(t) + "</span></li>")).join("");
    return items ? "<details><summary>Kaynaklar (" + d.src.length + ")</summary><div><ul class=\"src\">" + items +
      '</ul><p class="muted">Kaynaklar dozlar içindir; hazır konsantrasyon seçenekleri yaygın formlardır, kutudan doğrulayın.</p></div></details>' : "";
  }

  function renderDetail() {
    requestAnimationFrame(updatePeek);
    const box = $("#detail"), sel = state.sel;
    if (!sel) {
      box.innerHTML = '<div class="stack"><div class="card empty"><h2>İlaç seçin</h2><p>Kiloyu girin, listeden ilacı seçin; mL ve tablet miktarı burada görünür.</p></div></div>';
      return;
    }
    const d = BY_NAME.get(sel.name), list = regs(d), reg = list[sel.ri];
    const fav = state.fav.includes(d.n);
    let h = '<button type="button" class="back" data-act="back">← İlaç listesi</button><div class="stack"><div class="card stack">' +
      '<div class="title-row"><div><h2>' + esc(d.n) + '</h2><p class="muted">' + esc(d.a) + " · " + esc(d.cat) + "</p></div>" +
      '<button type="button" class="fav' + (fav ? " on" : "") + '" data-act="fav" aria-pressed="' + fav + '" aria-label="Favori">' + (fav ? "★" : "☆") + "</button></div>";

    if (d.status === "blocked") {
      h += '<p class="msg danger"><strong>Hesaplama kapalı.</strong> ' + esc(d.why) + "</p></div></div>";
      box.innerHTML = h; return;
    }
    if (d.status === "unverified")
      h += '<p class="msg danger"><strong>KAYNAK DOĞRULANAMADI – klinik kaydı.</strong> ' + "<span>" + esc(d.why) + "</span> Doz eski sürümden aynen alınmıştır.</p>";
    (d.warn || []).forEach((w) => { h += '<p class="msg danger"><span>' + esc(w) + "</span></p>"; });

    if (!reg) {
      const other = state.sp === "k" ? "d" : "k";
      h += '<p class="msg warn">Bu kayıtta <strong>' + SP[state.sp] + "</strong> dozu yok; hesaplama yapılmaz.</p>" +
        (d[other].length ? '<button type="button" data-act="swap">' + SP[other] + " dozunu göster</button>" : "") +
        sourcesHtml(d) + "</div></div>";
      box.innerHTML = h; return;
    }

    /* 1 – kullanım */
    h += '<div class="step"><h3>' + SP[state.sp] + " · kullanım şekli</h3><div class=\"chips\">" +
      list.map((r, i) => '<button type="button" class="opt' + (i === sel.ri ? " on" : "") + '" data-reg="' + i + '" aria-pressed="' + (i === sel.ri) + '">' + esc(r.l) + " · " + esc(r.r) + "</button>").join("") + "</div></div>";

    /* 2 – doz */
    if (reg.bands) {
      h += '<div class="step"><h3>Doz (kilo bandına göre)</h3><p class="muted">' + esc(bandText(reg)) + "</p></div>";
    } else {
      const picks = Array.from(new Set([reg.lo, reg.def, reg.hi])).sort((a, b) => a - b);
      h += '<div class="step"><h3>Doz · kaynak: ' + esc(range(reg)) + '</h3><div class="dose-row">' +
        picks.map((v) => '<button type="button" class="opt" data-dose="' + v + '">' + fmt(v, 4) + "</button>").join("") +
        '<label><input id="dose" type="text" inputmode="decimal" autocomplete="off" aria-label="Doz" value="' + esc(sel.doseText) + '"><span class="muted">' + esc(reg.u) + "</span></label></div></div>";
    }

    /* 3 – konsantrasyon */
    const forms = formsFor(d, reg);
    if (forms) {
      const mass = ["mg", "mcg"].includes(C.parseUnit(reg.u).amount);
      const isOn = (f) => sel.form && !sel.form.custom && !sel.form.vial && sel.form.t === f.t && sel.form.c === f.c;
      h += '<div class="step" id="concStep"><h3>Elinizdeki ürün (kutudaki yazıyla eşleştirin)</h3><div class="chips">' +
        forms.map((f, i) => '<button type="button" class="opt' + (isOn(f) ? " on" : "") + '" data-form="' + i + '" aria-pressed="' + !!isOn(f) + '">' + esc(f.l) + "</button>").join("") + "</div>" +
        "<details" + (sel.customOpen || !forms.length ? " open" : "") + ' id="custom"><summary>Farklı konsantrasyon gir</summary><div class="grid2">' +
        '<label class="field"><span>Değer</span><input id="cVal" type="text" inputmode="decimal" autocomplete="off" value="' + esc(sel.customText) + '"></label>' +
        '<label class="field"><span>Birim</span><select id="cType"><option value="ml">' + concLabel(reg) + " (sıvı)</option>" +
        (mass ? [["mcg", "mcg/mL (sıvı)"], ["tab", "mg / tablet"]].map(([v, l]) => '<option value="' + v + '"' + (sel.customType === v ? " selected" : "") + ">" + l + "</option>").join("") : "") + "</select></label></div>" +
        (concLabel(reg) === "mg/mL" ? '<p class="muted">Yüzde ile yazılıysa: %1 = 10 mg/mL, %5 = 50 mg/mL.</p>' : "") + "</details>";
      if (concLabel(reg) === "mg/mL")
        h += "<details" + (d.vial ? " open" : "") + '><summary>Toz flakon sulandırdım</summary><div class="grid2">' +
          '<label class="field"><span>Flakondaki miktar (mg)</span><input id="vMg" type="text" inputmode="decimal" placeholder="ör. 1000" value="' + esc(sel.vialMg) + '"></label>' +
          '<label class="field"><span>Sulandırma sonrası toplam hacim (mL)</span><input id="vMl" type="text" inputmode="decimal" placeholder="ör. 3,5" value="' + esc(sel.vialMl) + '"></label></div>' +
          '<p class="muted" id="vOut"></p></details>';
      h += "</div>";
    }
    h += '</div><div id="result" aria-live="polite"></div>';

    const info = [];
    (d.note || []).forEach((n) => info.push("<li><span>" + esc(n) + "</span></li>"));
    h += '<div class="card stack">' + (info.length ? '<ul class="notes">' + info.join("") + "</ul>" : "") +
      (sourcesHtml(d) || '<p class="muted">Bu kayıt için kaynak yok.</p>') + "</div></div>";
    box.innerHTML = h;
    renderResult();
  }

  /* Sonuç ekran dışındayken altta küçük özet */
  function updatePeek() {
    const p = $("#peek"), big = $("#result .big");
    const shown = big && state.tab === "doz" && big.offsetParent && big.getBoundingClientRect().bottom > window.innerHeight - (window.innerWidth < 860 ? 80 : 10);
    p.hidden = !shown;
    if (!shown) return;
    const res = big.closest(".result"), flagged = !!$(".msg.danger", res), warned = flagged || !!$(".msg.warn", res);
    p.classList.toggle("out", flagged);
    p.innerHTML = "<strong>" + (warned ? "⚠ " : "") + esc(big.firstChild.textContent) + " " + esc($("small", big).textContent) + "</strong><span>" +
      esc(state.sel.name) + (state.kg ? " · " + kgLabel() : "") + "<br>" + (warned ? "uyarıyı okuyun ↓" : "ayrıntı ↓") + "</span>";
  }

  /* Seçili ilaç için tek hesap noktası */
  function compute() {
    const sel = state.sel; if (!sel) return null;
    const d = BY_NAME.get(sel.name), reg = regs(d)[sel.ri];
    if (!reg || d.status === "blocked") return null;
    if (d.status === "unverified" && !sel.confirmed) return { confirm: true };
    const unit = C.parseUnit(reg.u);
    const needsKg = unit.perKg || !!reg.bands;
    if (needsKg || state.kgText) { const e = C.weightError(state.kg); if (e) return { error: e }; }
    const check = C.doseCheck(reg, sel.dose);
    if (check.state === "invalid" || check.state === "blocked") return { error: check.msg, danger: check.state === "blocked" };
    const a = C.amountFor(reg, sel.dose, state.kg);
    const factor = a.cri === "dk" ? 60 : 1;                    // dakikalık CRI → saatlik
    const total = a.total * factor;
    const out = { d, reg, a, check, total, needsKg };
    const forms = formsFor(d, reg);
    if (a.unit === "mL") out.ml = total;
    else if (forms) {
      if (!sel.form) out.needForm = true;
      else if (sel.form.t === "ml") out.ml = C.volumeFor(total, a.unit, sel.form.c);
      else if (a.cri) out.criTab = true;
      else out.tab = C.tabletsFor(total, a.unit, sel.form.c, {
        capsule: /kapsül/i.test(sel.form.l || "") && !/tablet/i.test(sel.form.l || ""),
        floor: /aşağı yuvarlayın/i.test(reg.l)
      });
    }
    return out;
  }

  function describe(r) {
    const sel = state.sel, per = r.a.cri ? "/saat" : "";
    const amount = fmt(r.total) + " " + r.a.unit + per;
    let give = amount, conc = "";
    if (r.ml != null && r.a.unit !== "mL") { give = fmtML(r.ml) + " mL" + per; conc = sel.form.l || fmt(sel.form.c, 4) + " " + concLabel(r.reg); }
    else if (r.tab) { give = (r.tab.usable ? C.tabText(r.tab.rounded) : fmt(r.tab.exact, 2)) + " tablet/kapsül"; conc = sel.form.l || fmt(sel.form.c, 4) + " mg/tablet"; }
    const dose = r.reg.bands ? "kilo bandı" : fmt(sel.dose, 4) + " " + r.reg.u + (r.a.cri ? (r.a.cri === "dk" ? "/dk" : "/saat") : "");
    return { amount, give, conc, dose };
  }

  function syringe(ml) {
    if (!SET.syr || !(ml > 0) || ml > 50) return "";
    const sizes = [[1, 0.1, 0.02], [3, 0.5, 0.1], [5, 1, 0.2], [10, 1, 0.5], [20, 5, 1], [50, 10, 2]];
    const [size, major, minor] = sizes.find((s) => ml <= s[0] + 1e-9);
    const x0 = 46, w = 330, X = (v) => x0 + (v / size) * w;
    let ticks = "";
    const n = Math.round(size / minor);
    for (let i = 0; i <= n; i++) {
      const v = i * minor, big = Math.abs(v / major - Math.round(v / major)) < 1e-6;
      ticks += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="12" y2="' + (big ? 28 : 20) + '" stroke="#cbd5e1" stroke-width="' + (big ? 1.4 : 0.8) + '"/>';
      if (big) ticks += '<text x="' + X(v) + '" y="62" fill="#93a3c0" font-size="11" text-anchor="middle">' + fmt(v, 2) + "</text>";
    }
    return '<svg class="syringe" viewBox="0 0 420 82" role="img" aria-label="' + size + " mL enjektörde " + fmtML(ml) + ' mL">' +
      '<rect x="' + x0 + '" y="12" width="' + Math.max(1.5, X(ml) - x0) + '" height="34" fill="#2dd4bf" opacity=".75"/>' +
      '<rect x="' + x0 + '" y="12" width="' + w + '" height="34" rx="3" fill="none" stroke="#cbd5e1" stroke-width="1.5"/>' + ticks +
      '<rect x="' + X(ml) + '" y="9" width="5" height="40" rx="1" fill="#f8fafc"/>' +
      '<line x1="' + (X(ml) + 5) + '" x2="412" y1="29" y2="29" stroke="#64748b" stroke-width="5"/><rect x="408" y="15" width="6" height="28" rx="2" fill="#64748b"/>' +
      '<path d="M46 23h-12v12h12M34 29H6" fill="none" stroke="#cbd5e1" stroke-width="1.5"/>' +
      '<text x="210" y="78" fill="#93a3c0" font-size="10.5" text-anchor="middle">Temsili ' + size + " mL enjektör</text></svg>";
  }

  function renderResult() {
    requestAnimationFrame(updatePeek);
    const box = $("#result"); if (!box) return;
    const sel = state.sel, reg = regs(BY_NAME.get(sel.name))[sel.ri];
    const input = $("#dose");
    if (input) {
      const st = C.doseCheck(reg, sel.dose).state;
      input.classList.toggle("bad", st !== "ok");
      $$("[data-dose]", $("#detail")).forEach((b) => b.classList.toggle("on", Number(b.dataset.dose) === sel.dose));
    }
    const r = compute();
    const step = $("#concStep"); if (step) step.classList.toggle("need", !!(r && r.needForm));
    if (r.confirm) {
      box.innerHTML = '<div class="card stack"><p>Bu dozun kaynağı doğrulanamadı.</p><button type="button" data-act="confirm">Doğrulanmadığını biliyorum, yine de hesapla</button></div>';
      return;
    }
    if (r.error) { box.innerHTML = '<p class="msg ' + (r.danger ? "danger" : "warn") + '">' + esc(r.error) + "</p>"; return; }

    const t = describe(r), per = r.a.cri ? "/saat" : "", warns = [];
    if (r.check.state !== "ok") warns.push(["danger", r.check.msg + " Kaynak: " + range(r.reg)]);
    if (r.d.status === "unverified") warns.push(["danger", "Kaynağı doğrulanmamış doz."]);
    if (r.a.capped) warns.push(["warn", "Üst sınır uygulandı: en fazla " + fmt(r.reg.max) + " " + r.a.unit + "."]);
    const limit = C.WEIGHT_WARN[state.sp];
    if (r.needsKg && state.kg > limit) warns.push(["warn", kgLabel() + " bir " + SP[state.sp].toLowerCase() + " için alışılmadık; kiloyu kontrol edin."]);

    let big, unitTxt, sub = "", extra = "", graphic = "", actions = "";
    if (r.ml != null) {
      big = fmtML(r.ml); unitTxt = "mL" + per;
      sub = r.a.unit === "mL" ? "" : "= " + t.amount;
      if (r.ml < 0.05) {
        warns.push(["warn", "Hacim çok küçük, güvenle ölçülemeyebilir. Seyreltmeyi düşünün."]);
        if (sel.form && concLabel(r.reg) === "mg/mL") actions += '<button type="button" data-act="dilute">Seyreltme hesapla</button>';
      }
      if (state.kg && !r.a.cri && r.a.unit !== "mL" && r.ml / state.kg > 2) warns.push(["warn", "Hacim alışılmadık derecede büyük. Seçtiğiniz konsantrasyonu kontrol edin."]);
      if (!r.a.cri) graphic = syringe(r.ml);
      if (r.reg.split) extra = "İkiye bölünürse: 12 saatte bir " + fmtML(r.ml / 2) + " mL";
    } else if (r.tab) {
      if (r.tab.usable) {
        big = C.tabText(r.tab.rounded); unitTxt = "tablet/kapsül";
        sub = "= " + fmt(r.tab.mg) + " mg" + (Math.abs(r.tab.deviation) > 0.005 ? " (hesaplanan " + t.amount + ", fark %" + (r.tab.deviation > 0 ? "+" : "−") + fmt(Math.abs(r.tab.deviation) * 100, 0) + ")" : "");
      } else {
        big = fmt(r.tab.exact, 2); unitTxt = "tablet/kapsül";
        sub = "= " + t.amount;
        warns.push(["danger", "Bu güçle doğru bölünemez. Daha uygun güçte ürün veya sıvı form seçin."]);
      }
      if (r.reg.split) extra = "İkiye bölünürse her seferinde " + fmt(r.tab.exact / 2, 2) + " tablet";
    } else {
      big = fmt(r.total); unitTxt = r.a.unit + per;
      if (r.needForm) sub = "mL / tablet için yukarıdan ürününüzü seçin veya konsantrasyonu girin ↑";
      if (r.criTab) warns.push(["warn", "CRI için sıvı konsantrasyonu seçin."]);
      if (r.reg.split) extra = "İkiye bölünürse 12 saatte bir " + fmt(r.total / 2) + " " + r.a.unit;
    }

    const facts = [];
    if (r.reg.bands) facts.push(kgLabel() + " bandı");
    else if (r.a.perKg) facts.push(t.dose + " × " + kgLabel());
    else facts.push("Hayvan başına " + t.dose);
    if (t.conc) facts.push(t.conc);
    facts.push(r.reg.f, r.reg.r);
    if (r.a.cri === "dk") facts.push("= " + fmt(r.a.total) + " " + r.a.unit + "/dk");
    if (r.a.cri && r.ml != null && r.a.unit !== "mL") { sub += " · seyreltilmemiş ilaç"; actions += '<button type="button" data-act="cri">Serumda CRI hazırla</button>'; }

    const danger = warns.some((w) => w[0] === "danger" && r.check.state !== "ok");
    box.innerHTML = '<div class="result' + (danger ? " out" : "") + '"><p class="who">' + SP[state.sp] + (state.kg ? " · " + kgLabel() : "") + "</p>" +
      '<p class="big">' + esc(big) + "<small>" + esc(unitTxt) + "</small></p>" +
      (sub ? '<p class="sub">' + esc(sub) + "</p>" : "") + (extra ? '<p class="sub">' + esc(extra) + "</p>" : "") +
      '<div class="facts">' + facts.map((f) => "<span>" + esc(f) + "</span>").join("") + "</div>" +
      warns.map(([k, w]) => '<p class="msg ' + k + '">' + esc(w) + "</p>").join("") + graphic +
      '<div class="actions"><button type="button" class="primary" data-act="add">Listeye ekle</button><button type="button" data-act="copy">Kopyala</button>' + actions + "</div></div>";
  }

  function entry() {
    const r = compute(); if (!r || r.error || r.confirm) return null;
    const t = describe(r);
    const flags = [];
    if (r.check.state !== "ok") flags.push("ARALIK DIŞI DOZ");
    if (r.d.status === "unverified") flags.push("KAYNAK DOĞRULANMADI");
    if (r.ml != null && r.ml < 0.05) flags.push("ÇOK KÜÇÜK HACİM");
    if (r.tab && !r.tab.usable) flags.push("TABLET BÖLÜNEMEZ");
    return {
      name: r.d.n, sp: SP[state.sp], kg: r.needsKg || state.kg ? kgLabel() : "",
      give: t.give,
      detail: [t.dose, t.give !== t.amount ? t.amount : "", t.conc, r.reg.f, r.reg.r].filter(Boolean).join(" · "),
      flags: flags.join(", ")
    };
  }
  const entryText = (e) => e.name + ": " + e.give + "\n  " + e.detail + (e.flags ? "\n  ⚠ " + e.flags : "");

  function pickCustom() {
    const sel = state.sel, v = parseNum(sel.customText);
    sel.form = customForm(sel.customType, v);
    $$("[data-form]", $("#detail")).forEach((b) => { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); });
    rememberForm(sel); renderResult();
  }

  $("#detail").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b || !state.sel) return;
    const sel = state.sel, d = BY_NAME.get(sel.name);
    if (b.dataset.reg != null) {
      sel.ri = Number(b.dataset.reg); resetDose(sel);
      const reg = regs(d)[sel.ri], f = formsFor(d, reg);
      if (!f) sel.form = null;
      renderDetail();
    } else if (b.dataset.dose != null) {
      sel.dose = Number(b.dataset.dose); sel.doseText = b.dataset.dose.replace(".", ",");
      $("#dose").value = sel.doseText; renderResult();
    } else if (b.dataset.form != null) {
      sel.form = formsFor(d, regs(d)[sel.ri])[Number(b.dataset.form)];
      sel.customText = ""; sel.vialMg = ""; sel.vialMl = ""; sel.customOpen = false;
      rememberForm(sel); renderDetail();
    } else switch (b.dataset.act) {
      case "back": if (history.state && history.state.drug) history.back(); else closeDrug(); break;
      case "swap": setSpecies(state.sp === "k" ? "d" : "k"); break;
      case "confirm": sel.confirmed = true; renderResult(); break;
      case "fav":
        state.fav = state.fav.includes(d.n) ? state.fav.filter((n) => n !== d.n) : [...state.fav, d.n];
        store.set("vd.fav", state.fav); renderDetail(); renderList(); break;
      case "add": { const e = entry(); if (e) { state.list.push(e); saveList(); toast("Listeye eklendi"); } break; }
      case "copy": { const e = entry(); if (e) copy(T([e.sp, e.kg].filter(Boolean).join(" · ") + "\n" + entryText(e))); break; }
      case "dilute": showTab("arac"); setField("dStock", sel.form.c); break;
      case "cri": {
        const reg = regs(d)[sel.ri], period = C.criPeriod(reg);
        const unit = reg.u.startsWith("mcg") ? (period === "dk" ? "mcg/kg/dk" : "mcg/kg/saat") : (period === "saat" ? "mg/kg/saat" : null);
        showTab("arac");
        if (unit) { setField("cUnit", unit); setField("cDose", sel.dose); setField("cConc", sel.form.c); }
        else toast("Bu birim için CRI aracına elle giriş yapın");
        $("#criCard").scrollIntoView(); break;
      }
    }
  });

  $("#detail").addEventListener("input", (ev) => {
    const el = ev.target, sel = state.sel; if (!sel) return;
    if (el.id === "dose") { sel.doseText = el.value; sel.dose = parseNum(el.value); renderResult(); }
    else if (el.id === "cVal") { sel.customText = el.value; sel.customOpen = true; sel.vialMg = ""; sel.vialMl = ""; if ($("#vMg")) { $("#vMg").value = ""; $("#vMl").value = ""; $("#vOut").textContent = ""; } pickCustom(); }
    else if (el.id === "cType") { sel.customType = el.value; if (sel.customText) pickCustom(); }
    else if (el.id === "vMg" || el.id === "vMl") {
      sel.vialMg = $("#vMg").value; sel.vialMl = $("#vMl").value;
      const mg = parseNum(sel.vialMg), ml = parseNum(sel.vialMl);
      if (mg > 0 && ml > 0) {
        const c = mg / ml;
        sel.form = { t: "ml", c, vial: true, l: "Flakon: " + fmt(mg) + " mg / " + fmt(ml) + " mL = " + fmt(c) + " mg/mL" };
        $("#vOut").textContent = "Konsantrasyon " + fmt(c) + " mg/mL olarak kullanılıyor.";
        sel.customText = ""; $("#cVal").value = "";
      } else { if (sel.form && sel.form.vial) sel.form = null; $("#vOut").textContent = ""; }
      $$("[data-form]", $("#detail")).forEach((x) => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
      renderResult();
    }
  });

  /* ───────── Acil / CPR ───────── */
  const CPR_DRUGS = DRUGS.filter((d) => d.cat === "Acil / CPR");
  const cprConc = store.get("vd.cpr", {});
  const DEFIB = [["Dış · monofazik", 4, 6], ["Dış · bifazik", 2, 4], ["İç · monofazik", 0.5, 1], ["İç · bifazik", 0.2, 0.4]];

  function buildAcil() {
    $("#tab-acil").innerHTML = '<div class="cols"><div class="card" id="cprTable"></div><div class="stack">' +
      '<div class="card stack"><h2>CPR ritmi</h2><p class="muted">110 bası/dk · 2 dakikalık döngüler · her döngüde basıyı yapan değişir · adrenalin her iki döngüde bir (3–5 dk).</p>' +
      '<p><span class="timer" id="cprClock">00:00</span><span class="dot" id="cprDot"></span></p><p class="sub" id="cprCycle">Hazır</p>' +
      '<div class="actions"><button type="button" class="primary" id="cprStart">Başlat</button></div></div><div class="card" id="defib"></div></div></div>';
    $("#cprTable").addEventListener("change", (ev) => {
      const s = ev.target.closest("select[data-cpr]"); if (!s) return;
      let v = s.value;
      if (v === "other") { v = parseNum(window.prompt(T("Ampuldeki konsantrasyon (mg/mL, U/mL veya mEq/mL):"), "")); }
      if (Number(v) > 0) { cprConc[s.dataset.cpr] = Number(v); store.set("vd.cpr", cprConc); }
      renderAcil();
    });
    $("#cprStart").addEventListener("click", () => (metro.on ? metroStop() : metroStart()));
  }

  function renderAcil() {
    const kgOk = weightOk();
    let h = "<h2>Acil doz tablosu</h2><p class=\"muted\">" + SP[state.sp] + (kgOk ? " · <strong>" + kgLabel() + "</strong>" : "") + " · RECOVER 2024. Ampuldeki konsantrasyonu satırdan kontrol edin.</p>";
    if (!kgOk) h += '<p class="msg warn">' + esc(C.weightError(state.kg)) + "</p>";
    else if (state.kg > C.WEIGHT_WARN[state.sp]) h += '<p class="msg warn">' + kgLabel() + " bir " + SP[state.sp].toLowerCase() + " için alışılmadık; kiloyu kontrol edin.</p>";
    CPR_DRUGS.forEach((d) => {
      const reg = regs(d)[0]; if (!reg) return;
      const def = d.n === "Atropin" ? 0.5 : d.forms[0].c;
      const conc = cprConc[d.n] || def;
      const unit = C.parseUnit(reg.u).amount;
      const cu = (unit === "U" ? "U" : unit === "mEq" ? "mEq" : "mg") + "/mL";
      const opts = d.forms.map((f) => f.c); if (!opts.includes(conc)) opts.push(conc);
      let vol = "—", amt = "";
      if (kgOk) { const a = C.amountFor(reg, reg.def, state.kg); vol = fmtML(C.volumeFor(a.total, a.unit, conc)); amt = fmt(a.total) + " " + a.unit; }
      h += '<div class="row"><div><strong>' + esc(d.n) + '</strong><p class="muted">' + fmt(reg.def, 4) + " " + reg.u + (amt ? " = " + amt : "") + " · " + esc(reg.f) + '</p><select data-cpr="' + esc(d.n) + '" aria-label="' + esc(d.n) + ' konsantrasyonu">' +
        opts.map((c) => '<option value="' + c + '"' + (c === conc ? " selected" : "") + ">" + fmt(c, 4) + " " + cu + "</option>").join("") +
        '<option value="other">Diğer…</option></select></div><p class="vol">' + vol + "<small>mL</small></p></div>";
    });
    $("#cprTable").innerHTML = h;
    $("#defib").innerHTML = "<h2>Defibrilasyon</h2>" + DEFIB.map(([l, lo, hi]) =>
      '<div class="row"><div><strong>' + l + '</strong><p class="muted">' + fmt(lo) + "–" + fmt(hi) + ' J/kg</p></div><p class="vol">' +
      (kgOk ? fmt(lo * state.kg, 1) + "–" + fmt(hi * state.kg, 1) : "—") + "<small>J</small></p></div>").join("");
  }

  const metro = { on: false };
  function beep(freq, at, len) {
    const ctx = metro.ctx; if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; g.gain.setValueAtTime(0.25, at); g.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(g); g.connect(ctx.destination); o.start(at); o.stop(at + len);
  }
  function metroStart() {
    try { metro.ctx = metro.ctx || new (window.AudioContext || window.webkitAudioContext)(); metro.ctx.resume(); } catch (e) { metro.ctx = null; }
    metro.on = true; metro.t0 = Date.now(); metro.next = metro.ctx ? metro.ctx.currentTime + 0.05 : 0; metro.cycle = 0;
    $("#cprStart").textContent = "Durdur";
    metro.sched = setInterval(() => {
      if (!metro.ctx) return;
      if (metro.next < metro.ctx.currentTime - 0.2) metro.next = metro.ctx.currentTime;
      while (metro.next < metro.ctx.currentTime + 0.15) { beep(880, metro.next, 0.05); metro.next += 60 / 110; }
    }, 40);
    metro.blink = setInterval(() => { const d = $("#cprDot"); d.classList.add("hit"); setTimeout(() => d.classList.remove("hit"), 150); }, 60000 / 110);
    const tick = () => {
      const s = Math.floor((Date.now() - metro.t0) / 1000), cycle = Math.floor(s / 120) + 1;
      $("#cprClock").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
      if (cycle !== metro.cycle) {
        if (metro.cycle && metro.ctx) [0, 0.25, 0.5].forEach((o) => beep(1320, metro.ctx.currentTime + o, 0.18));
        if (metro.cycle && navigator.vibrate) navigator.vibrate([200, 100, 200]);
        metro.cycle = cycle;
        $("#cprCycle").textContent = "Döngü " + cycle + (cycle > 1 ? " · basıyı yapanı değiştirin" : "") + (cycle % 2 === 1 ? " · adrenalin zamanı" : "");
      }
    };
    tick(); metro.clock = setInterval(tick, 250);
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then((l) => { if (metro.on) metro.lock = l; else l.release(); }, () => {});
  }
  function metroStop() {
    metro.on = false; [metro.sched, metro.blink, metro.clock].forEach(clearInterval);
    if (metro.lock) { metro.lock.release().catch(() => {}); metro.lock = null; }
    $("#cprStart").textContent = "Yeniden başlat"; $("#cprCycle").textContent = "Durduruldu";
  }

  /* ───────── Liste ───────── */
  function saveList() {
    store.set("vd.list", state.list, session);
    const b = $("#listCount"); b.textContent = state.list.length; b.hidden = !state.list.length;
    renderListTab();
  }
  function listText() {
    return ["VetDoz Pro – " + new Date().toLocaleDateString(I.locale), state.patient ? T("Hasta:") + " " + state.patient : "", ""]
      .concat(state.list.map((e, i) => (i + 1) + ") " + T(entryText(e) + "\n  " + [e.sp, e.kg].filter(Boolean).join(" · "))))
      .concat(["", T("Hekim kontrolü gerektirir.")]).filter((x, i) => x !== "" || i > 1).join("\n");
  }
  function buildListTab() {
    $("#tab-liste").innerHTML = '<div class="card stack"><h2>Hasta ilaç listesi</h2><p class="print-only" id="printDate"></p>' +
      '<label class="field"><span>Hasta / sahip adı (isteğe bağlı)</span><input id="patient" type="text" autocomplete="off"></label><div id="items"></div></div>';
    $("#patient").value = state.patient;
    $("#patient").addEventListener("input", (e) => { state.patient = e.target.value; store.set("vd.patient", state.patient, session); });
    $("#items").addEventListener("click", (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.del != null) { state.list.splice(Number(b.dataset.del), 1); saveList(); }
      else if (b.dataset.act === "copy") copy(listText());
      else if (b.dataset.act === "wa") window.open("https://wa.me/?text=" + encodeURIComponent(listText()), "_blank", "noopener");
      else if (b.dataset.act === "print") { $("#printDate").textContent = "VetDoz Pro · " + new Date().toLocaleDateString(I.locale) + " · Hekim kontrolü gerektirir."; window.print(); }
      else if (b.dataset.act === "clear" && window.confirm(T("Liste ve hasta adı silinsin mi?"))) { state.list = []; state.patient = ""; $("#patient").value = ""; store.set("vd.patient", "", session); saveList(); }
    });
  }
  function renderListTab() {
    const box = $("#items"); if (!box) return;
    if (!state.list.length) { box.innerHTML = '<p class="empty">Liste boş. Bir ilacın sonucunda “Listeye ekle”ye dokunun.</p>'; return; }
    const mixed = state.list.some((e) => (e.kg && weightOk() && e.kg !== kgLabel()) || e.sp !== SP[state.sp]) ||
      new Set(state.list.map((e) => e.sp + e.kg)).size > 1;
    box.innerHTML = (mixed ? '<p class="msg warn">Listede şu anki hastadan farklı kilo veya türle hesaplanmış satır var. Her satırı kontrol edin.</p>' : "") +
      state.list.map((e, i) => '<div class="item"><div><strong>' + esc(e.name) + ": " + esc(e.give) + '</strong><p class="muted">' + esc([e.sp, e.kg].filter(Boolean).join(" · ")) + " · " + esc(e.detail) + "</p>" +
        (e.flags ? '<p class="msg danger">⚠ ' + esc(e.flags) + "</p>" : "") + '</div><button type="button" class="no-print" data-del="' + i + '" aria-label="Satırı sil">✕</button></div>').join("") +
      '<div class="actions no-print"><button type="button" class="primary" data-act="wa">WhatsApp ile paylaş</button><button type="button" data-act="copy">Kopyala</button><button type="button" data-act="print">Yazdır</button><button type="button" data-act="clear">Temizle</button></div>';
  }

  /* ───────── Araçlar ───────── */
  const field = (id, label, ph) => '<label class="field"><span>' + label + '</span><input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + (ph || "") + '"></label>';
  function buildTools() {
    $("#tab-arac").innerHTML = '<div class="cols">' +
      '<div class="card stack" id="criCard"><h2>CRI (sürekli infüzyon)</h2><p class="muted">Bir ilacı serum içinde saatlerce sabit hızda vermek için. Doz ve konsantrasyonu girin; torba ve sıvı hızını da girerseniz torbaya kaç mL ilaç ekleyeceğinizi gösterir.</p><div class="grid2">' + field("cKg", "Ağırlık (kg)") + field("cDose", "Doz") +
      '<label class="field"><span>Doz birimi</span><select id="cUnit"><option>mcg/kg/dk</option><option>mcg/kg/saat</option><option>mg/kg/saat</option><option>mg/kg/gün</option></select></label>' +
      field("cConc", "İlaç konsantrasyonu (mg/mL)") + field("cBag", "Torba hacmi (mL)", "isteğe bağlı") + field("cRate", "Sıvı hızı (mL/saat)", "isteğe bağlı") + '</div><div id="cOut"></div></div>' +
      '<div class="stack"><div class="card stack"><h2>Seyreltme</h2><p class="muted">Çok küçük hacimleri (ör. 0,03 mL) doğru çekebilmek için ilacı seyreltin. Eldeki ve hedef konsantrasyonu girin; ne kadar ilaç ve ne kadar sıvı karıştıracağınızı söyler.</p><div class="grid2">' + field("dStock", "Eldeki (mg/mL)") + field("dTarget", "Hedef (mg/mL)") + field("dFinal", "Hazırlanacak toplam (mL)") + '</div><div id="dOut"></div></div>' +
      '<div class="card stack"><h2>Flakon sulandırma</h2><p class="muted">Toz flakona sıvı ekledikten sonra ilacın kaç mg/mL olduğunu bulur; sonucu ilaç sayfasında “Toz flakon sulandırdım” bölümüne yazabilirsiniz.</p><div class="grid2">' + field("fMg", "Flakondaki miktar (mg)") + field("fMl", "Toplam son hacim (mL)") + field("fC", "veya istenen mg/mL") + '</div><div id="fOut"></div></div></div></div>';
    $("#tab-arac").addEventListener("input", (e) => { if (e.target.id === "cKg") e.target.dataset.touched = "1"; renderTools(); });
  }
  function setField(id, v) { const el = $("#" + id); el.value = typeof v === "number" ? String(Math.round(v * 1e4) / 1e4).replace(".", ",") : v; renderTools(); }
  function renderTools() {
    const val = (id) => parseNum($("#" + id).value);
    const out = (id, html, bad) => { $("#" + id).innerHTML = html ? '<div class="' + (bad ? "msg danger" : "result") + '">' + html + "</div>" : ""; };
    if (!$("#cKg").dataset.touched) $("#cKg").value = weightOk() ? String(state.kg).replace(".", ",") : "";
    const kg = val("cKg");
    const c = kg != null && !C.weightError(kg) ? C.cri({ kg, dose: val("cDose"), unit: $("#cUnit").value, conc: val("cConc"), bagMl: val("cBag"), rate: val("cRate") }) : null;
    if (!c) out("cOut", "");
    else if (c.error) out("cOut", esc(c.error), true);
    else out("cOut", '<p class="who">' + fmt(kg, 2) + " kg · " + fmt(c.mgPerHour) + " mg/saat</p>" +
      (c.drugMl != null ? '<p class="big">' + fmtML(c.drugMl) + '<small>mL ilaç</small></p><p class="sub">Torbadan ' + fmtML(c.drugMl) + " mL sıvı çekip yerine " + fmtML(c.drugMl) + " mL ilaç (" + fmt(c.drugMg) + " mg) ekleyin.</p><p class=\"sub\">" + fmt(val("cRate")) + " mL/saat hızda torba " + fmt(c.bagHours, 1) + " saat sürer.</p>" : "") +
      '<p class="sub">Seyreltmeden şırınga pompası ile: ' + fmtML(c.pumpMlPerHour) + " mL/saat</p>");
    const d = C.dilution(val("dStock"), val("dTarget"), val("dFinal"));
    if (!d) out("dOut", "");
    else if (d.error) out("dOut", esc(d.error), true);
    else out("dOut", '<p class="big">' + fmtML(d.stockMl) + '<small>mL ilaç</small></p><p class="sub">+ ' + fmtML(d.diluentMl) + " mL uygun seyreltici</p>");
    const mg = val("fMg"), ml = val("fMl"), want = val("fC");
    if (mg > 0 && ml > 0) out("fOut", '<p class="big">' + fmt(mg / ml) + "<small>mg/mL</small></p>");
    else if (mg > 0 && want > 0) out("fOut", '<p class="big">' + fmtML(mg / want) + '<small>mL toplam son hacim</small></p><p class="sub">Toz hacmi eklendiği için eklenecek sıvı bundan az olabilir; prospektüse bakın.</p>');
    else out("fOut", "");
  }

  /* ───────── Ayarlar ───────── */
  const VERSION = "3.4";
  function seg(key, opts) {
    return '<div class="seg" role="group">' + opts.map(([v, l]) => '<button type="button" data-set="' + key + '" data-val="' + esc(String(v)) + '" aria-pressed="' + (String(SET[key]) === String(v)) + '" class="' + (String(SET[key]) === String(v) ? "on" : "") + '">' + l + "</button>").join("") + "</div>";
  }
  function buildSettings() {
    $("#tab-ayar").innerHTML = '<div class="stack narrow"><div class="card stack"><h2>Ayarlar</h2>' +
      "<h3>Görünüm</h3>" +
      '<div class="setrow"><span>Tema</span>' + seg("theme", [["light", "Aydınlık"], ["dark", "Karanlık"], ["auto", "Otomatik"]]) + "</div>" +
      '<div class="setrow"><span>Dil</span>' + seg("lang", [["tr", "Türkçe"], ["en", "English"]]) + "</div>" +
      '<div class="setrow"><span>Yazı boyutu</span>' + seg("size", [["n", "Normal"], ["l", "Büyük"], ["xl", "Çok büyük"]]) + "</div>" +
      "<h3>Hesaplama</h3>" +
      '<div class="setrow"><span>Açılışta seçili tür</span>' + seg("sp", [["k", "Kedi"], ["d", "Köpek"]]) + "</div>" +
      '<div class="setrow"><span>Şırınga önizlemesini göster</span>' + seg("syr", [[true, "Açık"], [false, "Kapalı"]]) + "</div>" +
      "<h3>Veriler</h3>" +
      '<p class="muted">Bu bilgiler yalnızca bu cihazda saklanır.</p>' +
      '<div><button type="button" data-act="wipe">Favorileri, son kullanılanları ve kayıtlı konsantrasyonları temizle</button></div>' +
      "<h3>Hakkında</h3>" +
      '<p class="muted"><span data-notr>VetDoz Pro</span> · Sürüm ' + VERSION + " · " + esc(DATA_DATE) + " · " + DRUGS.length + " kayıt</p>" +
      '<p class="muted"><a href="kontrol.html">Tüm doz tablosu ve kaynaklar</a></p></div></div>';
    $("#tab-ayar").addEventListener("click", (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.set) {
        const k = b.dataset.set; let v = b.dataset.val;
        if (k === "syr") v = v === "true";
        I.save({ [k]: v });
        if (k === "lang") { location.reload(); return; }
        if (k === "theme" || k === "size") I.applyTheme();
        $$('[data-set="' + k + '"]', $("#tab-ayar")).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
        if (k === "syr") renderResult();
      } else if (b.dataset.act === "wipe" && window.confirm(T("Favorileriniz, son kullanılanlar ve kayıtlı konsantrasyonlar silinsin mi?"))) {
        ["vd.fav", "vd.recent", "vd.form", "vd.cpr"].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* yok */ } });
        state.fav = []; state.recent = []; Object.keys(cprConc).forEach((k) => delete cprConc[k]);
        renderList(); renderDetail(); renderAcil(); toast("Silindi");
      }
    });
  }

  /* ───────── Genel ───────── */
  function showTab(t) {
    state.tab = t;
    $$(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
    $("#gear").classList.toggle("on", t === "ayar");
    $$("main .tab").forEach((s) => { s.hidden = s.id !== "tab-" + t; });
    if (t === "liste") renderListTab();
    window.scrollTo(0, 0);
    requestAnimationFrame(updatePeek);
  }

  function renderPresets() {
    $("#presets").innerHTML = PRESETS[state.sp].map((v) => '<button type="button" class="' + (v === state.kg ? "on" : "") + '" data-kg="' + v + '">' + fmt(v, 1) + " kg</button>").join("");
  }
  function setWeight(text, fromInput) {
    state.kgText = text; state.kg = parseNum(text);
    if (!fromInput) $("#weight").value = text;
    const msg = $("#weightMsg"); let m = "";
    if (text.trim()) {
      if (state.kg == null) m = "Ağırlığı sayı olarak girin (ör. 4,5).";
      else m = C.weightError(state.kg) || (state.kg > C.WEIGHT_WARN[state.sp] ? fmt(state.kg, 2) + " kg bir " + SP[state.sp].toLowerCase() + " için alışılmadık; kontrol edin." : "");
    }
    msg.textContent = m; msg.hidden = !m;
    renderPresets(); renderResult(); renderAcil(); renderTools(); renderListTab();
  }
  function setSpecies(sp) {
    if (sp === state.sp) return;
    state.sp = sp;
    $$("[data-sp]").forEach((b) => b.classList.toggle("on", b.dataset.sp === sp));
    if (state.sel) { state.sel.ri = 0; state.sel.confirmed = false; resetDose(state.sel); }
    renderDetail(); renderList(); setWeight(state.kgText);
  }

  $$(".tabs button").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.tab === "doz" && state.tab === "doz" && state.sel) { if (history.state && history.state.drug) history.back(); else closeDrug(); return; }
    showTab(b.dataset.tab);
  }));
  $$("[data-sp]").forEach((b) => b.addEventListener("click", () => setSpecies(b.dataset.sp)));
  $("#weight").addEventListener("input", (e) => setWeight(e.target.value, true));
  $("#weight").addEventListener("keydown", (e) => { if (e.key === "Enter") e.target.blur(); });
  const bump = (s) => { const v = Math.round(((state.kg || 0) + s) * 100) / 100; if (v > 0 && v <= C.WEIGHT_MAX) setWeight(String(v).replace(".", ",")); };
  $("#wMinus").addEventListener("click", () => bump(-0.1));
  $("#wPlus").addEventListener("click", () => bump(0.1));
  $("#presets").addEventListener("click", (e) => { const b = e.target.closest("[data-kg]"); if (b) setWeight(b.dataset.kg.replace(".", ",")); });
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; renderList(); });
  $("#cats").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (b) { state.cat = b.dataset.cat; renderCats(); renderList(); } });
  $("#drugList").addEventListener("click", (e) => { const b = e.target.closest("[data-drug]"); if (b) openDrug(b.dataset.drug, true); });
  window.addEventListener("popstate", (e) => { if (e.state && e.state.drug) openDrug(e.state.drug, false); else if (state.sel) closeDrug(); });

  const head = () => document.documentElement.style.setProperty("--head", $(".top").offsetHeight + "px");
  window.addEventListener("resize", head);
  window.addEventListener("resize", updatePeek);
  window.addEventListener("scroll", updatePeek, { passive: true });
  $("#peek").addEventListener("click", () => $("#result").scrollIntoView({ block: "center", behavior: "smooth" }));
  $("#dataDate").textContent = DATA_DATE;
  $("#drugCount").textContent = DRUGS.length;
  buildAcil(); buildListTab(); buildTools(); buildSettings();
  $("#gear").addEventListener("click", () => showTab(state.tab === "ayar" ? "doz" : "ayar"));
  $$("[data-sp]").forEach((b) => b.classList.toggle("on", b.dataset.sp === state.sp));
  renderCats(); renderList(); renderDetail(); setWeight(""); saveList();
  I.start();
  if (history.state && history.state.drug) history.replaceState(null, "");
  head();

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol))
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
