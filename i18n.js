/* VetDoz Pro – ayarlar, tema ve arayüz çevirisi (TR → EN).
   Yalnızca arayüz metinleri çevrilir. İlaç notları, uyarıları ve endikasyon başlıkları
   hekim onayı olmadan çevrilmez; Türkçe kalır. */
(function (root) {
  "use strict";
  const KEY = "vd.set";
  const DEFAULTS = { theme: "light", lang: "tr", size: "n", sp: "k", syr: true };
  let S = Object.assign({}, DEFAULTS);
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* gizli sekme */ }
  if (S.lang !== "en") S.lang = "tr";
  const EN = S.lang === "en";
  const locale = EN ? "en-US" : "tr-TR";

  function save(patch) {
    Object.assign(S, patch);
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* yok */ }
  }

  /* ───── Tema / yazı boyutu ───── */
  const mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function applyTheme() {
    const d = document.documentElement;
    const th = S.theme === "auto" ? (mq && mq.matches ? "dark" : "light") : S.theme === "dark" ? "dark" : "light";
    d.dataset.theme = th;
    d.dataset.size = S.size || "n";
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", th === "dark" ? "#0a0f1d" : "#f8fafc");
  }
  if (mq && mq.addEventListener) mq.addEventListener("change", () => { if (S.theme === "auto") applyTheme(); });

  /* ───── Sözlük ───── */
  const D = {
    "Veteriner Doz & Klinik Asistanı": "Veterinary Dose & Clinical Assistant",
    "VetDoz Pro – Veteriner Doz ve mL Hesaplama": "VetDoz Pro – Veterinary Dose & mL Calculator",
    "Dozlar": "Doses", "Acil": "Emergency", "Liste": "List", "Araçlar": "Tools", "Ayarlar": "Settings",
    "Bölümler": "Sections", "Tür": "Species", "Kedi": "Cat", "Köpek": "Dog", "kedi": "cat", "köpek": "dog",
    "0,1 kg azalt": "Decrease by 0.1 kg", "0,1 kg artır": "Increase by 0.1 kg",
    "Hasta ağırlığı (kg)": "Patient weight (kg)", "Kilo": "Weight",
    "İlaç, etken madde veya ticari ad…": "Drug, active ingredient or brand name…", "İlaç ara": "Search drugs",
    "Yalnız veteriner hekim kullanımı içindir.": "For use by veterinary professionals only.",
    "Hesaplanan her dozu ve ürün konsantrasyonunu kutu / prospektüsten doğrulayın; son karar hekime aittir.": "Verify every calculated dose and product concentration against the package or label; the final decision rests with the veterinarian.",
    "Veri tarihi:": "Data date:", "kayıt ·": "entries ·", "Tüm doz tablosu ve kaynaklar": "Full dose table & sources",
    "Hatalı doz bildir": "Report an incorrect dose",
    "Hesaplama için JavaScript açık olmalı.": "JavaScript must be enabled.",
    /* kategoriler */
    "Tümü": "All", "★ Favoriler": "★ Favorites", "Antibiyotik": "Antibiotic", "Antiparaziter": "Antiparasitic",
    "Antiemetik": "Antiemetic", "Mide Koruyucu": "Gastroprotectant", "İştah Uyarıcı": "Appetite stimulant",
    "Analjezik": "Analgesic", "Sedatif": "Sedative", "Anestezik": "Anesthetic", "Antikonvülsan": "Anticonvulsant",
    "Acil / CPR": "Emergency / CPR", "Diüretik": "Diuretic", "Kalp": "Cardiac", "Solunum": "Respiratory",
    "Kortikosteroid": "Corticosteroid", "Antihistaminik": "Antihistamine", "Toksikoloji": "Toxicology",
    "Onkoloji": "Oncology", "Pratik Klinik": "Clinical practice", "Hormon / Destek": "Hormone / Support",
    /* liste */
    "Hesap kapalı": "Calculation disabled", "Doğrulanmadı": "Unverified", "dozu yok": "dose not listed",
    "Kritik klinik bilgiler": "Critical clinical notes",
    "Doksisiklin (Monodoks):": "Doxycycline (Monodoks):",
    "Kapsül dışı toz olarak verilmez. Kedide ardından mama veya sıvı verin.": "Do not give as loose powder outside the capsule. In cats, follow with food or fluid.",
    "Meloksikam:": "Meloxicam:",
    "İdame dozu kedide 0,05, köpekte 0,1 mg/kg. Kedide tekrarlayan doz böbrek riski taşır.": "Maintenance dose is 0.05 mg/kg in cats and 0.1 mg/kg in dogs. Repeated dosing in cats carries kidney risk.",
    "Enrofloksasin (Baytril):": "Enrofloxacin (Baytril):",
    "Kedide günde tek doz; 5 mg/kg/gün aşılmaz.": "Once daily in cats; do not exceed 5 mg/kg/day.",
    "Flakonlar (ör. Novosef):": "Vials (e.g. Novosef):",
    "mL hesabı sulandırma sonrası son konsantrasyona göre yapılır.": "Calculate mL from the final concentration after reconstitution.",
    "Favoriler": "Favorites", "Son kullanılanlar": "Recently used", "Sonuç yok.": "No results.",
    "Kategori filtresini kaldırmayı deneyin.": "Try removing the category filter.",
    "Etken madde adıyla da arayabilirsiniz.": "You can also search by active ingredient.",
    "Henüz favori yok. İlaç sayfasındaki ☆ ile ekleyin.": "No favorites yet. Add them with ☆ on a drug page.",
    /* detay */
    "← İlaç listesi": "← Drug list", "Favori": "Favorite", "Hesaplama kapalı.": "Calculation is disabled.",
    "KAYNAK DOĞRULANAMADI – klinik kaydı.": "SOURCE NOT VERIFIED – clinic record.",
    "Doz eski sürümden aynen alınmıştır.": "The dose was copied unchanged from the previous version.",
    "Bu kayıtta": "This entry has no", "dozu yok; hesaplama yapılmaz.": "dose; no calculation is made.",
    "kullanım şekli": "administration", "Doz (kilo bandına göre)": "Dose (by weight band)",
    "Doz · kaynak:": "Dose · source:", "Doz": "Dose", "kg üstü": "kg and over", "kilo bandı": "weight band", "bandı": "band",
    "Elinizdeki ürün (kutudaki yazıyla eşleştirin)": "Your product (match the text on the box)",
    "Farklı konsantrasyon gir": "Enter a different concentration", "Değer": "Value", "Birim": "Unit",
    "(sıvı)": "(liquid)", "mcg/mL (sıvı)": "mcg/mL (liquid)",
    "Yüzde ile yazılıysa: %1 = 10 mg/mL, %5 = 50 mg/mL.": "If written as a percentage: 1% = 10 mg/mL, 5% = 50 mg/mL.",
    "Toz flakon sulandırdım": "I reconstituted a powder vial", "Flakondaki miktar (mg)": "Amount in vial (mg)",
    "Sulandırma sonrası toplam hacim (mL)": "Total volume after reconstitution (mL)",
    "ör. 1000": "e.g. 1000", "ör. 3,5": "e.g. 3.5", "Flakon:": "Vial:",
    "Eski sürümden fark:": "Difference from the previous version:", "Bu kayıt için kaynak yok.": "No source for this entry.",
    "Kaynaklar": "Sources",
    "Kaynaklar dozlar içindir; hazır konsantrasyon seçenekleri yaygın formlardır, kutudan doğrulayın.": "Sources apply to the doses; the ready-made concentration options are common forms – verify against the box.",
    "İlaç seçin": "Select a drug",
    "Kiloyu girin, listeden ilacı seçin; mL ve tablet miktarı burada görünür.": "Enter the weight and pick a drug from the list; the mL and tablet amounts appear here.",
    "Bu dozun kaynağı doğrulanamadı.": "The source of this dose could not be verified.",
    "Doğrulanmadığını biliyorum, yine de hesapla": "I know it is unverified – calculate anyway",
    /* sonuç */
    "Kaynak:": "Source:", "Kaynağı doğrulanmamış doz.": "Dose without a verified source.",
    "Hacim çok küçük, güvenle ölçülemeyebilir. Seyreltmeyi düşünün.": "The volume is very small and may not be measurable reliably. Consider diluting.",
    "Seyreltme hesapla": "Calculate dilution",
    "Hacim alışılmadık derecede büyük. Seçtiğiniz konsantrasyonu kontrol edin.": "The volume is unusually large. Check the concentration you selected.",
    "kaynak:": "source:", "İkiye bölünürse": "If divided", "kayıt": "records",
    "İkiye bölünürse her seferinde": "If split in two, each time", "İkiye bölünürse:": "If split in two:",
    "12 saatte bir": "every 12 hours", "tablet/kapsül": "tablet/capsule", "hesaplanan": "calculated", "fark": "difference",
    "Bu güçle doğru bölünemez. Daha uygun güçte ürün veya sıvı form seçin.": "This strength cannot be divided accurately. Choose a more suitable strength or a liquid form.",
    "mL / tablet için yukarıdan ürününüzü seçin veya konsantrasyonu girin ↑": "Select your product above or enter the concentration to get mL / tablets ↑",
    "CRI için sıvı konsantrasyonu seçin.": "Select a liquid concentration for CRI.",
    "seyreltilmemiş ilaç": "undiluted drug", "Serumda CRI hazırla": "Prepare CRI in fluids", "Hayvan başına": "Per animal",
    "Kedi başına": "Per cat", "Köpek başına": "Per dog", "Kedi başına ·": "Per cat ·",
    "Listeye ekle": "Add to list", "Kopyala": "Copy", "Kopyalandı": "Copied", "Kopyalanamadı": "Could not copy",
    "Listeye eklendi": "Added to list", "Bu birim için CRI aracına elle giriş yapın": "Enter this unit manually in the CRI tool",
    "uyarıyı okuyun ↓": "read the warning ↓", "ayrıntı ↓": "details ↓",
    "bir kedi için alışılmadık; kiloyu kontrol edin.": "is unusual for a cat; check the weight.",
    "bir köpek için alışılmadık; kiloyu kontrol edin.": "is unusual for a dog; check the weight.",
    "bir kedi için alışılmadık; kontrol edin.": "is unusual for a cat; check it.",
    "bir köpek için alışılmadık; kontrol edin.": "is unusual for a dog; check it.",
    "Ağırlığı sayı olarak girin (ör. 4,5).": "Enter the weight as a number (e.g. 4.5).",
    "Hasta ağırlığını girin.": "Enter the patient's weight.", "Ağırlık sıfırdan büyük olmalı.": "Weight must be greater than zero.",
    "Geçerli bir doz girin.": "Enter a valid dose.",
    "Bu doz güvenlik sınırının üzerinde: hesaplanmadı.": "This dose is above the safety limit: not calculated.",
    "Kaynak aralığının ÜSTÜNDE.": "ABOVE the source range.", "Kaynak aralığının altında.": "Below the source range.",
    "Hedef konsantrasyon stoktan yüksek olamaz.": "The target concentration cannot be higher than the stock.",
    "Gereken ilaç hacmi torba hacmini aşıyor.": "The required drug volume exceeds the bag volume.",
    "saatte (CRI)": "per hour (CRI)", "dakikada (CRI)": "per minute (CRI)", "protokole göre": "per protocol",
    "tek doz": "single dose", "gerektiğinde": "as needed", "günde toplam": "total per day", "ayda bir": "once a month",
    "ARALIK DIŞI DOZ": "OUT-OF-RANGE DOSE", "KAYNAK DOĞRULANMADI": "SOURCE NOT VERIFIED",
    "ÇOK KÜÇÜK HACİM": "VERY SMALL VOLUME", "TABLET BÖLÜNEMEZ": "TABLET CANNOT BE SPLIT",
    "/saat": "/h", "/dk": "/min", "mg/kg/saat": "mg/kg/h", "mcg/kg/saat": "mcg/kg/h", "mcg/kg/dk": "mcg/kg/min",
    "mg/kg/gün": "mg/kg/day", "mg/saat": "mg/h", "mL/saat": "mL/h", "mL ilaç": "mL drug",
    "mL toplam son hacim": "mL total final volume",
    /* acil */
    "Acil doz tablosu": "Emergency dose table", "Ampuldeki konsantrasyonu satırdan kontrol edin.": "Check the ampoule concentration in each row.",
    "Diğer…": "Other…", "konsantrasyonu": "concentration", "CPR ritmi": "CPR rhythm",
    "110 bası/dk · 2 dakikalık döngüler · her döngüde basıyı yapan değişir · adrenalin her iki döngüde bir (3–5 dk).": "110 compressions/min · 2-minute cycles · switch the compressor every cycle · epinephrine every other cycle (3–5 min).",
    "Hazır": "Ready", "Başlat": "Start", "Durdur": "Stop", "Yeniden başlat": "Restart", "Durduruldu": "Stopped",
    "Döngü": "Cycle", "basıyı yapanı değiştirin": "switch compressor", "adrenalin zamanı": "epinephrine due",
    "Defibrilasyon": "Defibrillation", "Dış · monofazik": "External · monophasic", "Dış · bifazik": "External · biphasic",
    "İç · monofazik": "Internal · monophasic", "İç · bifazik": "Internal · biphasic",
    /* liste sekmesi */
    "Hasta ilaç listesi": "Patient drug list", "Hasta / sahip adı (isteğe bağlı)": "Patient / owner name (optional)",
    "Liste boş. Bir ilacın sonucunda “Listeye ekle”ye dokunun.": "The list is empty. Tap “Add to list” on a drug result.",
    "Listede şu anki hastadan farklı kilo veya türle hesaplanmış satır var. Her satırı kontrol edin.": "The list has lines calculated for a different weight or species than the current patient. Check every line.",
    "Satırı sil": "Delete line", "WhatsApp ile paylaş": "Share via WhatsApp", "Yazdır": "Print", "Temizle": "Clear",
    "Liste ve hasta adı silinsin mi?": "Delete the list and patient name?", "Hasta:": "Patient:",
    "Hekim kontrolü gerektirir.": "Requires veterinarian review.",
    /* araçlar */
    "CRI (sürekli infüzyon)": "CRI (constant rate infusion)",
    "Bir ilacı serum içinde saatlerce sabit hızda vermek için. Doz ve konsantrasyonu girin; torba ve sıvı hızını da girerseniz torbaya kaç mL ilaç ekleyeceğinizi gösterir.": "For giving a drug at a constant rate over hours. Enter the dose and concentration; add the bag and fluid rate to see how many mL of drug to put in the bag.",
    "Ağırlık (kg)": "Weight (kg)", "Doz birimi": "Dose unit", "İlaç konsantrasyonu (mg/mL)": "Drug concentration (mg/mL)",
    "Torba hacmi (mL)": "Bag volume (mL)", "isteğe bağlı": "optional", "Sıvı hızı (mL/saat)": "Fluid rate (mL/h)",
    "Seyreltme": "Dilution",
    "Çok küçük hacimleri (ör. 0,03 mL) doğru çekebilmek için ilacı seyreltin. Eldeki ve hedef konsantrasyonu girin; ne kadar ilaç ve ne kadar sıvı karıştıracağınızı söyler.": "Dilute a drug so very small volumes (e.g. 0.03 mL) can be drawn accurately. Enter the stock and target concentration; it tells you how much drug and how much diluent to mix.",
    "Eldeki (mg/mL)": "On hand (mg/mL)", "Hedef (mg/mL)": "Target (mg/mL)", "Hazırlanacak toplam (mL)": "Total to prepare (mL)",
    "Flakon sulandırma": "Vial reconstitution",
    "Toz flakona sıvı ekledikten sonra ilacın kaç mg/mL olduğunu bulur; sonucu ilaç sayfasında “Toz flakon sulandırdım” bölümüne yazabilirsiniz.": "Finds the mg/mL of a powder vial after adding liquid; you can enter the result under “I reconstituted a powder vial” on the drug page.",
    "Flakondaki miktar (mg)": "Amount in vial (mg)", "Toplam son hacim (mL)": "Total final volume (mL)",
    "veya istenen mg/mL": "or desired mg/mL", "uygun seyreltici": "suitable diluent",
    "Toz hacmi eklendiği için eklenecek sıvı bundan az olabilir; prospektüse bakın.": "The powder adds volume, so the liquid to add may be less than this; check the package insert.",
    /* ayarlar */
    "Görünüm": "Appearance", "Tema": "Theme", "Otomatik": "Automatic", "Aydınlık": "Light", "Karanlık": "Dark",
    "Dil": "Language", "Yazı boyutu": "Text size", "Büyük": "Large", "Çok büyük": "Extra large",
    "Dil değişince ilaç notları, uyarıları ve endikasyon başlıkları Türkçe kalır; arayüz çevrilir.": "When the language changes, drug notes, warnings and indication labels stay in Turkish; the interface is translated.",
    "Hesaplama": "Calculation", "Açılışta seçili tür": "Default species", "Şırınga önizlemesini göster": "Show syringe preview",
    "Açık": "On", "Kapalı": "Off",
    "Veriler": "Data", "Favorileri, son kullanılanları ve kayıtlı konsantrasyonları temizle": "Clear favorites, recent drugs and saved concentrations",
    "Silindi": "Cleared", "Bu bilgiler yalnızca bu cihazda saklanır.": "This information is stored on this device only.",
    "Hakkında": "About", "Sürüm": "Version",
    "Favorileriniz, son kullanılanlar ve kayıtlı konsantrasyonlar silinsin mi?": "Delete your favorites, recent drugs and saved concentrations?"
  };
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const L = "\\p{L}\\p{N}";
  const PHR = Object.keys(D).filter((k) => D[k] !== k).sort((a, b) => b.length - a.length).map((k) => {
    const a = new RegExp("^[" + L + "]", "u").test(k), z = new RegExp("[" + L + "]$", "u").test(k);
    return [new RegExp((a ? "(^|[^" + L + "])" : "()") + esc(k) + (z ? "(?![" + L + "])" : ""), "gu"), D[k]];
  });
  /* sayı içeren cümleler */
  const RULES = [
    [/Temsili (\d+) mL enjektör/g, "Illustrative $1 mL syringe"],
    [/(\d+(?:[.,]\d+)?) mL enjektörde ([\d.,]+) mL/g, "$2 mL in a $1 mL syringe"],
    [/^Ağırlık (\d+) kg üzerinde: girişi kontrol edin\.$/, "Weight above $1 kg: check the entry."],
    [/^Girilen doz üst sınırın (\d+) katından fazla: hesaplanmadı\. Birimi kontrol edin\.$/, "The entered dose is more than $1× the upper limit: not calculated. Check the unit."],
    [/^Üst sınır uygulandı: en fazla (.+)\.$/, "Upper limit applied: at most $1."],
    [/^(Kedi|Köpek) dozunu göster$/, (m, s) => "Show " + (s === "Kedi" ? "cat" : "dog") + " dose"],
    [/^Konsantrasyon (.+) olarak kullanılıyor\.$/, "Using a concentration of $1."],
    [/^Kaynaklar \((\d+)\)$/, "Sources ($1)"],
    [/(\d+(?:–\d+)?) dakikada bir/, "every $1 minutes"],
    [/^Torbadan (.+) mL sıvı çekip yerine (.+) mL ilaç \((.+) mg\) ekleyin\.$/, "Withdraw $1 mL of fluid from the bag and replace it with $2 mL of drug ($3 mg)."],
    [/^(.+) mL\/h? ?hızda torba (.+) saat sürer\.$/, "At $1 mL/h the bag lasts $2 hours."],
    [/^(.+) mL\/saat hızda torba (.+) saat sürer\.$/, "At $1 mL/h the bag lasts $2 hours."],
    [/^Seyreltmeden şırınga pompası ile: (.+) mL\/saat$/, "Undiluted with a syringe pump: $1 mL/h"],
    [/^\+ (.+) mL uygun seyreltici$/, "+ $1 mL suitable diluent"]
  ];
  const cache = new Map();
  function t(s) {
    if (!EN || !s) return s;
    const hit = cache.get(s); if (hit !== undefined) return hit;
    let out = s;
    const X = window.I18N_X || {}, k = s.trim();
    if (X[k] !== undefined) { out = s.replace(k, X[k]); cache.set(s, out); return out; }
    if (k.indexOf(" · ") > 0) {
      const parts = k.split(" · "), res = [];
      for (let i = 0; i < parts.length;) {
        let done = false;
        for (let j = parts.length; j > i; j--) {
          const c = parts.slice(i, j).join(" · ");
          if (X[c] !== undefined) { res.push(X[c]); i = j; done = true; break; }
        }
        if (!done) { res.push(t(parts[i])); i++; }
      }
      out = s.replace(k, res.join(" · ")); cache.set(s, out); return out;
    }
    for (const [rx, to] of RULES) out = out.replace(rx, to);
    for (const [rx, to] of PHR) out = out.replace(rx, (m, p) => p + to);
    out = out.replace(/(\d),(\d)/g, "$1.$2");
    if (cache.size > 5000) cache.clear();
    cache.set(s, out);
    return out;
  }

  /* ───── DOM çevirisi ───── */
  const ATTR = ["placeholder", "aria-label", "title"];
  function walk(node) {
    if (node.nodeType === 3) { fixText(node); return; }
    if (node.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(node.tagName)) return;
    fixAttrs(node);
    const w = document.createTreeWalker(node, 5 /* text + element */);
    let n = w.nextNode();
    while (n) { if (n.nodeType === 3) fixText(n); else if (!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) fixAttrs(n); n = w.nextNode(); }
  }
  function fixText(n) {
    const v = n.nodeValue;
    if (!v || !/[\p{L}↑↓]/u.test(v)) return;
    const p = n.parentElement;
    if (p && (p.closest("[data-notr]") || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))) return;
    const nv = t(v);
    if (nv !== v) n.nodeValue = nv;
  }
  function fixAttrs(el) {
    for (const a of ATTR) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) { const nv = t(v); if (nv !== v) el.setAttribute(a, nv); }
    }
  }
  function start() {
    if (!EN) return;
    document.documentElement.lang = "en";
    document.title = t(document.title);
    walk(document.body);
    const OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR };
    let pending = false;
    const obs = new MutationObserver((ms) => {
      const nodes = new Set();
      for (const m of ms) {
        if (m.type === "characterData") nodes.add(m.target);
        else if (m.type === "attributes") nodes.add(m.target);
        else m.addedNodes.forEach((x) => nodes.add(x));
      }
      obs.disconnect();               // kendi yazdıklarımız yeniden tetiklemesin
      try {
        nodes.forEach((x) => { if (x.isConnected) walk(x); });
      } finally { obs.observe(document.body, OPTS); }
    });
    obs.observe(document.body, OPTS);
  }

  applyTheme();
  root.I18N = { lang: S.lang, locale, t, settings: S, save, applyTheme, start };
})(window);
