/* VetDoz Pro 3.0 – ilaç veritabanı. Doz güncellemek için yalnızca bu dosyayı düzenleyin.
   R(ad, alt, üst, varsayılan, birim, sıklık, yol, ek)
   birim: mg/kg · mcg/kg · g/kg · U/kg · mEq/kg · mL/kg  |  hayvan başı: mg · mcg
   Her düzenlemeden sonra sw.js içindeki sürüm numarasını artırın. */
const DATA_DATE = "03.12.2026";
const MV = "https://www.msdvetmanual.com/multimedia/table/", MK = "https://www.merckvetmanual.com/multimedia/table/";
const SRC = {
  plumb:["Plumb's Veterinary Drug Handbook, 10. baskı (hekimin sağladığı PDF)",""],
  pen:["MSD Vet Manual – Penisilinler",MV+"dosages-of-penicillins"],
  staph:["MSD Vet Manual – Antistafilokokal ilaçlar",MV+"dosages-of-antistaphylococcal-antimicrobials"],
  quin:["MSD Vet Manual – Kinolonlar",MV+"dosages-of-quinolones"],
  ceph:["Merck Vet Manual – Sefalosporinler",MK+"dosages-of-cephalosporins"],
  sulfa:["MSD Vet Manual – Güçlendirilmiş sülfonamidler",MV+"dosages-of-potentiated-sulfonamides"],
  tet:["MSD Vet Manual – Tetrasiklinler",MV+"dosages-of-tetracyclines"],
  amino:["MSD Vet Manual – Aminoglikozidler",MV+"dosages-of-aminoglycosides"],
  macro:["MSD Vet Manual – Makrolidler",MV+"dosages-of-macrolides"],
  chlor:["MSD Vet Manual – Kloramfenikol",MV+"dosages-of-chloramphenicol-and-florfenicol"],
  nitro:["Merck Vet Manual – Nitroimidazoller","https://www.merckvetmanual.com/pharmacology/antibacterial-agents/nitroimidazoles-use-in-animals"],
  syn:["Synulox RTU ürün bilgisi (VMD, İngiltere)","https://www.vmd.defra.gov.uk/productInformationdatabase/files/SPC_Documents/SPC_2887634.PDF"],
  fung:["Merck Vet Manual – Antifungaller",MK+"dosages-of-antifungal-medications"],
  aahaF:["AAHA 2023 – Köpekte oral antifungaller","https://www.aaha.org/resources/2023-aaha-management-of-allergic-skin-diseases-in-dogs-and-cats-guidelines/table-5-oral-antifungal-medication-doses-for-dogs/"],
  emet:["MSD Vet Manual – Antiemetikler",MV+"antiemetic-drugs"],
  gicons:["Antiemetik derlemesi (PMC7167204)","https://pmc.ncbi.nlm.nih.gov/articles/PMC7167204/table/t10"],
  ulcer:["MSD Vet Manual – Antiülser ilaçlar",MV+"antiulcerative-drugs"],
  appet:["MSD Vet Manual – İştah uyarıcılar",MV+"drugs-used-to-stimulate-appetite"],
  nsaid:["Merck Vet Manual – NSAID'ler",MK+"nsaids-used-for-pain-management-in-dogs-and-cats"],
  adog:["Merck Vet Manual – Köpekte analjezikler",MK+"selected-analgesics-for-use-in-dogs"],
  acat:["Merck Vet Manual – Kedide analjezikler",MK+"selected-analgesics-for-use-in-cats"],
  metk:["Metacam 0,5 mg/ml kedi süspansiyonu (VMD)","https://www.vmd.defra.gov.uk/ProductInformationDatabase/files/QRD_Documents/QRD-Auth_2177231.PDF"],
  prem:["AAHA 2020 – Premedikasyon ve sedasyon","https://www.AAHA.org/globalassets/02-guidelines/2020-anesthesia/aahaanesthesiaguidelines_premedicationandsedation.pdf"],
  indu:["AAHA 2020 – IV indüksiyon","https://www.AAHA.org/globalassets/02-guidelines/2020-anesthesia/aahaanesthesiaguidelines_induction_iv.pdf"],
  mspca:["MSPCA-Angell – bradikardi atropin dozu","https://www.mspca.org/?p=1209563"],
  cpr:["RECOVER 2024 CPR doz tablosu","https://recoverinitiative.org/wp-content/uploads/2026/01/RECOVER_2024_Drug_Dosing_Charts_KGS.pdf"],
  cprm:["MSD Vet Manual – CPR ilaçları",MV+"drugs-and-defibrillation-used-in-cardiopulmonary-resuscitation"],
  aub:["Auburn Üniv. – Nöbet ilaçları","https://www.vetmed.auburn.edu/wp-content/uploads/2018/09/Seizure-Management-Table.pdf"],
  aed:["Merck Vet Manual – Antiepileptikler","https://merckvetmanual.com/multimedia/table/antiepileptic-drugs"],
  card:["Merck Vet Manual – Kalp ilaçları",MK+"cardiac-medications-of-dogs-and-cats"],
  card2:["MSD Vet Manual – Kardiyovasküler dozlar",MV+"commonly-used-cardiovascular-drugs-and-dosages"],
  anth:["Köpek-kedi antelmintikleri (PMC7149883)","https://pmc.ncbi.nlm.nih.gov/articles/PMC7149883/table/cetable6"],
  helmd:["Merck Vet Manual – Köpek helmint ilaçları",MK+"drugs-for-intestinal-helminths-of-dogs-approved-in-the-us-and-uk"],
  helmc:["Merck Vet Manual – Kedi helmint ilaçları",MK+"drugs-for-intestinal-helminths-of-cats-approved-in-the-us-and-uk"],
  parvo:["Parvoviral enteritte antiparaziterler (PMC7467068)","https://pmc.ncbi.nlm.nih.gov/articles/PMC7467068/table/tbl2"],
  kontil:["Kontil KÜB (TİTCK) – yalnız konsantrasyon","https://titck.gov.tr/storage/Archive/2020/kubKtAttachments/TİTCK KONTİL İDARİ UYGUN KÜB.pdf_bb31f136-afe5-48dd-997c-f3ed76b9734a.pdf"],
  hist:["Merck Vet Manual – Antihistaminikler",MK+"antihistamine-dosages-for-integumentary-disease-in-animals"],
  hist2:["MSD Vet Manual – 2. kuşak antihistaminikler",MV+"second-generation-antihistamines"],
  airway:["MSD Vet Manual – Havayolu hastalığı tedavisi","https://www.msdvetmanual.com/pharmacology/systemic-pharmacotherapeutics-of-the-respiratory-system/systemic-treatment-of-inflammatory-airway-disease-in-animals"],
  xanth:["MSD Vet Manual – Metilksantinler",MV+"methylxanthine-bronchodilators"],
  stim:["MSD Vet Manual – Solunum uyarıcıları","https://www.msdvetmanual.com/pharmacology/systemic-pharmacotherapeutics-of-the-respiratory-system/respiratory-stimulants-in-animals"],
  cort:["Merck Vet Manual – Kortikosteroidler","https://www.merckvetmanual.com/pharmacology/anti-inflammatory-agents/corticosteroids-in-animals"],
  tox:["MSD Vet Manual – Zehirlenme tedavisi","https://www.msdvetmanual.com/toxicology/toxicology-introduction/principles-of-therapy-of-toxicosis"],
  fip:["FelineVMA 2025 FIP rehberi","https://catvets.com/wp-content/uploads/2025/09/FelineVMA_FIP_Guide_2025.pdf"],
  b12:["Texas A&M GI Lab – Kobalamin","https://vetmed.tamu.edu/gilab/research/cobalamininformation"],
  fol:["Texas A&M GI Lab – Folat","https://vetmed.tamu.edu/gilab/research/folate-information"]
};

const R=(l,lo,hi,def,u,f,r,x)=>Object.assign({l,lo,hi,def,u,f,r},x||{});
const M=(c,l)=>({t:"ml",c,l:l||(String(c).replace(".",",")+" mg/mL")});
const T=(c,l)=>({t:"tab",c,l:l||(String(c).replace(".",",")+" mg tablet")});
const DRUGS=[];
/* D(ad, etken, kategori, aramaAdları, {k:[],d:[]} veya {b:[]}, formlar, kaynaklar, ek) */
function D(n,a,cat,alias,reg,forms,src,x){
  const o={n,a,cat,alias:alias||"",k:reg.k||reg.b||[],d:reg.d||reg.b||[],forms:forms||[],src:src||[]};
  DRUGS.push(Object.assign(o,x||{}));
}

/* ───── ANTİBİYOTİK ───── */
D("Amoksisilin-Klavulanat (enjeksiyon)","Amoksisilin 140 + klavulanik asit 35 mg/mL","Antibiyotik","Synulox RTU Clamox enjeksiyon Amoklavin",
 {b:[R("Ürün etiketi · 3–5 gün",8.75,8.75,8.75,"mg/kg","q24h","SC / IM")]},[M(175,"175 mg/mL (140+35)")],["syn"],
 {note:["Doz toplam etken madde (amoksisilin + klavulanat) üzerindendir: 1 mL / 20 kg. Kullanmadan önce çalkalayın, kuru enjektör kullanın."]});
D("Amoksisilin-Klavulanat (oral)","Amoksisilin + klavulanik asit","Antibiyotik","Augmentin Amoklavin Synulox tablet Clamox",
 {k:[R("Oral",10,20,12.5,"mg/kg","q8h","PO"),R("Kedi sabit doz",62.5,62.5,62.5,"mg","q12h","PO")],
  d:[R("Oral",12.5,25,12.5,"mg/kg","q8–12h","PO"),R("Stafilokok enfeksiyonu · 5–7 gün",13.75,13.75,13.75,"mg/kg","q12h","PO")]},
 [T(62.5),T(250),T(500),M(31.25,"125/31,25 şurup → 31,25 mg/mL"),M(91.4,"400/57 şurup → 91,4 mg/mL")],["pen","staph"],
 {note:["mg değeri amoksisilin + klavulanat TOPLAMIdır; şurup ve tablet seçerken toplam miktarı kullanın."]});
D("Ampisilin","Ampisilin sodyum","Antibiyotik","Ampsilin Ampisina",
 {k:[R("Parenteral",6.6,20,20,"mg/kg","q8–12h","IV / IM / SC")],d:[R("Parenteral",6.6,22,20,"mg/kg","q8–12h","IV / IM / SC")]},[],["pen"],
 {vial:true});
D("Ampisilin-Sulbaktam","Ampisilin + sulbaktam","Antibiyotik","Alfasid Sulcid Duocid",
 {b:[R("IV",10,30,20,"mg/kg","q6–8h","IV")]},[],["pen"],{vial:true});
D("Amoksisilin","Amoksisilin","Antibiyotik","Largopen",{b:[R("Genel",11,30,20,"mg/kg","q8–24h","PO / SC / IV")]},[M(50,"250 mg/5 mL → 50 mg/mL"),T(500),M(150,"150 mg/mL enjeksiyon")],["pen"]);
D("Meropenem","Meropenem","Antibiyotik","Meronem Mopem",{k:[R("Çoklu dirençli sistemik/yumuşak doku (Plumb's)",10,10,10,"mg/kg","q12h","SC / IM / IV")],d:[R("SC (Plumb's)",8.5,8.5,8.5,"mg/kg","q12h","SC"),R("Damar içi (Plumb's)",24,25,24,"mg/kg","q8–12h","IV")]},[],["pen","plumb"],{vial:true});
D("İmipenem-Silastatin","İmipenem","Antibiyotik","Tienam",{b:[R("IV",5,5,5,"mg/kg","q6–8h","IV")]},[],["pen"],{vial:true});
D("Sefazolin","Cefazolin","Antibiyotik","Sef Sefazol Cefamezin",
 {b:[R("Genel",15,35,25,"mg/kg","q6–8h","IM / SC / IV")]},[M(285.7,"1 g / 3,5 mL → 285,7 mg/mL")],["ceph"],{vial:true,
 note:["Sulandırma sonrası TOPLAM hacmi kullanın; eklenen sıvı ile son hacim farklı olabilir."]});
D("Sefaleksin","Cephalexin","Antibiyotik","Sef Maksipor",{k:[R("Genel",15,35,20,"mg/kg","q6–12h","PO")],d:[R("Genel",15,45,22,"mg/kg","q6–12h","PO")]},[M(50,"250 mg/5 mL → 50 mg/mL"),T(500),T(1000)],["ceph"]);
D("Sefadroksil","Cefadroxil","Antibiyotik","",{b:[R("Genel",22,22,22,"mg/kg","q12h","PO")]},[M(50,"250 mg/5 mL → 50 mg/mL"),T(500)],["ceph"]);
D("Sefovesin","Cefovecin","Antibiyotik","Convenia",{b:[R("Uzun etkili",8,8,8,"mg/kg","14 günde bir","SC")]},[M(80)],["ceph","staph"]);
D("Sefpodoksim","Cefpodoxime","Antibiyotik","Simplicef",{b:[R("Genel",5,10,5,"mg/kg","q12–24h","PO")]},[T(100),T(200)],["ceph"]);
D("Sefotaksim","Cefotaxime","Antibiyotik","",{b:[R("IV",50,50,50,"mg/kg","q12h","IV")]},[],["ceph"],{vial:true});
D("Sefoksitin","Cefoxitin","Antibiyotik","",{b:[R("IV",20,30,22,"mg/kg","q6–8h","IV")]},[],["ceph"],{vial:true});
D("Enrofloksasin","Enrofloxacin","Antibiyotik","Baytril Baytril Tablet",
 {k:[R("Kedi (üst sınır 5 mg/kg/gün)",5,5,5,"mg/kg","q24h","PO / IV / SC",{hard:true})],d:[R("Genel",5,20,5,"mg/kg","q24h","PO / IV / SC")]},
 [M(25,"%2,5 → 25 mg/mL"),M(50,"%5 → 50 mg/mL"),M(100,"%10 → 100 mg/mL"),T(15),T(50),T(150)],["quin"],
 {warn:["KEDİ: Günlük 5 mg/kg aşılmamalı — retina dejenerasyonu ve körlük riski."]});
D("Marbofloksasin","Marbofloxacin","Antibiyotik","Marbocyl",{b:[R("Genel",2.75,5.5,2.75,"mg/kg","q24h","PO")]},[M(20),M(100),T(5),T(20),T(80)],["quin"]);
D("Pradofloksasin","Pradofloxacin","Antibiyotik","Veraflox",{k:[R("Kedi",7.5,7.5,7.5,"mg/kg","q24h","PO")],d:[R("Köpek",3,5,3,"mg/kg","q24h","PO")]},[M(25),T(15),T(60)],["quin"]);
D("Orbifloksasin","Orbifloxacin","Antibiyotik","",{b:[R("Tablet",2.5,7.5,2.5,"mg/kg","q24h","PO")]},[],["quin"]);
D("Siprofloksasin","Ciprofloxacin","Antibiyotik","Cipro",{d:[R("Köpek",25,50,25,"mg/kg","q24h","PO")]},[T(250),T(500),T(750)],["quin"]);
D("Gentamisin","Gentamicin","Antibiyotik","Genta",{k:[R("Kedi",5,8,5,"mg/kg","q24h","IV / IM / SC")],d:[R("Köpek",10,14,10,"mg/kg","q24h","IV / IM / SC")]},[M(20),M(40),M(50),M(100)],["amino"]);
D("Amikasin","Amikacin","Antibiyotik","Amikozit",{k:[R("Kedi",10,15,10,"mg/kg","q24h","IM / IV / SC")],d:[R("Köpek",15,30,15,"mg/kg","q24h","IM / IV / SC")]},
 [M(50,"100 mg/2 mL → 50 mg/mL"),M(250,"500 mg/2 mL → 250 mg/mL")],["amino"]);
D("Doksisiklin","Doxycycline","Antibiyotik","Monodoks Tetradox",{b:[R("Genel",5,10,10,"mg/kg","q24h","PO"),R("Bölünmüş (klinik kayıt)",5,5,5,"mg/kg","q12h","PO")]},[T(100,"100 mg kapsül/tablet"),T(200)],["tet"],
 {warn:["Kapsül dışı toz olarak verilmez. Kedide katı form sonrası mama veya en az 6 mL sıvı verin (özofagus erozyonu)."]});
D("Minosiklin","Minocycline","Antibiyotik","",{b:[R("Genel",5,10,5,"mg/kg","q12h","PO")]},[T(100)],["tet"]);
D("Tetrasiklin","Tetracycline","Antibiyotik","",{b:[R("Oral · 14–28 gün",22,22,22,"mg/kg","q8h","PO"),R("Parenteral",4.4,11,7,"mg/kg","q8–12h","IM / IV")]},[T(250),T(500)],["tet"]);
D("Oksitetrasiklin","Oxytetracycline","Antibiyotik","Terramycin",{b:[R("IV",10,10,10,"mg/kg","q12h","IV"),R("Oral",20,20,20,"mg/kg","q8h","PO")]},[M(50),M(100)],["tet"]);
D("Azitromisin","Azithromycin","Antibiyotik","Azro Zitromax",{k:[R("Kedi",5,15,10,"mg/kg","q24h","PO")],d:[R("Köpek",5,12,10,"mg/kg","q24h","PO")]},[M(20,"100 mg/5 mL → 20 mg/mL"),M(40,"200 mg/5 mL → 40 mg/mL"),T(250),T(500)],["macro","staph"]);
D("Klaritromisin","Clarithromycin","Antibiyotik","Klacid",{k:[R("Kedi",7.5,7.5,7.5,"mg/kg","q12h","PO")],d:[R("Köpek",5,10,7.5,"mg/kg","q12h","PO")]},[M(25,"125 mg/5 mL → 25 mg/mL"),T(250),T(500)],["macro"]);
D("Eritromisin","Erythromycin","Antibiyotik","",{k:[R("Kedi",15,15,15,"mg/kg","q8h","PO")],d:[R("Stafilokok",15,30,15,"mg/kg","q8h","PO")]},[M(40,"200 mg/5 mL → 40 mg/mL")],["macro","staph"]);
D("Tilosin","Tylosin","Antibiyotik","Tylan",{b:[R("Genel",6,20,10,"mg/kg","q8–24h","PO"),R("Kronik enteropati (Texas A&M)",25,25,25,"mg/kg","q12h · 6–8 hafta","PO")]},[],["macro","fol"]);
D("Klindamisin","Clindamycin","Antibiyotik","Klin Klindan Cleocin Antirobe",
 {k:[R("Stafilokok / deri",12.5,25,12.5,"mg/kg","q12h","PO"),R("Genel",7.5,7.5,7.5,"mg/kg","q12h","PO")],d:[R("Stafilokok / deri",10,20,12.5,"mg/kg","q12h","PO"),R("Genel",5,10,10,"mg/kg","q12h","PO")]},
 [M(25,"25 mg/mL oral damla"),M(15,"75 mg/5 mL → 15 mg/mL"),M(150,"600 mg/4 mL ampul → 150 mg/mL"),T(150),T(300)],["staph","macro"]);
D("Metronidazol","Metronidazole","Antibiyotik","Flagyl Nidazol",
 {b:[R("Giardiazis · 5 gün",25,25,25,"mg/kg","q12h","PO"),R("GI inflamasyon / IBD",10,15,15,"mg/kg","q12h","PO"),R("Hepatik ensefalopati",7.5,7.5,7.5,"mg/kg","q8–12h","PO"),R("Karaciğer yetmezliği olan hasta",15,20,15,"mg/kg","q24h","PO")]},
 [M(25,"125 mg/5 mL → 25 mg/mL"),M(5,"500 mg/100 mL → 5 mg/mL"),T(250),T(500)],["nitro"]);
D("Trimetoprim-Sülfadiazin","TMP + sülfadiazin","Antibiyotik","Tribrissen",{k:[R("Kedi",15,15,15,"mg/kg","q12h","PO")],d:[R("Köpek",30,30,30,"mg/kg","q24h","PO"),R("Stafilokok",15,30,15,"mg/kg","q12h","PO")]},[],["sulfa","staph"],{note:["Doz kombinasyonun toplam mg’ı üzerindendir."]});
D("Trimetoprim-Sülfametoksazol","TMP + SMX","Antibiyotik","Bactrim",{k:[R("Kedi",15,15,15,"mg/kg","q12h","PO")],d:[R("Köpek",30,45,30,"mg/kg","q12h","PO")]},[M(48,"40+200 mg/5 mL → 48 mg/mL"),T(480,"480 mg tablet"),T(960,"960 mg tablet")],["sulfa"],{note:["Doz toplam mg üzerindendir."]});
D("Kloramfenikol","Chloramphenicol","Antibiyotik","",{k:[R("Kedi",12.5,20,12.5,"mg/kg","q12h","PO")],d:[R("Köpek",25,50,40,"mg/kg","q8h","PO")]},[],["chlor"]);
D("Rifampisin","Rifampin","Antibiyotik","Rifcap",{b:[R("Kombinasyonda",5,10,5,"mg/kg","q12–24h","PO")]},[T(150),T(300)],["staph"]);

/* ───── ANTİFUNGAL ───── */
D("İtrakonazol","Itraconazole","Antifungal","Itraspor",{k:[R("Genel",5,10,5,"mg/kg","q24h","PO")],d:[R("Sistemik",5,10,5,"mg/kg","q24h","PO"),R("Deri (AAHA)",5,5,5,"mg/kg","q24h","PO")]},[T(100,"100 mg kapsül"),M(10)],["fung","aahaF"]);
D("Flukonazol","Fluconazole","Antifungal","Triflucan",{k:[R("Sistemik mikoz (Plumb's; pratikte 50 mg/kedi)",10,15,10,"mg/kg","q12h","PO"),R("Malassezia / dermatofit (Plumb's)",5,5,5,"mg/kg","q12h","PO")],d:[R("Sistemik mikoz (Plumb's)",5,10,5,"mg/kg","q12–24h","PO / IV"),R("Malassezia / dermatofit (Plumb's)",2.5,5,2.5,"mg/kg","q24h","PO")]},[T(50),T(100),T(150)],["fung","aahaF","plumb"]);
D("Terbinafin","Terbinafine","Antifungal","Lamisil",{k:[R("Genel",10,30,30,"mg/kg","q24h","PO")],d:[R("Deri (AAHA)",30,40,30,"mg/kg","q24h","PO"),R("Genel (Merck)",10,30,30,"mg/kg","q24h","PO")]},[T(125),T(250)],["fung","aahaF"]);
D("Ketokonazol","Ketoconazole","Antifungal","",{k:[R("Genel",10,10,10,"mg/kg","q24h","PO")],d:[R("Deri (AAHA)",5,10,5,"mg/kg","q24h","PO")]},[T(200)],["fung","aahaF"]);

/* ───── ANTİVİRAL (FIP) ───── */
D("GS-441524 (FIP)","GS-441524","Antiviral","Gs Kuru Gs Islak FIP",
 {k:[R("Efüzyonlu (ıslak) – göz/nörolojik bulgu yok",15,15,15,"mg/kg","q24h veya ikiye bölünmüş q12h","PO",{split:true}),R("Efüzyonsuz (kuru) – göz/nörolojik bulgu yok",15,15,15,"mg/kg","q24h veya ikiye bölünmüş q12h","PO",{split:true}),R("Göz tutulumu",20,20,20,"mg/kg","q24h veya ikiye bölünmüş q12h","PO",{split:true}),R("Nörolojik tutulum",10,10,10,"mg/kg","q12h","PO")]},
 [M(50,"50 mg/mL süspansiyon"),T(50)],["fip"],{note:["Genellikle 42–84 gün. Haftalık tartın: kilo artarsa doz artırılır, efüzyon çekilince kilo düşerse doz AZALTILMAZ.","Aç karnına verin; en az 30 dk sonra öğün. İçeriği bilinmeyen ürünlere bu dozlar uygulanamaz."]});
D("Remdesivir (FIP)","Remdesivir","Antiviral","Veklury",{k:[R("Göz/nörolojik bulgu yok",15,15,15,"mg/kg","q24h","IV yavaş (30 dk–2 sa) / SC"),R("Göz veya nörolojik tutulum",20,20,20,"mg/kg","q24h","IV yavaş / SC")]},[M(10)],["fip"]);
D("Molnupiravir (FIP – ikinci seçenek)","EIDD-2801","Antiviral","",{k:[R("Efüzyonlu",10,15,12,"mg/kg","q12h","PO"),R("Efüzyonsuz / göz tutulumu",15,15,15,"mg/kg","q12h","PO"),R("Nörolojik",15,20,15,"mg/kg","q12h","PO")]},[],["fip"],{warn:["Mutajenik/teratojenik: eldiven kullanın; gebeler temas etmesin. Nötropeni takibi."]});

/* ───── ANTİPARAZİTER ───── */
D("Fenbendazol","Fenbendazole","Antiparaziter","Panacur",{b:[R("Nematod · 3 gün",50,50,50,"mg/kg","q24h","PO"),R("Giardia / parazit · 3–5 gün",50,50,50,"mg/kg","q24h","PO"),R("Tek doz (UK onayı)",100,100,100,"mg/kg","tek doz","PO")]},
 [M(100,"%10 → 100 mg/mL"),M(25,"%2,5 → 25 mg/mL"),T(250),T(500)],["helmd","helmc","parvo"]);
D("Pirantel pamoat","Pyrantel","Antiparaziter","Kontil",{k:[R("Prazikuantel kombinasyonundaki doz",20,20,20,"mg/kg","tek doz","PO")],d:[R("Nematod",5,10,5,"mg/kg","tek doz, 7–10 gün sonra tekrar","PO")]},
 [M(50,"Kontil 250 mg/5 mL → 50 mg/mL (baz)")],["parvo","anth","helmc","kontil"]);
D("Prazikuantel","Praziquantel","Antiparaziter","Droncit",{k:[R("Oral",4.6,10,5,"mg/kg","tek doz","PO"),R("Enjeksiyon",5,10,5,"mg/kg","tek doz","SC / IM")],d:[R("Oral",5,12.5,5,"mg/kg","tek doz (maks. 170 mg)","PO",{max:170}),R("Enjeksiyon",5,11.4,5,"mg/kg","tek doz (maks. 170 mg)","SC / IM",{max:170})]},[T(50),M(56.8)],["helmd","helmc"]);
D("Epsiprantel","Epsiprantel","Antiparaziter","Cestex",{k:[R("Sestod",2.75,2.75,2.75,"mg/kg","tek doz","PO")],d:[R("Sestod",5.5,5.5,5.5,"mg/kg","tek doz","PO")]},[],["helmd","helmc"]);
D("Milbemisin oksim","Milbemycin","Antiparaziter","Milbemax Interceptor",{k:[R("Aylık",2,2,2,"mg/kg","ayda bir","PO")],d:[R("Aylık",0.5,0.5,0.5,"mg/kg","ayda bir","PO")]},[],["helmd","helmc"]);
D("Selamektin","Selamectin","Antiparaziter","Stronghold Revolution",{b:[R("Spot-on",6,6,6,"mg/kg","ayda bir","topikal")]},[M(60),M(120)],["helmd","helmc"]);
D("İvermektin (kalp kurdu profilaksisi)","Ivermectin","Antiparaziter","Heartgard",{k:[R("Aylık",0.024,0.024,0.024,"mg/kg","ayda bir","PO")],d:[R("Aylık",0.006,0.006,0.006,"mg/kg","ayda bir","PO")]},[],["helmd","helmc","anth"],{warn:["Bu yalnız profilaksi dozudur. ABCB1 (MDR1) mutasyonlu ırklarda (Collie vb.) dikkat. Büyükbaş ürünlerinden (%1) küçük hayvana doz hazırlarken hata riski çok yüksek."]});
D("Piperazin","Piperazine","Antiparaziter","",{k:[R("10 gün sonra tekrar",48,88,60,"mg/kg","tek doz","PO")],d:[R("10 gün sonra tekrar",48,66,55,"mg/kg","tek doz (yavruda maks. 150 mg)","PO")]},[],["helmd","helmc"]);
D("Sülfadimetoksin","Sulfadimethoxine","Antiparaziter","Koksidiyoz",{d:[R("Isospora · 5–20 gün",50,60,50,"mg/kg","q24h","PO")]},[],["parvo"]);

/* ───── ANTİEMETİK ───── */
D("Maropitant","Maropitant","Antiemetik","Cerenia Prevomax",{k:[R("Enjeksiyon",1,1,1,"mg/kg","q24h","SC / IV yavaş")],d:[R("Akut kusma – enjeksiyon",1,1,1,"mg/kg","q24h","SC / IV yavaş"),R("Akut kusma – oral",2,2,2,"mg/kg","q24h","PO"),R("Taşıt tutması (maks. 2 gün)",8,8,8,"mg/kg","q24h","PO")]},
 [M(10),T(16),T(24),T(60),T(160)],["emet","acat"]);
D("Metoklopramid","Metoclopramide","Antiemetik","Metpamid Metamid Primperan",{b:[R("Bolus / oral",0.1,0.5,0.5,"mg/kg","q6–8h","IM / SC / PO"),R("CRI (Plumb's, köpek)",0.04,0.09,0.04,"mg/kg","saatte (CRI)","IV")]},[M(5,"10 mg/2 mL ampul → 5 mg/mL"),M(1,"5 mg/5 mL şurup → 1 mg/mL"),T(10)],["emet","plumb"]);
D("Ondansetron","Ondansetron","Antiemetik","Zofran",{b:[R("IV (MSD)",0.1,0.15,0.1,"mg/kg","q8–12h","IV"),R("Oral (MSD)",0.1,0.2,0.2,"mg/kg","q12–24h","PO"),R("Oral yüksek doz (derleme)",0.5,1,0.5,"mg/kg","q12–24h","PO")]},
 [M(2,"4 mg/2 mL ampul → 2 mg/mL"),T(4),T(8)],["emet","gicons"]);
D("Dolasetron","Dolasetron","Antiemetik","",{b:[R("IV",0.6,1,0.6,"mg/kg","q24h","IV")]},[M(20)],["emet"]);
D("Granisetron","Granisetron","Antiemetik","Kytril",{b:[R("IV",0.1,0.15,0.1,"mg/kg","q8–12h","IV"),R("Oral",0.5,1,0.5,"mg/kg","q12h","PO")]},[M(1),T(1)],["emet"]);
D("Klorpromazin","Chlorpromazine","Antiemetik","Largactil",{b:[R("Genel",0.5,0.5,0.5,"mg/kg","q6–8h","IV / IM / SC")]},[M(5),M(25)],["emet"]);
D("Proklorperazin","Prochlorperazine","Antiemetik","",{b:[R("Antiemetik (Plumb's)",0.1,0.5,0.1,"mg/kg","q6–8h","SC")]},[],["emet","plumb"]);
D("Dimenhidrinat","Dimenhydrinate","Antiemetik","Dramamine",{b:[R("Genel",4,8,4,"mg/kg","q6–8h","PO / IM / IV")]},[M(50),T(50)],["emet","hist2"]);

/* ───── SİNDİRİM ───── */
D("Sükralfat","Sucralfate","Mide Koruyucu","Antepsin",{k:[R("Kedi başına",250,500,250,"mg","q8–12h","PO")],d:[R("Köpek başına",500,1000,500,"mg","q6–8h","PO")]},[M(200,"1 g/5 mL süspansiyon → 200 mg/mL"),T(1000,"1 g tablet")],["ulcer"]);
D("Famotidin","Famotidine","Mide Koruyucu","Famodin",{d:[R("Köpek",0.5,1,0.5,"mg/kg","q24h","PO / IV")]},[T(20),T(40)],["ulcer"]);
D("Omeprazol","Omeprazole","Mide Koruyucu","Losec",{d:[R("Köpek",0.5,1,1,"mg/kg","q24h","PO")]},[T(10,"10 mg kapsül"),T(20,"20 mg kapsül")],["ulcer"]);
D("Pantoprazol","Pantoprazole","Mide Koruyucu","Pantpas Panto",{b:[R("Genel",0.7,1,1,"mg/kg","q12–24h","IV / PO")]},[M(4,"40 mg / 10 mL → 4 mg/mL"),T(20),T(40)],["ulcer"]);
D("Esomeprazol","Esomeprazole","Mide Koruyucu","Nexium",{b:[R("IV",1,1,1,"mg/kg","q24h","IV"),R("Oral",0.5,1.5,1,"mg/kg","q24h","PO")]},[M(8,"40 mg / 5 mL → 8 mg/mL"),T(20),T(40)],["ulcer"]);
D("Simetidin","Cimetidine","Mide Koruyucu","",{d:[R("Köpek",5,10,5,"mg/kg","q6h","PO")]},[],["ulcer"]);
D("Ranitidin","Ranitidine","Mide Koruyucu","",{d:[R("Köpek",0.5,0.5,0.5,"mg/kg","q12h","PO / SC / IV")]},[M(25)],["ulcer"]);
D("Misoprostol","Misoprostol","Mide Koruyucu","Cytotec",{d:[R("Köpek",2,5,3,"mcg/kg","q6–8h","PO")]},[T(0.2,"200 mcg tablet")],["ulcer"],{warn:["Abortif etkilidir: gebelerde kullanmayın, gebe kişiler temas etmesin."]});

/* ───── İŞTAH ───── */
D("Mirtazapin","Mirtazapine","İştah Uyarıcı","Remeron Mirataz",{k:[R("Oral – kedi başına",1.88,1.88,1.88,"mg","72 saatte bir","PO"),R("Transdermal – kedi başına",2,2,2,"mg","q24h","kulak içine")],
 d:[R("Köpek – kilo bandına göre",0,0,0,"mg","q24h","PO",{bands:[[7,3.75],[15,7.5],[30,15],[999,30]]})]},[T(15),T(30),M(20,"%2 merhem → 20 mg/g")],["appet"]);
D("Kapromorelin","Capromorelin","İştah Uyarıcı","Entyce Elura",{k:[R("Kedi",2,2,2,"mg/kg","q24h","PO")],d:[R("Köpek",3,3,3,"mg/kg","q24h","PO")]},[M(20),M(30)],["appet"]);
D("Siproheptadin","Cyproheptadine","İştah Uyarıcı","Prakten",{k:[R("Kedi başına",1,4,2,"mg","q12h","PO")],d:[R("İştah",0.25,0.5,0.25,"mg/kg","q8h","PO"),R("Serotonin sendromu",1.1,1.1,1.1,"mg/kg","q12h","PO / rektal")]},[T(4)],["appet","hist"]);

/* ───── ANALJEZİK / NSAID ───── */
D("Meloksikam","Meloxicam","NSAID","Melox Metacam Metecam",
 {k:[R("Akut ağrı – 1. gün",0.2,0.2,0.2,"mg/kg","tek doz (1. gün)","PO"),R("Akut ağrı – idame",0.05,0.05,0.05,"mg/kg","q24h","PO"),R("Kronik – 1. gün",0.1,0.1,0.1,"mg/kg","tek doz","PO"),R("Kronik – idame",0.05,0.05,0.05,"mg/kg","q24h","PO"),R("Tek enjeksiyon (Merck)",0.3,0.3,0.3,"mg/kg","yalnız 1 kez","SC")],
  d:[R("1. gün",0.2,0.2,0.2,"mg/kg","tek doz","PO / IV / SC"),R("İdame",0.1,0.1,0.1,"mg/kg","q24h","PO")]},
 [M(5,"5 mg/mL enjeksiyon"),M(2,"2 mg/mL enjeksiyon"),M(1.5,"1,5 mg/mL köpek süspansiyon"),M(0.5,"0,5 mg/mL kedi süspansiyon"),T(7.5),T(15)],["metk","adog","acat"],
 {warn:["KEDİ: Tekrarlayan doz akut böbrek yetmezliği ve ölümle ilişkilendirilmiştir (ABD kutu uyarısı). 0,3 mg/kg enjeksiyondan sonra NSAID tekrarlamayın."]});
D("Karprofen","Carprofen","NSAID","Rimadyl",{k:[R("YALNIZ TEK DOZ",4,4,4,"mg/kg","tek doz","SC / IV")],d:[R("Günde tek doz",4.4,4.4,4.4,"mg/kg","q24h","PO / SC / IV"),R("İkiye bölünmüş",2.2,2.2,2.2,"mg/kg","q12h","PO / SC")]},[M(50),T(20),T(50),T(100)],["adog","acat"],{warn:["Kedide birden fazla doz verilmez. Köpekte karaciğer enzimlerini izleyin."]});
D("Robenakoksib","Robenacoxib","NSAID","Onsior",{b:[R("Enjeksiyon (maks. 3 gün)",2,2,2,"mg/kg","q24h","SC"),R("Oral",1,1,1,"mg/kg","q24h","PO")]},[M(20),T(6),T(10),T(20),T(40)],["adog","acat","nsaid"]);
D("Firokoksib","Firocoxib","NSAID","Previcox",{d:[R("Köpek",5,5,5,"mg/kg","q24h","PO")]},[T(57),T(227)],["adog"]);
D("Ketoprofen","Ketoprofen","NSAID","Ketofen Profenid",{k:[R("En fazla 5 gün",1,1,1,"mg/kg","q24h","PO / IV / SC / IM")],d:[R("İlk 4 doz",2,2,2,"mg/kg","q24h","PO"),R("İdame",1,1,1,"mg/kg","q24h","PO")]},[M(10),M(50),M(100)],["nsaid"]);
D("Tramadol","Tramadol","Analjezik","Contramal Contamal",{k:[R("Kedi",1,2,2,"mg/kg","q12h","PO")],d:[R("Köpek",4,10,4,"mg/kg","q6–8h","PO")]},[M(50,"100 mg/2 mL → 50 mg/mL"),M(100,"100 mg/mL damla"),T(50)],["adog","acat"]);
D("Butorfanol","Butorphanol","Analjezik","Torbugesic Butomidor",{b:[R("Analjezi",0.2,0.4,0.2,"mg/kg","q1–2h","IV / IM / SC"),R("CRI",0.1,0.24,0.1,"mg/kg","saatte (CRI)","IV")]},[M(10)],["adog","acat"]);
D("Buprenorfin","Buprenorphine","Analjezik","Bupaq Vetergesic",{k:[R("0,3 mg/mL form",0.01,0.03,0.02,"mg/kg","q4–8h","IV / IM / OTM")],d:[R("0,3 mg/mL form",0.005,0.03,0.01,"mg/kg","q4–6h","IV / IM")]},[M(0.3)],["adog","acat"],{note:["Uzun etkili 1,8 mg/mL formun dozu farklıdır."]});
D("Metadon","Methadone","Analjezik","",{k:[R("Aralıklı",0.05,0.5,0.2,"mg/kg","q4–6h","IV / SC / IM")],d:[R("Aralıklı",0.1,1,0.2,"mg/kg","q4–8h","IM / SC / IV")]},[M(10)],["adog","acat"]);
D("Morfin","Morphine","Analjezik","",{k:[R("Aralıklı",0.1,0.25,0.1,"mg/kg","q2–4h","IV yavaş / IM / SC")],d:[R("Aralıklı",0.5,1,0.5,"mg/kg","gerektiğinde","IM / SC / IV yavaş")]},[M(10)],["adog","acat"]);
D("Fentanil (CRI)","Fentanyl","Analjezik","Talinat",{k:[R("Yükleme",0.01,0.01,0.01,"mg/kg","tek","IV"),R("CRI",0.01,0.01,0.01,"mg/kg","saatte (CRI)","IV")],d:[R("Yükleme",0.01,0.01,0.01,"mg/kg","tek","IV"),R("CRI",0.01,0.01,0.01,"mg/kg","saatte (CRI)","IV")]},[M(0.05,"50 mcg/mL")],["adog","acat"]);
D("Gabapentin","Gabapentin","Analjezik","Neurontin",{k:[R("Ağrı",3,10,5,"mg/kg","q8–12h","PO"),R("Muayene öncesi sakinleştirme – kedi başına",50,150,100,"mg","vizitten 2–3 saat önce","PO")],d:[R("Ağrı",10,15,10,"mg/kg","q8h","PO"),R("Nöbet",10,30,10,"mg/kg","q8–12h","PO"),R("Muayene öncesi",20,40,20,"mg/kg","2–3 saat önce","PO")]},[T(100,"100 mg kapsül"),T(300,"300 mg kapsül"),M(50)],["acat","adog","aub","prem"],{warn:["Ksilitol içeren insan solüsyonları köpekte toksiktir."]});
D("Pregabalin","Pregabalin","Analjezik","Lyrica",{k:[R("Ağrı",1,1,1,"mg/kg","q8–12h","PO")],d:[R("Ağrı",2,5,2,"mg/kg","q8–12h","PO"),R("Nöbet",2,4,2,"mg/kg","q8–12h","PO")]},[T(25),T(75),M(20)],["acat","adog","aub"]);
D("Ketamin","Ketamine","Anestezik","Ketalar Alfamine",{b:[R("Analjezik ek doz",3,5,3,"mg/kg","perioperatif","IV"),R("Sedasyon kombinasyonunda",1,2,1,"mg/kg","tek","IM"),R("CRI yükleme",0.5,1,0.5,"mg/kg","tek","IV"),R("CRI idame",0.12,0.6,0.3,"mg/kg","saatte (CRI)","IV")]},[M(50),M(100)],["adog","acat","prem"]);
D("Lidokain","Lidocaine","Analjezik","Jetokain Aritmal",{k:[R("Lokal infiltrasyon (toplam)",2,4,2,"mg/kg","tek","lokal")],d:[R("Lokal infiltrasyon (toplam)",4,6,4,"mg/kg","tek","lokal"),R("IV yükleme",1,2,1,"mg/kg","tek","IV"),R("CRI",20,50,25,"mcg/kg","dakikada (CRI)","IV")]},[M(10,"%1 → 10 mg/mL"),M(20,"%2 → 20 mg/mL")],["adog","acat"],{warn:["Kediler toksisiteye duyarlıdır. IV için adrenalinli preparat kullanmayın."]});
D("Bupivakain","Bupivacaine","Analjezik","Marcaine",{k:[R("Lokal",1.1,1.1,1.1,"mg/kg","tek","lokal")],d:[R("Lokal",1,2,1,"mg/kg","tek","lokal")]},[M(2.5,"%0,25 → 2,5 mg/mL"),M(5,"%0,5 → 5 mg/mL")],["adog","acat"],{warn:["ASLA IV vermeyin: ölümcül kardiyak toksisite."]});

/* ───── SEDASYON / ANESTEZİ ───── */
D("Asepromazin","Acepromazine","Sedatif","Sedaject Plegicil",{k:[R("Premedikasyon (maks. 1 mg)",0.025,0.1,0.025,"mg/kg","tek","IM",{max:1})],d:[R("Premedikasyon (maks. 3 mg)",0.01,0.03,0.02,"mg/kg","tek","IM",{max:3})]},[M(5),M(10),M(2)],["prem","emet"]);
D("Deksmedetomidin","Dexmedetomidine","Sedatif","Dexdomitor Dexdor",{k:[R("Orta sedasyon",3,10,5,"mcg/kg","tek","IM"),R("Derin sedasyon",10,20,10,"mcg/kg","tek","IM")],d:[R("Orta sedasyon",3,7,5,"mcg/kg","tek","IM"),R("Derin sedasyon",7,15,10,"mcg/kg","tek","IM")]},[M(0.5),M(0.1)],["prem"]);
D("Midazolam","Midazolam","Sedatif","Dormicum",{b:[R("Sedasyon",0.2,0.2,0.2,"mg/kg","tek","IV / IM"),R("Nöbet (Auburn)",0.5,2,0.5,"mg/kg","gerekirse 2–3 kez","IV")]},[M(1),M(5)],["prem","aub"]);
D("Diazepam","Diazepam","Antikonvülsan","Diazem",{b:[R("Nöbet – IV",0.5,2,0.5,"mg/kg","gerekirse 2–3 kez","IV"),R("Nöbet – rektal",1,2,1,"mg/kg","acil","rektal"),R("CRI",0.1,0.5,0.1,"mg/kg","saatte (CRI)","IV")]},[M(5,"10 mg/2 mL → 5 mg/mL")],["aub"],{warn:["Kediye ORAL diazepam vermeyin: ölümcül karaciğer nekrozu."]});
D("Lorazepam","Lorazepam","Antikonvülsan","Ativan",{b:[R("Nöbet",0.2,0.2,0.2,"mg/kg","acil","IV / IN")]},[M(2)],["aub"]);
D("Propofol","Propofol","Anestezik","Pofol Diprivan",{b:[R("İndüksiyon (sedasyonlu hasta)",2,6,4,"mg/kg","etkiye göre titre","IV yavaş")]},[M(10),M(20)],["indu"],{warn:["Hesaplanan hacmin tamamını bolus vermeyin; etkiye göre titre edin. Apne ve hipotansiyon; entübasyon hazır olsun."]});
D("Alfaksalon","Alfaxalone","Anestezik","Alfaxan",{k:[R("IV indüksiyon",2,5,2,"mg/kg","titre","IV"),R("IM sedasyon",1,2,1,"mg/kg","tek","IM")],d:[R("IV indüksiyon",1,3,2,"mg/kg","titre","IV")]},[M(10)],["indu","prem"]);
D("Tiletamin-Zolazepam","Tiletamine + zolazepam","Anestezik","Zoletil Telazol",{b:[R("IV indüksiyon",1,4,2,"mg/kg","tek","IV")]},[M(50),M(100)],["indu"]);
D("Trazodon","Trazodone","Sedatif","Desyrel",{d:[R("Muayene öncesi",3,7.5,5,"mg/kg","2–3 saat önce","PO")]},[T(50),T(100)],["prem"]);

/* ───── NÖROLOJİ ───── */
D("Levetirasetam","Levetiracetam","Antikonvülsan","Keppra",{b:[R("İdame",20,50,20,"mg/kg","q8h","PO"),R("Yükleme (akut)",50,60,50,"mg/kg","tek","PO / IV"),R("Küme nöbette kısa kür (köpek) · 72 saat",30,60,30,"mg/kg","q8h","PO")]},[M(100),T(250),T(500),T(1000)],["aub","aed"]);
D("Fenobarbital","Phenobarbital","Antikonvülsan","Luminal",{k:[R("İdame",1,3,2,"mg/kg","q12h","PO"),R("Yükleme toplamı (bölünerek)",8,12,8,"mg/kg","bölünmüş","IV / PO")],d:[R("İdame",2,3,2.5,"mg/kg","q12h","PO"),R("Yükleme toplamı (4×4 mg/kg)",16,16,16,"mg/kg","bölünmüş","IV / PO")]},[T(15),T(100),M(50)],["aub","aed"]);
D("Potasyum bromür","KBr","Antikonvülsan","KBr",{d:[R("İdame",20,40,30,"mg/kg","q24h","PO")]},[M(250)],["aub","aed"],{warn:["KEDİDE KULLANMAYIN: ölümcül bronşiyal hastalık."]});
D("Zonisamid","Zonisamide","Antikonvülsan","Zonegran",{d:[R("İdame",5,10,5,"mg/kg","q12h","PO")]},[T(25),T(100)],["aub"],{note:["Fenobarbital ile birlikte 7,5–10 mg/kg ile başlanır."]});

/* ───── ACİL / CPR (RECOVER 2024) ───── */
const CPR=(n,a,alias,lo,u,c,extra)=>D(n,a,"Acil / CPR",alias,extra&&extra.reg||{b:[R("CPR dozu",lo,lo,lo,u,(extra&&extra.f)||"protokole göre","IV / IO")]},[M(c,String(c).replace(".",",")+(u==="U/kg"?" U/mL":" mg/mL"))],["cpr","cprm"],extra&&extra.x);
CPR("Adrenalin (Epinefrin)","Epinephrine","Adrenalin",0.01,"mg/kg",1,{f:"3–5 dakikada bir",x:{note:["Yüksek doz önerilmez. İntratrakeal yolda doz 2 katı."]}});
CPR("Atropin","Atropine","Atropin",0,"mg/kg",0.5,{reg:{b:[R("CPR dozu",0.05,0.05,0.05,"mg/kg","protokole göre","IV / IO"),R("Hemodinamiği bozan bradikardi",0.04,0.04,0.04,"mg/kg","gerektiğinde","IV / IO")]}});
DRUGS[DRUGS.length-1].forms=[M(0.25),M(0.5),M(1),M(2)];DRUGS[DRUGS.length-1].src.push("mspca");
CPR("Vazopressin","Vasopressin","",0.8,"U/kg",20);
CPR("Amiodaron","Amiodarone","Cordarone",5,"mg/kg",50,{x:{note:["Dirençli şoklanabilir ritimlerde (özellikle kedi)."]}});
CPR("Lidokain (CPR)","Lidocaine","Aritmal",0,"mg/kg",20,{reg:{d:[R("Dirençli VF / nabızsız VT",2,2,2,"mg/kg","protokole göre","IV / IO")]}});
CPR("Esmolol","Esmolol","Brevibloc",0.5,"mg/kg",10,{x:{note:["3–5 dk içinde verilir, ardından 50 mcg/kg/dk CRI."]}});
CPR("Nalokson","Naloxone","Narcan",0.04,"mg/kg",0.4,{x:{}});
CPR("Flumazenil","Flumazenil","Anexate",0.01,"mg/kg",0.1,{x:{}});
CPR("Atipamezol","Atipamezole","Antisedan",0.1,"mg/kg",5,{x:{}});
CPR("Sodyum bikarbonat","NaHCO₃","Bikarbonat",1,"mEq/kg",1,{x:{note:["Yalnız uzamış CPR (>15 dk) / ciddi asidemi / hiperkalemide; ventilasyon yeterli olmalı."]}});
DRUGS[DRUGS.length-1].forms=[M(1,"%8,4 → 1 mEq/mL")];

/* ───── KALP / DİÜRETİK ───── */
D("Furosemid","Furosemide","Diüretik","Lasix Desal",{k:[R("Uzun dönem",1,2,2,"mg/kg","q12–24h","PO"),R("Akut KKY",0.5,2,1,"mg/kg","q1–8h","IV / IM")],d:[R("Uzun dönem",1,2,2,"mg/kg","q12–24h (maks. 6 mg/kg/gün)","PO"),R("Akut KKY",2,4,2,"mg/kg","q1–6h","IV / IM"),R("CRI",0.25,1,0.5,"mg/kg","saatte (CRI)","IV")]},
 [M(10,"20 mg/2 mL → 10 mg/mL"),M(50,"%5 → 50 mg/mL"),T(40)],["card","card2"]);
D("Torsemid","Torsemide","Diüretik","",{k:[R("Genel",0.05,0.25,0.1,"mg/kg","q12–24h","PO")],d:[R("Genel",0.1,0.4,0.1,"mg/kg","q12–24h","PO")]},[T(2.5),T(5),T(10)],["card"],{warn:["Furosemidden 10–20 kat potenttir."]});
D("Spironolakton","Spironolactone","Diüretik","Aldactone",{k:[R("Evre D KKY",1,2,1,"mg/kg","q12h","PO")],d:[R("12 saatte bir",1,2,1,"mg/kg","q12h","PO"),R("Günde tek",2,4,2,"mg/kg","q24h","PO")]},[T(25),T(100)],["card"]);
D("Hidroklorotiyazid","HCTZ","Diüretik","",{k:[R("Genel",0.5,2,1,"mg/kg","q12–24h","PO")],d:[R("Genel",1,4,2,"mg/kg","q12–24h","PO")]},[T(25)],["card"]);
D("Pimobendan","Pimobendan","Kalp","Vetmedin",{d:[R("Köpek",0.25,0.3,0.25,"mg/kg","q12h","PO")]},[T(1.25),T(2.5),T(5)],["card"]);
D("Benazepril","Benazepril","Kalp","Fortekor Cibacen",{k:[R("12 saatte bir",0.25,0.5,0.25,"mg/kg","q12h","PO"),R("Günde tek",0.5,0.5,0.5,"mg/kg","q24h","PO")],d:[R("Genel",0.25,0.5,0.5,"mg/kg","q12–24h","PO")]},[T(5),T(20)],["card2"]);
D("Enalapril","Enalapril","Kalp","Enapril",{b:[R("Genel",0.25,0.5,0.5,"mg/kg","q12–24h","PO")]},[T(5),T(10),T(20)],["card","card2"]);
D("Amlodipin","Amlodipine","Kalp","Norvasc",{k:[R("Kedi başına",0.625,1.25,0.625,"mg","q12–24h","PO")],d:[R("12 saatte bir",0.1,0.2,0.1,"mg/kg","q12h","PO"),R("Günde tek",0.2,0.4,0.2,"mg/kg","q24h","PO")]},[T(5),T(10)],["card2"]);
D("Atenolol","Atenolol","Kalp","Tensinor",{k:[R("Kedi başına",3.125,6.25,6.25,"mg","q8–12h","PO")],d:[R("Köpek",0.2,1,0.25,"mg/kg","q12h","PO")]},[T(25),T(50)],["card2"]);
D("Sotalol","Sotalol","Kalp","Darob",{b:[R("Antiaritmik",1,2.5,1,"mg/kg","q12h","PO")]},[T(80)],["card2"]);
D("Diltiazem","Diltiazem","Kalp","Diltizem",{k:[R("Kedi başına",7.5,7.5,7.5,"mg","q8h","PO")],d:[R("Hızlı salınımlı",0.5,2.5,0.5,"mg/kg","q8h","PO")]},[T(30),T(60)],["card2"]);
D("Digoksin","Digoxin","Kalp","",{d:[R("Köpek (aşağı yuvarlayın)",0.003,0.011,0.003,"mg/kg","q12h","PO",{max:0.25})]},[T(0.25),M(0.05)],["card2","plumb"],{warn:["Dar terapötik aralık; serum düzeyi izleyin. Plumb's: dozda köpek başına 0,25 mg üst sınırı aşılmaz."]});
D("Sildenafil","Sildenafil","Kalp","Viagra Revatio",{k:[R("Pulmoner HT",1,2,1,"mg/kg","q12h","PO")],d:[R("Pulmoner HT",1,3,1,"mg/kg","q8–12h","PO")]},[T(20),T(25),T(50)],["card2"]);
D("Klopidogrel","Clopidogrel","Kalp","Plavix",{k:[R("Kedi başına",18.75,18.75,18.75,"mg","q24h","PO")],d:[R("Yükleme (tek)",10,10,10,"mg/kg","tek","PO"),R("İdame",1,2,1,"mg/kg","q24h","PO")]},[T(75)],["card2"]);

/* ───── SOLUNUM ───── */
D("Doksapram","Doxapram","Solunum","Dopram",{b:[R("Solunum uyarımı",1,5,1,"mg/kg","gerektiğinde","IV")]},[M(20)],["stim"]);
D("Terbutalin","Terbutaline","Solunum","Bricanyl",{k:[R("Astım krizi (Plumb's)",0.01,0.01,0.01,"mg/kg","gerektiğinde","SC / IM / yavaş IV"),R("Oral – kedi başına (Plumb's)",0.625,0.625,0.625,"mg","q8–12h","PO")],d:[R("Hiperkalemi (Plumb's)",0.01,0.01,0.01,"mg/kg","tek doz, 5–10 dk","IV"),R("Oral – köpek başına (Plumb's)",0.625,5,0.625,"mg","q8–12h","PO"),R("Tokolitik (Plumb's)",0.03,0.03,0.03,"mg/kg","q8h","PO")]},[M(0.5),T(2.5)],["airway","plumb"],{warn:["Enjeksiyon dozu 0,01 mg/kg’dır (0,1 değil). Birimi kontrol edin."]});
D("Teofilin","Theophylline","Solunum","Theo-Dur",{k:[R("Hızlı salınımlı (Plumb's)",4.25,4.25,4.25,"mg/kg","q12h","PO"),R("Uzun salınımlı (Plumb's, akşam)",15,25,15,"mg/kg","q24h","PO")],d:[R("Hızlı salınımlı (Plumb's)",9,9,9,"mg/kg","q8h","PO"),R("Uzun salınımlı (Plumb's)",5,20,10,"mg/kg","q12–24h","PO"),R("Enjeksiyon",10,10,10,"mg/kg","gerektiğinde","IV yavaş / IM")]},[T(200),T(300)],["xanth","plumb"]);
D("Aminofilin","Aminophylline","Solunum","Aminocardol",{k:[R("IV",5,5,5,"mg/kg","gerektiğinde","IV yavaş"),R("Oral",5,5,5,"mg/kg","q12h","PO")],d:[R("IV",10,10,10,"mg/kg","gerektiğinde","IV yavaş"),R("Oral",10,10,10,"mg/kg","q8h","PO")]},[M(24)],["xanth"]);

/* ───── KORTİKOSTEROİD / ANTİHİSTAMİNİK ───── */
D("Prednizolon","Prednisolone","Kortikosteroid","Deltacortril",{k:[R("Anti-inflamatuar",0.5,1,0.5,"mg/kg","günlük","PO"),R("Kronik ağrı",1,2,1,"mg/kg","q24h","PO")],d:[R("Anti-inflamatuar (kronikte gün aşırı)",0.5,1,0.5,"mg/kg","günlük","PO")]},[T(5),T(20)],["cort","acat","airway"]);
D("Deksametazon sodyum fosfat","Dexamethasone","Kortikosteroid","Dekort Deksamet",{k:[R("Anti-inflamatuar, enjeksiyon (Plumb's)",0.1,0.1,0.1,"mg/kg","tek / günlük","IM"),R("Başlangıç anti-inflamatuar (Plumb's)",0.14,0.28,0.14,"mg/kg","günlük","PO / IM / IV"),R("Adrenal yetmezlik – başlangıç (Plumb's)",0.1,0.2,0.1,"mg/kg","tek, gerekirse q12h","IV / IM"),R("Havayolu acili / şok",1,2,1,"mg/kg","tek","IV")],d:[R("Anti-inflamatuar, enjeksiyon (Plumb's)",0.1,0.1,0.1,"mg/kg","tek / günlük","IM"),R("Başlangıç anti-inflamatuar (Plumb's)",0.07,0.14,0.07,"mg/kg","günlük","PO / IM / IV"),R("Aşı sonrası reaksiyon (Plumb's)",0.1,0.1,0.1,"mg/kg","tek","IV"),R("Addison krizi – başlangıç (Plumb's)",0.1,0.2,0.1,"mg/kg","tek, gerekirse q12h","IV"),R("İmmün aracılı hastalık, oral alamayan (Plumb's)",0.2,0.4,0.2,"mg/kg","günlük","IV")]},[M(4,"8 mg/2 mL → 4 mg/mL"),M(2)],["plumb","airway"]);
D("Difenhidramin","Diphenhydramine","Antihistaminik","Allenik Benadryl",{b:[R("Genel",2,4,2,"mg/kg","q8–12h","IM / PO / SC")]},[M(10),M(50),T(25),T(50)],["hist"]);
D("Hidroksizin","Hydroxyzine","Antihistaminik","Atarax",{b:[R("Genel",0.5,2,1,"mg/kg","q6–8h","PO / IV")]},[M(2),T(25)],["hist"]);
D("Klorfeniramin","Chlorpheniramine","Antihistaminik","",{k:[R("Kedi başına",2,4,2,"mg","q12h","PO / IM / SC")],d:[R("Köpek başına (<20 kg 4 mg, >20 kg 8 mg)",0,0,0,"mg","q8h","PO / IM / SC",{bands:[[20,4],[999,8]]})]},[T(4),M(10)],["hist"]);
D("Setirizin","Cetirizine","Antihistaminik","Zyrtec",{k:[R("Kedi başına",5,5,5,"mg","q12–24h","PO")],d:[R("Genel",1,1,1,"mg/kg","q12–24h","PO")]},[M(1,"1 mg/mL şurup"),T(10)],["hist"]);
D("Loratadin","Loratadine","Antihistaminik","Claritine",{k:[R("Kedi",0.5,0.5,0.5,"mg/kg","q24h","PO")],d:[R("Köpek",0.25,1.1,0.5,"mg/kg","q24h","PO")]},[M(1,"1 mg/mL şurup"),T(10)],["hist2"],{warn:["Psödoefedrinli kombinasyonları kullanmayın."]});

/* ───── TOKSİKOLOJİ ───── */
D("Apomorfin","Apomorphine","Toksikoloji","Kusturucu",{d:[R("IM",0.04,0.04,0.04,"mg/kg","tek","IM"),R("IV",0.03,0.03,0.03,"mg/kg","tek","IV")]},[M(10),M(3)],["tox"]);
D("Hidrojen peroksit %3","H₂O₂","Toksikoloji","Oksijenli su",{d:[R("Yalnız başka seçenek yoksa (maks. 45 mL)",1,2,1,"mL/kg","tek","PO",{max:45})]},[],["tox"],{warn:["KEDİDE KULLANMAYIN: ağır özofajit ve gastrit."]});
D("Ksilazin (kusturucu – kedi)","Xylazine","Toksikoloji","Rompun",{k:[R("Emetik",0.44,0.44,0.44,"mg/kg","tek","IM")]},[M(20,"%2 → 20 mg/mL"),M(100,"%10 → 100 mg/mL")],["tox"],{warn:["%10 büyükbaş formunda hacim hatasına dikkat."]});
D("Aktif kömür","Activated charcoal","Toksikoloji","Karbon",{b:[R("Genel",1,2,1,"g/kg","gerekirse 4–6 saatte bir","PO")]},[],["tox"]);
D("Lipid emülsiyon %20","IV lipid","Toksikoloji","Intralipid",{b:[R("Bolus",1.5,4,1.5,"mL/kg","tek","IV"),R("CRI · 30–60 dk",0.25,0.25,0.25,"mL/kg","dakikada (CRI)","IV")]},[],["tox"]);

/* ───── VİTAMİN ───── */
D("Siyanokobalamin (B12)","Cobalamin","Vitamin","Dodeks Dodex",{k:[R("Enjeksiyon · 6 hafta, 1 ay sonra 1 doz",250,250,250,"mcg","haftada 1","SC"),R("Oral · 12 hafta",250,250,250,"mcg","q24h","PO")],
 d:[R("Oral · kilo bandına göre",0,0,0,"mcg","q24h","PO",{bands:[[10,250],[45,1000],[999,2000]]}),R("Enjeksiyon (ırk boyutuna göre)",250,1500,250,"mcg","haftada 1","SC")]},[M(1,"1000 mcg/mL"),M(0.5,"500 mcg/mL")],["b12"]);
D("Folik asit","Folate","Vitamin","Folbiol",{k:[R("Kedi başına (Plumb's: 400 mcg–1 mg)",400,1000,400,"mcg","q24h","PO")],d:[R("Köpek başına · 4 hafta",0,0,0,"mcg","q24h","PO",{bands:[[19.99,200],[999,400]]})]},[T(5,"5 mg tablet (Folbiol)")],["fol"]);

D("Novosef (Seftriakson)","Ceftriaxone","Antibiyotik","Novosef Rocephin",{k:[R("Duyarlı enfeksiyon (Plumb's)",25,25,25,"mg/kg","q12h","IM / SC")],d:[R("Duyarlı enfeksiyon (Plumb's)",50,50,50,"mg/kg","q12–24h","IM / SC")]},[M(350,"350 mg/mL (klinik pratiği)")],["plumb"],{vial:true,note:["Toz flakonu sulandırdıktan sonra son konsantrasyona göre hesaplayın."]});
D("Vitamin B kompleks (Bemix)","Thiamine + B vitamins","Vitamin","Bemix Bemiks",{b:[R("Tiamin eksikliği (Plumb's; kedi dozu, köpekte de kullanılır)",50,100,50,"mg","q12–24h","SC / IM / yavaş IV"),R("Yeniden beslenme sendromu (Plumb's)",10,100,25,"mg","günlük","SC")]},[M(12.5,"Bemix 2 mL ampul: 25 mg tiamin → 12,5 mg/mL")],["plumb"],{note:["Doz tiamin (B1) miktarıdır; 1 mL = 12,5 mg tiamin."]});
D("Bleomisin (Blemisin)","Bleomycin","Onkoloji","Blemisin Bleomisin Blenoxane",{b:[R("Antineoplastik (Plumb's; 1 U = 1 mg)",0.3,0.5,0.4,"mg/kg","protokole göre","IV / SC / intralezyonel")]},[],["plumb"],{vial:true,note:["Plumb's alternatif dozu 10 mg/m²'dir. Kümülatif doz 125–200 mg/m²'yi aşmamalı. Sitotoksik: eldivenle hazırlayın."]});
D("Melatonin","Melatonin","Hormon / Destek","",{k:[R("Uyku bozukluğu, kedi başına (Plumb's)",1.5,6,3,"mg","q24h","PO")]},[T(3),T(5)],["plumb"]);
