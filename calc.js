/* VetDoz Pro – saf hesaplama fonksiyonları (arayüzden bağımsız, testlenebilir). */
(function (root) {
  "use strict";

  let LOCALE = "tr-TR";
  const EPS = 1e-9;
  const WEIGHT_MAX = 120;                 // üstü hesaplanmaz
  const WEIGHT_WARN = { k: 12, d: 90 };   // üstü uyarı
  const BLOCK_FACTOR = 5;                 // üst sınırın bu katından fazlası hesaplanmaz

  /* "2,5" / "2.5" → 2.5 ; geçersiz → null */
  function parseNum(v) {
    if (typeof v === "number") return Number.isFinite(v) ? v : null;
    const s = String(v == null ? "" : v).trim().replace(",", ".");
    if (!/^(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  /* Türkçe biçim; binlik ayırıcı yok (1.000 ile 1,000 karışmasın) */
  function fmt(n, digits) {
    if (n == null || !Number.isFinite(n)) return "—";
    const a = Math.abs(n);
    let d = digits;
    if (d == null) d = a >= 100 ? 1 : a >= 1 ? 2 : a >= 0.1 ? 3 : 4;
    return n.toLocaleString(LOCALE, { maximumFractionDigits: d, useGrouping: false });
  }
  const fmtML = (v) => fmt(v, v >= 10 ? 1 : v >= 1 ? 2 : v >= 0.01 ? 3 : 4);

  function parseUnit(u) {
    const [amount, per] = String(u).split("/");
    return { amount, perKg: per === "kg" };
  }

  function criPeriod(reg) {
    if (/saatte \(CRI\)/.test(reg.f)) return "saat";
    if (/dakikada \(CRI\)/.test(reg.f)) return "dk";
    return null;
  }

  function weightError(kg) {
    if (kg == null) return "Hasta ağırlığını girin.";
    if (!(kg > 0)) return "Ağırlık sıfırdan büyük olmalı.";
    if (kg > WEIGHT_MAX) return "Ağırlık " + WEIGHT_MAX + " kg üzerinde: girişi kontrol edin.";
    return null;
  }

  function bandValue(bands, kg) {
    for (const [maxKg, value] of bands) if (kg <= maxKg + EPS) return value;
    return bands[bands.length - 1][1];
  }

  /* Dozun kaynak aralığına göre durumu */
  function doseCheck(reg, dose) {
    if (reg.bands) return { state: "ok" };
    if (dose == null || !(dose > 0)) return { state: "invalid", msg: "Geçerli bir doz girin." };
    if (reg.hard && dose > reg.hi * (1 + 1e-6))
      return { state: "blocked", msg: "Bu doz güvenlik sınırının üzerinde: hesaplanmadı." };
    if (dose > reg.hi * BLOCK_FACTOR + EPS)
      return { state: "blocked", msg: "Girilen doz üst sınırın " + BLOCK_FACTOR + " katından fazla: hesaplanmadı. Birimi kontrol edin." };
    if (dose > reg.hi * (1 + 1e-6)) return { state: "high", msg: "Kaynak aralığının ÜSTÜNDE." };
    if (dose < reg.lo * (1 - 1e-6)) return { state: "low", msg: "Kaynak aralığının altında." };
    return { state: "ok" };
  }

  /* Toplam miktar (doz başına; CRI ise saat veya dakika başına) */
  function amountFor(reg, dose, kg) {
    const unit = parseUnit(reg.u);
    let total, perKgDose = null, bandDose = null;
    if (reg.bands) {
      bandDose = bandValue(reg.bands, kg);
      total = bandDose;
    } else if (unit.perKg) {
      perKgDose = dose;
      total = dose * kg;
    } else {
      total = dose;
    }
    let capped = false;
    if (reg.max != null && total > reg.max + EPS) { total = reg.max; capped = true; }
    return { total, unit: unit.amount, perKg: unit.perKg, perKgDose, bandDose, capped, cri: criPeriod(reg) };
  }

  /* Konsantrasyonun taban birimine çevir: mg, U veya mEq */
  function toBase(value, unit) {
    if (unit === "mcg") return { v: value / 1000, u: "mg" };
    if (unit === "g") return { v: value * 1000, u: "mg" };
    return { v: value, u: unit };
  }

  /* conc: taban birim / mL */
  function volumeFor(total, unit, conc) {
    if (unit === "mL") return total;
    if (!(conc > 0)) return null;
    return toBase(total, unit).v / conc;
  }

  /* Tablet: çeyreğe (kapsülde tama) yuvarlar */
  function tabletsFor(total, unit, mgPerTab, opts) {
    const o = opts || {};
    const b = toBase(total, unit);
    if (b.u !== "mg" || !(mgPerTab > 0)) return null;
    const exact = b.v / mgPerTab;
    const step = o.capsule ? 1 : 0.25;
    const raw = exact / step;
    const rounded = (o.floor ? Math.floor(raw + 1e-6) : Math.round(raw + 1e-9)) * step;
    const deviation = exact > 0 ? (rounded - exact) / exact : 0;
    return { exact, rounded, deviation, mg: rounded * mgPerTab, usable: rounded > 0 && Math.abs(deviation) <= 0.15 + 1e-9 };
  }

  function tabText(n) {
    const whole = Math.floor(n + 1e-9), q = Math.round((n - whole) * 4);
    const frac = ["", "¼", "½", "¾"][q] || "";
    if (!whole) return frac || "0";
    return whole + frac;
  }

  /* ───── Araçlar ───── */
  function dilution(stock, target, finalMl) {
    if (!(stock > 0 && target > 0 && finalMl > 0)) return null;
    if (target > stock + EPS) return { error: "Hedef konsantrasyon stoktan yüksek olamaz." };
    const stockMl = target * finalMl / stock;
    return { stockMl, diluentMl: finalMl - stockMl };
  }

  /* unit: "mcg/kg/dk" | "mcg/kg/saat" | "mg/kg/saat" | "mg/kg/gün" */
  function criMgPerHour(dose, unit, kg) {
    const f = { "mcg/kg/dk": 60 / 1000, "mcg/kg/saat": 1 / 1000, "mg/kg/saat": 1, "mg/kg/gün": 1 / 24 }[unit];
    return f == null ? null : dose * kg * f;
  }

  function cri(o) {
    const mgH = criMgPerHour(o.dose, o.unit, o.kg);
    if (!(mgH > 0 && o.conc > 0)) return null;
    const out = { mgPerHour: mgH, pumpMlPerHour: mgH / o.conc };
    if (o.bagMl > 0 && o.rate > 0) {
      out.bagHours = o.bagMl / o.rate;
      out.drugMg = mgH * out.bagHours;
      out.drugMl = out.drugMg / o.conc;
      if (out.drugMl > o.bagMl) out.error = "Gereken ilaç hacmi torba hacmini aşıyor.";
    }
    return out;
  }

  const api = { setLocale(l) { LOCALE = l; }, parseNum, fmt, fmtML, parseUnit, criPeriod, weightError, bandValue, doseCheck, amountFor, toBase,
    volumeFor, tabletsFor, tabText, dilution, criMgPerHour, cri, WEIGHT_MAX, WEIGHT_WARN, BLOCK_FACTOR };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof self !== "undefined" ? self : this);
