# VetDoz Pro

**Veteriner hekimler için doz ve mL hesaplama asistanı.**

VetDoz Pro; kedi ve köpeklerde ilaç dozunu hasta ağırlığına göre hesaplayan, sonucu hem miligram hem de mL olarak veren, internet bağlantısı olmadan çalışabilen bir Progressive Web App'tir (PWA). Kurulum gerektirmez; tarayıcıdan açılır ve ana ekrana eklenerek uygulama gibi kullanılır.

[Canlı uygulama](https://vetdozpro.vercel.app) · Veri tarihi: 03.12.2026 · Sürüm 3.4

![Durum](https://img.shields.io/badge/durum-aktif-success) ![Sürüm](https://img.shields.io/badge/sürüm-3.4-0f766e) ![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android%20%7C%20Web-lightgrey) ![Bağımlılık](https://img.shields.io/badge/ba%C4%9F%C4%B1ml%C4%B1l%C4%B1k-yok-blue)

> **Yalnız veteriner hekim kullanımı içindir.** Hesaplanan her doz ve ürün konsantrasyonu, kullanmadan önce ürünün kutusu veya prospektüsünden doğrulanmalıdır. Son karar hekime aittir.

---

## İçindekiler

- [Özellikler](#özellikler)
- [Doz verisi ve kaynaklar](#doz-verisi-ve-kaynaklar)
- [Hesaplama güvenlikleri](#hesaplama-güvenlikleri)
- [Ayarlar](#ayarlar)
- [Kurulum ve kullanım](#kurulum-ve-kullanım)
- [Proje yapısı](#proje-yapısı)
- [Veri güncelleme](#veri-güncelleme)
- [Test](#test)
- [Yayınlama](#yayınlama)
- [Sorumluluk reddi](#sorumluluk-reddi)

---

## Özellikler

**Hesaplama**
- Kedi ve köpek için ağırlığa göre doz hesabı; sonuç mg ve **mL** olarak gösterilir.
- Ürün konsantrasyonu seçimi (mg/mL, tablet mg, şurup ve süspansiyon) ve elle konsantrasyon girişi.
- Tablet ve kapsüller için çeyrek tablet yuvarlama; bölünemeyen dozlar için uyarı.
- Toz flakonlar için sulandırma hesabı: flakondaki miktar ve sulandırma sonrası hacim girilerek son konsantrasyon bulunur.
- Kilo bandına göre sabit doz, üst sınır (maksimum doz) ve CRI (sabit hızlı infüzyon) desteği.
- **Şırınga önizlemesi:** Çekilecek hacmi gerçek ölçekli bir şırınga üzerinde gösterir.

**Klinik araçlar**
- **Acil:** CPR ve acil ilaç dozları, defibrilasyon enerjileri, CPR ritim rehberi.
- **CRI hesaplayıcı:** Doz, kilo ve konsantrasyondan pompa hızı (mL/saat) ve torba hazırlığı.
- **Seyreltme:** Çok küçük hacimlerin doğru çekilebilmesi için stok çözeltiden hedef konsantrasyon hazırlama.
- **Flakon sulandırma:** Toz ilaç için son konsantrasyon (mg/mL).
- **Liste:** Seçilen ilaçları toplu görme, kopyalama ve yazdırma.
- **Tüm doz tablosu:** Kaynaklarıyla birlikte yazdırılabilir doz listesi (`kontrol.html`).

**Kullanım**
- İlaç adı, etken madde veya ticari ada göre arama; kategori filtreleri ve favoriler.
- Hasta ağırlığı için 0,1 kg adımlı artı/eksi düğmeleri ve hızlı kilo seçimleri.
- Aydınlık ve karanlık tema, Türkçe ve İngilizce arayüz, yazı boyutu ayarı.
- **Çevrimdışı çalışma:** Service Worker sayesinde ilk yüklemeden sonra internet olmadan açılır.
- Ana ekrana eklenebilir; iOS ve Android'de tam ekran uygulama olarak çalışır.

## Doz verisi ve kaynaklar

Veritabanında **145 ilaç** ve yaklaşık **390 doz satırı** bulunur. Her doz satırı bir kaynağa bağlıdır ve ilaç sayfasında kaynak bağlantısıyla birlikte gösterilir.

Birincil referans **Plumb's Veterinary Drug Handbook, 10. baskı**dır. Plumb's'ta bulunmayan dozlar için sırasıyla aşağıdaki kaynaklar kullanılır:

| Kaynak | Kullanım alanı |
| --- | --- |
| Merck / MSD Veterinary Manual | Genel farmakoloji ve doz tabloları |
| AAHA kılavuzları | Anestezi, premedikasyon, dermatoloji |
| RECOVER 2024 | CPR ve acil ilaç dozları |
| Üretici ürün bilgileri (KÜB / SPC) | Ürün konsantrasyonu ve ruhsatlı dozlar |
| Yayımlanmış klinik çalışmalar | FIP ve diğer güncel protokoller |

Doğrulanamayan hiçbir doz veritabanında tutulmaz. Etken maddesi veya dozu resmî bir kaynakla eşleştirilemeyen kayıtlar yayından çıkarılır.

## Hesaplama güvenlikleri

- Girilen doz kaynak aralığının altında veya üstündeyse sonuçla birlikte uyarı gösterilir.
- Doz, kaynak üst sınırının 5 katını aşarsa hesaplama yapılmaz (birim hatasına karşı).
- Güvenlik sınırı tanımlı ilaçlarda (ör. kedide enrofloksasin) sınırın üstündeki doz hesaplanmaz.
- Olağan dışı kilo girişlerinde (kedide 12 kg, köpekte 90 kg üzeri) kilo kontrolü istenir; 120 kg üzeri hesaplanmaz.
- Çok küçük hacimlerde (0,05 mL altı) seyreltme önerilir.
- Kritik türe özgü uyarılar (ör. kedide oral diazepam, potasyum bromür) ilgili ilacın sayfasında gösterilir.

## Ayarlar

Sağ üstteki dişli simgesinden erişilir; tüm ayarlar yalnızca kullanıcının kendi cihazında saklanır.

| Ayar | Seçenekler |
| --- | --- |
| Tema | Aydınlık, Karanlık, Otomatik |
| Dil | Türkçe, English |
| Yazı boyutu | Normal, Büyük, Çok büyük |
| Açılışta seçili tür | Kedi, Köpek |
| Şırınga önizlemesi | Açık, Kapalı |
| Verileri temizle | Favoriler, son kullanılanlar, kayıtlı konsantrasyonlar |

## Kurulum ve kullanım

### Kullanıcılar için

1. Uygulamayı tarayıcıda açın: <https://vetdozpro.vercel.app>
2. **iPhone / iPad (Safari):** Paylaş düğmesi → *Ana Ekrana Ekle*.
3. **Android (Chrome):** Menü → *Ana ekrana ekle* veya *Uygulamayı yükle*.

İlk açılıştan sonra uygulama çevrimdışı da çalışır. Yeni sürüm yayınlandığında bir sonraki açılışta otomatik güncellenir.

### Geliştiriciler için

Proje derleme adımı veya harici bağımlılık içermez; saf HTML, CSS ve JavaScript'tir.

```bash
git clone https://github.com/<kullanici-adi>/<depo-adi>.git
cd <depo-adi>
python3 -m http.server 8000
```

Ardından <http://localhost:8000> adresini açın. Service Worker'ın çalışması için `localhost` veya HTTPS gerekir; dosyayı doğrudan çift tıklayarak açmak (`file://`) çevrimdışı özelliği çalıştırmaz.

## Proje yapısı

```text
index.html         Uygulama kabuğu ve bölümler
style.css          Aydınlık ve karanlık tema, duyarlı düzen, yazdırma stilleri
drugs.js           İlaç veritabanı (doz, form, kaynak, uyarı)
calc.js            Saf hesaplama fonksiyonları (arayüzden bağımsız, test edilebilir)
app.js             Arayüz, ayarlar ve etkileşim
i18n.js            Arayüz çevirisi ve tema/ayar yönetimi
i18n-drugs.js      İlaç içeriği İngilizce çevirileri
sw.js              Service Worker (önbellek ve çevrimdışı çalışma)
manifest.webmanifest   PWA tanımı
kontrol.html       Kaynaklarıyla yazdırılabilir doz tablosu
icon-192.png, icon-512.png, apple-touch-icon.png
```

Tasarım ilkeleri: sıfır harici bağımlılık (CDN, framework veya yazı tipi yüklenmez), hesaplamanın arayüzden ayrılması, tek bir veri dosyası.

## Veri güncelleme

Doz verisi yalnızca `drugs.js` dosyasında tutulur. Bir doz satırı şu biçimdedir:

```js
R("Etiket", alt, üst, varsayılan, "birim", "sıklık", "yol")
// örnek
R("Anti-inflamatuar (Plumb's)", 0.1, 0.1, 0.1, "mg/kg", "tek / günlük", "IM")
```

Her ilaç kaydı etken madde, kategori, ticari ad takma adları, türe göre doz satırları, ürün formları (mL ve tablet), kaynak anahtarları ve isteğe bağlı not/uyarı alanlarını içerir.

**Her değişiklikten sonra:**
1. `sw.js` içindeki `SURUM` değerini artırın; aksi halde kullanıcılar eski önbelleği görmeye devam eder.
2. `drugs.js` içindeki `DATA_DATE` değerini güncelleyin.
3. Yeni metinler için `i18n-drugs.js` dosyasına İngilizce karşılığı ekleyin.

## Test

Hesaplama katmanı ve tüm veritabanı otomatik olarak sınanır: her ilaç, tür, doz satırı ve ürün formu kombinasyonu için sonuçlar ve sınır durumları (birim dönüşümü, tablet yuvarlama, üst sınır, flakon hesabı, CRI) doğrulanır. Tarayıcı testleri mobil ve masaüstü görünümünü, çevrimdışı çalışmayı, yazdırmayı ve İngilizce arayüzde çevrilmemiş metin kalmadığını denetler.

## Yayınlama

Depo GitHub'a bağlı olarak Vercel üzerinden yayınlanır. `main` dalına yapılan her commit otomatik olarak yeni sürümü yayına alır. Herhangi bir statik sunucuya (Netlify, GitHub Pages, kendi sunucunuz) kopyalanarak da çalıştırılabilir.

## Sorumluluk reddi

VetDoz Pro, karar destek amacıyla hazırlanmış bir hesaplama aracıdır; klinik muhakemenin, ürün prospektüsünün veya güncel kaynakların yerini almaz. Doz bilgileri yayımlanmış kaynaklardan derlenmiştir ve zamanla değişebilir. Hesaplanan değerlerin doğruluğunu doğrulamak ve hastaya uygulanacak dozu belirlemek kullanıcı hekimin sorumluluğundadır. Hatalı veya eksik bir doz fark ederseniz lütfen bildirin.

---

Geliştirici: [TMR Medya](https://www.instagram.com/tmr.medya/)
