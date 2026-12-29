/* Kolektif — site davranışı. Önce assets/js/klinik.js yüklenir (tek kaynak).
   1) iletişim alanları  2) açık/kapalı  3) üst bar + menü
   4) bölme: harf harf başlık, kelime kelime h2
   5) hareket: belirme, şerit, yolculuk çizgisi, yatay galeri, paralaks, açılışın uzaklaşması, mıknatıs düğmeler, okuma çubuğu.
   Hareket istemeyen kullanıcıda (prefers-reduced-motion) kaydırmaya bağlı hareketler çalışmaz, her şey yerinde durur. */
(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masaustu = matchMedia("(min-width: 1001px)");
  const EN = typeof INGILIZCE !== "undefined" && INGILIZCE, t = (tr, en) => EN ? en : tr;   // /en/ sayfaları
  const sinir = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  /* 1 — iletişim alanları (uret.py bunları statik de yazar; burada güncel değer basılır) */
  if (typeof KLINIK !== "undefined") {
    const yaz = (s, f) => $$(s).forEach(f);
    yaz("[data-tel]", a => a.href = KLINIK.telLink);
    yaz("[data-tel-metin]", a => a.textContent = KLINIK.tel);
    // WhatsApp: data-wa="hazır mesaj" (boşsa randevu mesajı); data-wa-paylas → konumu kişi seçerek gönder
    const waMesaj = t("Merhaba, Kolektif Kavaklıdere'den randevu almak istiyorum.", "Hello, I would like to book an appointment at Kolektif Kavaklıdere.");
    const konumMesaji = EN ? `${KLINIK.kisaAd} · ${KLINIK.adres} · Directly opposite the Egyptian Embassy.\nDirections: ${KLINIK.yolTarifi}\nGetting here and parking: ${KLINIK.site}/en/getting-here/` : `${KLINIK.kisaAd} · ${KLINIK.adres} · Mısır Büyükelçiliği'nin tam karşısı.\nYol tarifi: ${KLINIK.yolTarifi}\nUlaşım ve otopark: ${KLINIK.site}/ulasim/`;
    yaz("[data-wa]", a => { a.href = `https://wa.me/${KLINIK.whatsapp}?text=${encodeURIComponent(a.dataset.wa || waMesaj)}`; if (!("randevuAc" in a.dataset)) { a.target = "_blank"; a.rel = "noopener"; } });
    yaz("[data-wa-paylas]", a => { a.href = "https://wa.me/?text=" + encodeURIComponent(konumMesaji); a.target = "_blank"; a.rel = "noopener"; });
    yaz("[data-ig]", a => { a.href = "https://instagram.com/" + KLINIK.instagram; a.textContent = "@" + KLINIK.instagram; });
    yaz("[data-harita]", a => a.href = KLINIK.harita);
    yaz("[data-yol]", a => a.href = KLINIK.yolTarifi);
    yaz("[data-apple]", a => a.href = KLINIK.appleHarita);
    yaz("[data-yandex]", a => a.href = KLINIK.yandexHarita);
    yaz("[data-adres]", e => e.textContent = KLINIK.adres);
    yaz("[data-saat]", e => e.textContent = KLINIK.saatMetni);
    yaz("[data-saat-aralik]", e => e.textContent = KLINIK.saatAralik);
    yaz("[data-gun]", e => e.textContent = KLINIK.gunMetni);
    yaz("[data-ad]", e => e.textContent = KLINIK.ad);
    yaz("[data-editor]", e => e.textContent = KLINIK.editor);
    yaz("[data-guncelleme]", e => e.textContent = KLINIK.guncelleme);
    yaz("[data-oto-tel]", a => { const i = +a.dataset.otoTel; a.href = KLINIK.otopark.telLink[i]; a.textContent = KLINIK.otopark.tel[i]; });

    /* 2 — açık/kapalı */
    const d = klinikDurumu();
    $$("[data-durum]").forEach(el => {
      const saat = new Date().getHours(), selam = saat < 5 ? t("İyi geceler", "Hello") : saat < 12 ? t("Günaydın", "Good morning") : saat < 18 ? t("İyi günler", "Good afternoon") : t("İyi akşamlar", "Good evening");
      el.querySelector("span").textContent = (el.closest(".giris.tam") ? selam + " · " : "") + d.metin + (el.dataset.durum ? " · " + el.dataset.durum : "");
      el.classList.toggle("acik", d.acik);
    });
  }

  /* 3 — üst bar ve menü */
  const bar = $(".bar"), cubuk = $(".alt-cubuk"), ilerleme = $(".ilerleme");
  const btn = $(".menu-ac"), menu = $("#menu");
  btn?.addEventListener("click", () => {
    const acik = menu.classList.toggle("acik");
    btn.setAttribute("aria-expanded", acik);
    bar.classList.add("dolu");
  });
  menu?.addEventListener("click", e => { if (e.target.tagName === "A") { menu.classList.remove("acik"); btn.setAttribute("aria-expanded", false); } });
  const adres = location.pathname.replace(/index\.html$/, "");
  $$(".menu a").forEach(a => { const h = new URL(a.href).pathname; if (h !== "/" && !a.hash && adres.startsWith(h)) a.setAttribute("aria-current", "page"); });

  /* 4 — bölme */
  const kac = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  $$("[data-harf]").forEach(el => {                 // harf harf: okuyucu için düz metin gizli kopyada kalır
    const metin = el.textContent.trim(); let c = 0;
    const kelimeler = metin.split(" ").map(k => `<span class="harf-k">${[...k].map(h => `<span class="harf" style="--c:${c++}">${kac(h)}</span>`).join("")}</span>`);
    el.innerHTML = `<span class="gizli">${kac(metin)}</span><span aria-hidden="true">${kelimeler.join(" ")}</span>`;
  });
  $$("h2[data-r]:not([data-r='perde'])").forEach(el => {   // kelime kelime
    let w = 0;
    [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3) return;
      const parca = document.createElement("span"); parca.style.display = "contents";
      parca.innerHTML = n.textContent.split(/(\s+)/).map(k => k.trim() ? `<span class="k"><span style="--w:${w++}">${kac(k)}</span></span>` : k).join("");
      n.replaceWith(parca);
    });
    el.dataset.r = "kelime";
  });
  $$("[data-sira]").forEach(k => [...k.children].forEach((c, i) => { c.setAttribute("data-r", c.getAttribute("data-r") || ""); c.style.setProperty("--i", i % 6); }));

  /* 5a — belirme */
  if (sakin || !("IntersectionObserver" in window)) $$("[data-r]").forEach(e => e.classList.add("gor"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("gor"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    $$("[data-r]").forEach(e => io.observe(e));
  }

  /* 5b — şerit: kendi hızında akar, kaydırma hızıyla hızlanır */
  const seritler = $$(".serit-ic").map(el => { el.innerHTML += el.innerHTML; return { el, x: 0 }; });
  let hiz = 0, onceki = scrollY;
  let seritGorunur = true;
  const ak = () => {
      if (!seritGorunur) return;
      const fark = scrollY - onceki; onceki = scrollY;
      hiz += (Math.min(Math.abs(fark), 80) * .06 - hiz) * .1;
      seritler.forEach(s => {
        const w = s.el.scrollWidth / 2;
        s.x -= .45 + hiz * 2.4;
        if (s.x <= -w) s.x += w;
        s.el.style.transform = `translate3d(${s.x}px,0,0)`;
      });
      requestAnimationFrame(ak);
  };
  if (!sakin && seritler.length) {
    if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => {
      const once = seritGorunur; seritGorunur = e.isIntersecting;
      if (!once && seritGorunur) requestAnimationFrame(ak);
    })).observe(seritler[0].el.parentElement);
    requestAnimationFrame(ak);
  }

  /* 5c — galeri: sayfayı kilitlemeyen yatay şerit; oklar bir ekran kaydırır */
  const galeri = $(".galeri"), ray = galeri && $(".galeri-ray", galeri);
  $$("[data-galeri]").forEach(b => b.addEventListener("click", () => ray.scrollBy({ left: +b.dataset.galeri * ray.clientWidth * .8, behavior: sakin ? "auto" : "smooth" })));

  /* 5d — mıknatıs düğmeler (fare kullananlarda) */
  if (!sakin && matchMedia("(pointer: fine)").matches) $$(".miknatis").forEach(b => {
    b.addEventListener("mousemove", e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    b.addEventListener("mouseleave", () => b.style.transform = "");
  });

  /* 5e — kaydırmaya bağlı her şey tek karede */
  const yol = $(".yol");
  const paralaks = $$("[data-paralaks]");
  const aydin = sakin ? [] : $$("[data-aydinlan]").map(el => {   // büyük cümle: kaydırdıkça kelime kelime aydınlanır
    [...el.childNodes].forEach(function bol(n) {
      if (n.nodeType === 1) return [...n.childNodes].forEach(bol);
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(k => { if (!k.trim()) return f.append(k); const s = document.createElement("span"); s.className = "w"; s.textContent = k; f.append(s); });
      n.replaceWith(f);
    });
    return { el, w: $$(".w", el) };
  });
  const basliklar = $$(".metin h2[id]"), toc = $$(".icindekiler a");
  let son = scrollY, kare = false;

  function hareket() {
    const y = scrollY, h = innerHeight;
    if (yol) {
      const r = yol.getBoundingClientRect();
      yol.style.setProperty("--p", sinir((h * .62 - r.top) / r.height));
    }
    paralaks.forEach(e => {
      const r = e.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      e.style.transform = `translate3d(0,${((r.top + r.height / 2 - h / 2) / h) * parseFloat(e.dataset.paralaks) * -100}px,0)`;
    });
    aydin.forEach(({ el, w }) => {
      const r = el.getBoundingClientRect(), p = (h * .92 - r.top) / (r.height * .6 + h * .3);
      w.forEach((s, k) => s.classList.toggle("yan", k / w.length < p));
    });
    if (toc.length) {
      let a = 0; basliklar.forEach((b, k) => { if (b.getBoundingClientRect().top < 160) a = k; });
      toc.forEach((t, k) => t.classList.toggle("yan", k === a));
    }
  }

  const kaydir = () => {
    kare = false;
    const y = scrollY, asagi = y > son + 4, yukari = y < son - 4;
    bar.classList.toggle("dolu", y > 40);
    if (!menu?.classList.contains("acik")) {
      if (asagi && y > 400) bar.classList.add("sakla");
      else if (yukari || y < 400) bar.classList.remove("sakla");
    }
    if (cubuk) cubuk.classList.toggle("gor", y > innerHeight * .7 && (innerHeight + y) < document.body.scrollHeight - 320);
    if (ilerleme) {
      const r = $(".metin").getBoundingClientRect();
      ilerleme.style.transform = `scaleX(${sinir(-r.top / (r.height - innerHeight * .6))})`;
    }
    son = y;
    if (!sakin) hareket();
  };
  addEventListener("scroll", () => { if (!kare) { kare = true; requestAnimationFrame(kaydir); } }, { passive: true });
  kaydir();

  /* 6 — ulaşım krokisi: seçilen rota öne çıkar, açıklaması yanda değişir; [data-goster] düğmeleri krokiye götürür */
  const kroki = $(".kroki");
  if (kroki) {
    const sekmeler = $$("[role=tab]", kroki), paneller = $$("[role=tabpanel]", kroki);
    const sec = (ad, odak) => {
      kroki.dataset.secili = ad;
      sekmeler.forEach(s => { const bu = s.dataset.sekme === ad; s.setAttribute("aria-selected", bu); s.tabIndex = bu ? 0 : -1; if (bu && odak) s.focus(); });
      paneller.forEach(p => p.hidden = p.dataset.panel !== ad);
    };
    sekmeler.forEach((s, i) => {
      s.addEventListener("click", () => sec(s.dataset.sekme));
      s.addEventListener("keydown", e => {
        const yon = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (yon) { e.preventDefault(); sec(sekmeler[(i + yon + sekmeler.length) % sekmeler.length].dataset.sekme, true); }
      });
    });
    $$("[data-goster]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault(); sec(a.dataset.goster);
      kroki.scrollIntoView({ behavior: sakin ? "auto" : "smooth", block: "start" });
    }));
    sec(kroki.dataset.secili || sekmeler[0].dataset.sekme);
  }

  /* 6b — konumu paylaş: telefonda paylaşım menüsü açılır; olmazsa adres + bağlantı panoya kopyalanır */
  $$("[data-paylas]").forEach(b => b.addEventListener("click", async () => {
    const K = typeof KLINIK !== "undefined" ? KLINIK : null;
    const url = (K ? K.site : location.origin) + t("/ulasim/", "/en/getting-here/");
    const metin = K ? `${K.kisaAd} · ${K.adres} · ${t("Mısır Büyükelçiliği'nin karşısı. Yol tarifi", "Opposite the Egyptian Embassy. Directions")}: ${K.yolTarifi}` : document.title;
    const ilk = b.textContent;
    try {
      if (navigator.share) { await navigator.share({ title: K ? K.kisaAd : document.title, text: metin, url }); return; }
      await navigator.clipboard.writeText(metin + "\n" + url);
      b.textContent = t("Kopyalandı", "Copied");
    } catch (_) { if (!navigator.share) b.textContent = t("Kopyalanamadı", "Could not copy"); }
    setTimeout(() => b.textContent = ilk, 2200);
  }));

  /* 7 — canlı harita yalnız istenince yüklenir (site çerez kullanmaz; Google'ınki tıklamadan sonra devreye girer) */
  $$("[data-canli-harita]").forEach(k => $("button", k).addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = k.dataset.canliHarita; f.title = t("Kolektif Kavaklıdere — Google Haritalar", "Kolektif Kavaklıdere on Google Maps"); f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true;
    k.replaceChildren(f); k.classList.add("yuklu");
  }));

  /* 8 — sabah görüntüleri: yalnız ekrandayken oynar; hareket istemeyende kapak karesi kalır */
  const klipler = $$(".sabah-dizi video"), durdur = $("[data-durdur]");
  if (klipler.length && !sakin && "IntersectionObserver" in window) {
    let dur = false; const gorunen = new Set();
    const oyna = v => { v.muted = true; v.play().catch(() => {}); };
    const vio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { gorunen.add(v); if (!dur) oyna(v); } else { gorunen.delete(v); v.pause(); }
    }), { threshold: .25 });
    klipler.forEach(v => vio.observe(v));
    durdur.hidden = false;
    durdur.addEventListener("click", () => {
      dur = !dur; durdur.textContent = dur ? t("Görüntüleri oynat", "Play videos") : t("Görüntüleri durdur", "Pause videos");
      gorunen.forEach(v => dur ? v.pause() : oyna(v));
    });
  }

  /* 9 — randevu penceresi: bütün "Randevu al" düğmeleri ve /#randevu adresi bunu açar.
     Doldurulan bilgiler kliniğin WhatsApp hattına (KLINIK.whatsapp) hazır mesaj olur; ziyaretçi WhatsApp'ta "gönder"e basınca düşer.
     Hiçbir şey saklanmaz, adres çubuğuna yazılmaz, sunucuya gönderilmez. JS yoksa düğmeler düz WhatsApp bağlantısı olarak çalışır. */
  const acanlar = $$("[data-randevu-ac]");
  if (typeof KLINIK !== "undefined" && "HTMLDialogElement" in window) {
    const AY = t(["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
      ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]);
    const KONU = t(["Kontrol ve diş temizliği", "Acil muayene", "Dolgu ya da kanal tedavisi", "İmplant, eksik diş", "Şeffaf plak ya da diş teli", "Gülüş tasarımı", "Çocuğum için", "Emin değilim, muayene"],
      ["Check-up and cleaning", "Urgent visit", "Filling or root canal", "Implant, missing tooth", "Clear aligners or braces", "Smile design", "For my child", "Not sure, examination"]);
    const ACIL = KONU[1];
    const VAKIT = t([["Sabah", "09.00 – 12.00", 12], ["Öğle", "12.00 – 14.00", 14], ["Öğleden sonra", "14.00 – 18.00", 18], ["Akşam", "18.00 – 22.00", 22]],
      [["Morning", "09:00 – 12:00", 12], ["Midday", "12:00 – 14:00", 14], ["Afternoon", "14:00 – 18:00", 18], ["Evening", "18:00 – 22:00", 22]]);
    const sec = (ad, deger, yazi, ek = "") => `<label><input type="radio" name="${ad}" value="${deger}"${ek}><span>${yazi}</span></label>`;
    let pencere;

    const kur = () => {
      pencere = document.createElement("dialog");
      pencere.className = "pencere"; pencere.setAttribute("aria-labelledby", "rv-baslik");
      pencere.innerHTML = `<form class="randevu-form" novalidate>
        <header><h2 id="rv-baslik">${t("Randevu al", "Book an appointment")}</h2><button type="button" class="kapat" aria-label="${t("Pencereyi kapat", "Close")}">×</button></header>
        <div class="pencere-ic">
          <fieldset><legend>${t("Hangi konuda görüşelim?", "What would you like to see us about?")}</legend><div class="secim">${KONU.map(k => sec("konu", k, k)).join("")}</div><p class="acil-not" hidden>${t("Bugün gelmek isterseniz aramanız daha hızlı olur:", "If you would like to come today, calling is faster:")} <a href="${KLINIK.telLink}">${KLINIK.tel}</a></p></fieldset>
          <fieldset><legend>${t("Hangi gün uygun?", "Which day suits you?")}</legend><div class="secim" data-gunler></div></fieldset>
          <fieldset><legend>${t("Hangi saatler?", "What time of day?")}</legend><div class="secim">${VAKIT.map(([a, b]) => sec("vakit", `${a} (${b})`, `${a} <small>${b.replace(/[.:]00/g, "")}</small>`)).join("")}${sec("vakit", t("Fark etmez", "Any time"), t("Fark etmez", "Any time"))}</div></fieldset>
          <div class="alan"><label for="rv-ad">${t("Adınız soyadınız", "Your full name")}</label><input id="rv-ad" name="ad" type="text" autocomplete="name" autocapitalize="words" maxlength="80" required aria-describedby="rv-uyari"></div>
          <fieldset><legend>${t("Kolektif'e daha önce geldiniz mi?", "Have you been to Kolektif before?")}</legend><div class="secim">${[t("İlk gelişim", "First visit"), t("Daha önce geldim", "I have been before")].map(x => sec("gelis", x, x)).join("")}</div></fieldset>
          <div class="alan"><label for="rv-not">${t("Eklemek istedikleriniz", "Anything to add?")}</label><textarea id="rv-not" name="not" rows="2" maxlength="300" aria-describedby="rv-not-ip"></textarea><small id="rv-not-ip">${t("İsteğe bağlı. Sağlık bilgisi yazmanız gerekmez, onu klinikte konuşuruz.", "Optional. There is no need to share health details here; we will talk about them at the clinic.")}</small></div>
        </div>
        <div class="pencere-alt">
          <p id="rv-uyari" class="rv-uyari" role="alert"></p>
          <p class="son-adim">${t("Son adım: WhatsApp açılınca <b>gönder</b> tuşuna basın.", "Last step: when WhatsApp opens, press <b>send</b>.")}</p>
          <div class="eylem"><button class="dugme" type="submit">${t("WhatsApp'ta aç", "Open in WhatsApp")}</button><a class="dugme bos" href="${KLINIK.telLink}">${t("Arayın", "Call us")}</a></div>
          <p class="kucuk">${t('Bu pencere bilgilerinizi kaydetmez; mesajınız kliniğimize siz gönderince ulaşır. <a href="/kvkk/">Kişisel verileriniz</a>', 'This window does not store your details; your message reaches us only when you send it. <a href="/en/privacy/">Your personal data</a>')}</p>
        </div>
        <div class="pencere-son" hidden>
          <h3 tabindex="-1">${t("Mesajınız WhatsApp'ta hazır.", "Your message is ready in WhatsApp.")}</h3>
          <p>${t("Orada <b>gönder</b> tuşuna bastığınızda randevu isteğiniz kliniğimize ulaşır. Saatinizi size yazarak kesinleştiririz.", "Once you press <b>send</b> there, your request reaches the clinic. We will write back to confirm your time.")}</p>
          <p class="balon" data-mesaj></p>
          <div class="eylem"><a class="dugme" data-yeniden target="_blank" rel="noopener">${t("WhatsApp'ı yeniden aç", "Open WhatsApp again")}</a><button type="button" class="dugme bos" data-kopya>${t("Mesajı kopyala", "Copy message")}</button><button type="button" class="dugme bos" data-geri>${t("Düzenle", "Edit")}</button></div>
          <p class="kucuk">${t("WhatsApp açılmadıysa bizi arayın:", "If WhatsApp did not open, please call us:")} <a href="${KLINIK.telLink}">${KLINIK.tel}</a></p>
        </div>
      </form>`;
      document.body.append(pencere);
      const f = $("form", pencere), uyari = $(".rv-uyari", pencere), son = $(".pencere-son", pencere);
      const al = ad => f.querySelector(`[name=${ad}]:checked`)?.value || "";
      const govde = goster => { [".pencere-ic", ".pencere-alt"].forEach(s => $(s, f).hidden = goster); son.hidden = !goster; };

      const gunYaz = () => {                       // açık günler; pazar ve 1 Ocak atlanır
        const simdi = new Date(), gunler = [];
        for (let i = 0; gunler.length < 6 && i < 14; i++) {
          const g = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i), s = KLINIK.saatler[g.getDay()];
          if (!s || (g.getMonth() === 0 && g.getDate() === 1) || (i === 0 && simdi.getHours() >= s[1] - 2)) continue;
          const tarih = `${g.getDate()} ${AY[g.getMonth()]}`, gun = GUNLER[g.getDay()];
          gunler.push(sec("gun", `${tarih} ${gun}`, `${i === 0 ? t("Bugün", "Today") : i === 1 ? t("Yarın", "Tomorrow") : gun} <small>${tarih}</small>`, i === 0 ? ' data-bugun="1"' : ""));
        }
        $("[data-gunler]", f).innerHTML = gunler.join("") + sec("gun", t("Başka bir gün, birlikte belirleyelim", "Another day, let us arrange it together"), t("Başka bir gün", "Another day"));
      };
      const vakitYenile = () => {
        const bugun = f.querySelector("[name=gun]:checked")?.dataset.bugun, saat = new Date().getHours();
        $$("[name=vakit]", f).forEach((v, i) => { v.disabled = !!bugun && !!VAKIT[i] && saat >= VAKIT[i][2] - 1; if (v.disabled) v.checked = false; });
      };
      pencere.hazirla = konu => {
        gunYaz(); vakitYenile(); govde(false); uyari.textContent = "";
        const k = konu && $$("[name=konu]", f).find(x => x.value === konu); if (k) k.checked = true; $(".acil-not", f).hidden = al("konu") !== ACIL;
      };
      const mesaj = () => {
        const not = f.elements.not.value.trim();
        return [t("Merhaba, Kolektif Kavaklıdere'den randevu almak istiyorum.", "Hello, I would like to book an appointment at Kolektif Kavaklıdere."), "",
          `${t("Ad soyad", "Name")}: ${f.elements.ad.value.trim()}`, `${t("Konu", "Reason")}: ${al("konu")}`, `${t("Gün", "Day")}: ${al("gun")}`, `${t("Saat", "Time")}: ${al("vakit")}`,
          al("gelis"), not && `${t("Not", "Note")}: ${not}`].filter((x, i) => x || i === 1).join("\n");
      };
      f.addEventListener("change", e => { if (e.target.name === "gun") vakitYenile(); $(".acil-not", f).hidden = al("konu") !== ACIL; uyari.textContent = ""; });
      f.addEventListener("submit", e => {
        e.preventDefault();
        const eksik = [["konu", t("Konuyu seçin.", "Please choose a reason.")], ["gun", t("Size uygun günü seçin.", "Please choose a day.")], ["vakit", t("Size uygun saat aralığını seçin.", "Please choose a time of day.")]].find(([ad]) => !al(ad));
        const adBos = f.elements.ad.value.trim().length < 2;
        f.elements.ad.setAttribute("aria-invalid", !eksik && adBos);
        if (eksik || adBos) {
          uyari.textContent = eksik ? eksik[1] : t("Adınızı ve soyadınızı yazın.", "Please enter your full name.");
          const hedef = eksik ? f.querySelector(`[name=${eksik[0]}]:not(:disabled)`) : f.elements.ad;
          hedef.focus({ preventScroll: true }); hedef.closest("fieldset, .alan").scrollIntoView({ block: "center", behavior: sakin ? "auto" : "smooth" });
          return;
        }
        const m = mesaj(), url = `https://wa.me/${KLINIK.whatsapp}?text=${encodeURIComponent(m)}`;
        $("[data-mesaj]", f).textContent = m; $("[data-yeniden]", f).href = url;
        const w = window.open(url, "_blank"); if (w) w.opener = null; else location.href = url;   // uygulama içi tarayıcılar yeni sekmeyi engellerse aynı sekmede aç
        govde(true); $("h3", son).focus();
      });
      $("[data-geri]", f).addEventListener("click", () => govde(false));
      $("[data-kopya]", f).addEventListener("click", async e => {
        const b = e.currentTarget;
        try { await navigator.clipboard.writeText($("[data-mesaj]", f).textContent); b.textContent = t("Kopyalandı", "Copied"); } catch (_) { b.textContent = t("Kopyalanamadı", "Could not copy"); }
        setTimeout(() => b.textContent = t("Mesajı kopyala", "Copy message"), 2200);
      });
      $(".kapat", f).addEventListener("click", () => pencere.close());
      pencere.addEventListener("click", e => { if (e.target === pencere) pencere.close(); });
      pencere.addEventListener("close", () => { document.documentElement.classList.remove("pencere-acik"); if (location.hash === "#randevu") history.replaceState(null, "", location.pathname); });
    };
    const ac = konu => {
      if (!pencere) kur();
      if (pencere.open) return;
      pencere.hazirla(konu); pencere.showModal(); document.documentElement.classList.add("pencere-acik");
      $(".pencere-ic", pencere).scrollTop = 0;
    };
    acanlar.forEach(a => { a.setAttribute("aria-haspopup", "dialog"); a.addEventListener("click", e => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault(); menu?.classList.remove("acik"); btn?.setAttribute("aria-expanded", false); ac(a.dataset.randevuAc);
    }); });
    const adresten = () => { if (location.hash === "#randevu") ac(); };
    addEventListener("hashchange", adresten); adresten();
  }

  /* 10 — blog: yazılarda arama ve konu seçimi (sayfadaki kartlar süzülür; ağ isteği yok) */
  const ara = $("form[data-ara]");
  if (ara) {
    const duz = s => s.toLocaleLowerCase("tr").replace(/[çğıöşüâî]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i" }[c]));
    const kartlar = $$(".yazi-kart").map(el => ({ el, m: duz(el.textContent + " " + (el.dataset.ara || "")), kat: el.dataset.kat }));
    const kutu = $("input", ara), sonuc = $(".ara-sonuc", ara), katlar = $$("button[data-kat]", ara);
    let kat = "";
    const suz = () => {
      const k = duz(kutu.value).split(/\s+/).filter(Boolean); let n = 0;
      kartlar.forEach(c => { const g = (!kat || c.kat === kat) && k.every(x => c.m.includes(x)); c.el.hidden = !g; if (g) { n++; c.el.classList.add("gor"); } });
      sonuc.textContent = !k.length && !kat ? "" : n ? `${n} yazı` : "Bu konuda henüz yazımız yok. Sorunuzu bize WhatsApp'tan yazabilirsiniz.";
    };
    kutu.addEventListener("input", suz);
    katlar.forEach(b => b.addEventListener("click", () => { kat = b.dataset.kat; katlar.forEach(x => x.setAttribute("aria-pressed", x === b)); suz(); }));
  }
})();
