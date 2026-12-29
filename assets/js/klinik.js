/* Kolektif — tek kaynak. Site ve uygulama iletişim/saat bilgisini buradan okur.
   Bir bilgi değişirse yalnız bu dosya düzeltilir. */
const KLINIK = {
  ad: "Özel Kolektif Ağız ve Diş Sağlığı Polikliniği",
  kisaAd: "Kolektif Kavaklıdere",
  site: "https://kolektifdentalclinics.com",
  // 20.11.2026: ana numara 0554 (telefon + WhatsApp) — Google, Facebook ve WhatsApp Business ile aynı.
  // 0312 sabit hat ikinci numara. Her platformda bu sıra: önce 0554, sonra 0312.
  tel: "0554 253 69 06",
  telLink: "tel:+905542536906",
  mobil: "0554 253 69 06",
  mobilLink: "tel:+905542536906",
  sabit: "0312 557 01 06",
  sabitLink: "tel:+903125570106",
  whatsapp: "905542536906",
  // Numarataj 16.01.2023: 233A = bağımsız bölüm 52. Posta kodu 06680 (Google İşletme kaydıyla aynı).
  sokak: "Remzi Oğuz Arık Mah. Atatürk Bulvarı No: 233A",
  semtAd: "Kavaklıdere",
  postaKodu: "06680",
  ilce: "Çankaya",
  il: "Ankara",
  adres: "Remzi Oğuz Arık Mah. Atatürk Bulvarı No: 233A, Kavaklıdere, 06680 Çankaya / Ankara",
  semt: "Kavaklıdere · Ankara",
  harita: "https://www.google.com/maps/search/?api=1&query=Kolektif+Kavakl%C4%B1dere+Atat%C3%BCrk+Bulvar%C4%B1+233A+%C3%87ankaya+Ankara",
  // 03.11.2026: konum OSM'den doğrulandı — 233A, 235 ile 231 arasında, bulvarın doğu yakası, Mısır Büyükelçiliği (No: 126) karşısı.
  // Eski değer (39.9120, 32.8549) ~1 km kuzeyi gösteriyordu.
  konum: [39.90317, 32.85938],
  yolTarifi: "https://www.google.com/maps/dir/?api=1&destination=Kolektif+Kavakl%C4%B1dere+Atat%C3%BCrk+Bulvar%C4%B1+233A+%C3%87ankaya+Ankara",
  appleHarita: "https://maps.apple.com/?q=Kolektif%20Kavakl%C4%B1dere&ll=39.90317,32.85938&daddr=39.90317,32.85938",
  yandexHarita: "https://yandex.com.tr/maps/?rtext=~39.90317%2C32.85938&rtt=auto&z=17",
  binaAdi: "MEK Life Country",
  // Otoparkçı (Deniz, 03.11.2026): kliniğin önünden köşeden sağa dönüp aşağı iniliyor, köşede. Ücret/indirim sitede yazılmaz (RG 33075 m.5/1-m).
  // Telefonlar Deniz'in isteğiyle (03.11.2026) — araçla ilgili bir şey olursa hasta doğrudan arayabilsin. Hizmet listesi yazılmaz (m.5/1-h).
  otopark: { ad: "Yıldız Otomotiv", adres: "Tunus Caddesi No: 96 (Kuğulu Park arkası), Çankaya",
             tel: ["0532 307 48 85", "0541 739 59 66"], telLink: ["tel:+905323074885", "tel:+905417395966"] },
  instagram: "kolektifclinic.kavaklidere",
  instagramMarka: "kolektifdentalclinics",
  // 20.11.2026: kliniğin resmî kayıtları. Site JSON-LD sameAs buradan okur; yeni platform açıldıkça eklenir.
  profiller: [
    "https://www.google.com/maps?cid=9903470921610910247",
    "https://yandex.com.tr/maps/org/132514158850/",
    "https://www.facebook.com/profile.php?id=61595408226920",
    "https://www.instagram.com/kolektifclinic.kavaklidere/",
    "https://www.openstreetmap.org/node/14454019501"
  ],
  hekimler: ["Dt. Deniz Baran Bek", "Dt. Esra Yavuz"],
  // 0 = Pazar. [açılış, kapanış] saat olarak; null = kapalı
  // 25.10.2026 (Deniz): Pzt–Cmt 09–22, Pazar kapalı. Google İşletme Profili de bununla aynı olmalı.
  saatler: { 0: null, 1: [9, 22], 2: [9, 22], 3: [9, 22], 4: [9, 22], 5: [9, 22], 6: [9, 22] },
  saatMetni: "Pazartesi – Cumartesi · 09.00 – 22.00",
  saatAralik: "09.00 – 22.00",
  gunMetni: "Pazartesi – Cumartesi",
  editor: "Dt. Deniz Baran Bek",
  slogan: "Sağlıkla • Güvenle • Birlikte",
  guncelleme: "29.12.2026",
};

/** /en/ sayfaları: aynı bilgi, İngilizce yazım (seo/ingilizce.py ALAN ile aynı). */
const INGILIZCE = typeof document !== "undefined" && document.documentElement.lang === "en";
if (INGILIZCE) Object.assign(KLINIK, {
  saatMetni: "Monday – Saturday · 09:00 – 22:00", saatAralik: "09:00 – 22:00", gunMetni: "Monday – Saturday",
});

const GUNLER = INGILIZCE ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  : ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

/** Haftalık düzenin dışında kapalı olunan günler (ay-gün). */
const kapaliGun = t => t.getMonth() === 0 && t.getDate() === 1;

/** Şu an açık mı; değilse bir sonraki açılış ne zaman. Ankara saati cihaz saatinden okunur. */
function klinikDurumu(simdi = new Date()) {
  const g = simdi.getDay(), s = simdi.getHours() + simdi.getMinutes() / 60;
  const bugun = kapaliGun(simdi) ? null : KLINIK.saatler[g];
  if (bugun && s >= bugun[0] && s < bugun[1]) {
    return { acik: true, metin: INGILIZCE ? `Open now · until ${bugun[1]}:00` : `Şu an açık · ${String(bugun[1]).padStart(2, "0")}.00'ye kadar` };
  }
  for (let i = 0; i < 9; i++) {
    const gun = (g + i) % 7, aralik = KLINIK.saatler[gun];
    if (!aralik || kapaliGun(new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i))) continue;
    if (i === 0 && s >= aralik[0]) continue;
    const saat = String(aralik[0]).padStart(2, "0") + ".00";
    if (INGILIZCE) return { acik: false, metin: `Closed now · opens ${i === 0 ? "today" : i === 1 ? "tomorrow" : GUNLER[gun]} at ${saat.replace(".", ":")}` };
    const ne = i === 0 ? "bugün" : i === 1 ? "yarın" : GUNLER[gun];
    return { acik: false, metin: `Şu an kapalı · ${ne} ${saat}'da açılır` };
  }
  return { acik: false, metin: INGILIZCE ? "Closed now" : "Şu an kapalı" };
}
