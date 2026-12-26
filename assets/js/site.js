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
  const sinir = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  /* 1 — iletişim alanları (uret.py bunları statik de yazar; burada güncel değer basılır) */
  if (typeof KLINIK !== "undefined") {
    const yaz = (s, f) => $$(s).forEach(f);
    yaz("[data-tel]", a => a.href = KLINIK.telLink);
    yaz("[data-tel-metin]", a => a.textContent = KLINIK.tel);
    // WhatsApp: data-wa="hazır mesaj" (boşsa randevu mesajı); data-wa-paylas → konumu kişi seçerek gönder
    const waMesaj = "Merhaba, Kolektif Kavaklıdere'den randevu almak istiyorum.";
    const konumMesaji = `${KLINIK.kisaAd} · ${KLINIK.adres} · Mısır Büyükelçiliği'nin tam karşısı.\nYol tarifi: ${KLINIK.yolTarifi}\nUlaşım ve otopark: ${KLINIK.site}/ulasim/`;
    yaz("[data-wa]", a => { a.href = `https://wa.me/${KLINIK.whatsapp}?text=${encodeURIComponent(a.dataset.wa || waMesaj)}`; a.target = "_blank"; a.rel = "noopener"; });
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
      const saat = new Date().getHours(), selam = saat < 5 ? "İyi geceler" : saat < 12 ? "Günaydın" : saat < 18 ? "İyi günler" : "İyi akşamlar";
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
    const rf = $("[data-randevu]")?.getBoundingClientRect(), formda = rf && rf.top < innerHeight * .75 && rf.bottom > innerHeight * .4;
    if (cubuk) cubuk.classList.toggle("gor", !formda && y > innerHeight * .7 && (innerHeight + y) < document.body.scrollHeight - 320);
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
    const url = (K ? K.site : location.origin) + "/ulasim/";
    const metin = K ? `${K.kisaAd} · ${K.adres} · Mısır Büyükelçiliği'nin karşısı. Yol tarifi: ${K.yolTarifi}` : document.title;
    const ilk = b.textContent;
    try {
      if (navigator.share) { await navigator.share({ title: K ? K.kisaAd : document.title, text: metin, url }); return; }
      await navigator.clipboard.writeText(metin + "\n" + url);
      b.textContent = "Kopyalandı";
    } catch (_) { if (!navigator.share) b.textContent = "Kopyalanamadı"; }
    setTimeout(() => b.textContent = ilk, 2200);
  }));

  /* 7 — canlı harita yalnız istenince yüklenir (site çerez kullanmaz; Google'ınki tıklamadan sonra devreye girer) */
  $$("[data-canli-harita]").forEach(k => $("button", k).addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = k.dataset.canliHarita; f.title = "Kolektif Kavaklıdere — Google Haritalar"; f.loading = "lazy";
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
      dur = !dur; durdur.textContent = dur ? "Görüntüleri oynat" : "Görüntüleri durdur";
      gorunen.forEach(v => dur ? v.pause() : oyna(v));
    });
  }

  /* 9 — randevu hazırlayıcı: seçimlerden WhatsApp mesajı kurar; hiçbir şey saklanmaz ve gönderilmez */
  const form = $("[data-randevu]");
  if (form && typeof KLINIK !== "undefined") {
    const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const simdi = new Date(), gunler = [];
    for (let i = 0; gunler.length < 6 && i < 14; i++) {
      const g = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i), s = KLINIK.saatler[g.getDay()];
      if (!s || (g.getMonth() === 0 && g.getDate() === 1) || (i === 0 && simdi.getHours() >= s[1] - 2)) continue;
      const tarih = `${g.getDate()} ${AY[g.getMonth()]}`, ad = i === 0 ? "Bugün" : i === 1 ? "Yarın" : GUNLER[g.getDay()];
      gunler.push(`<label><input type="radio" name="gun" value="${tarih} ${GUNLER[g.getDay()]}" data-bugun="${i === 0 ? 1 : ""}"${gunler.length ? "" : " checked"}><span>${ad} <small>${tarih}</small></span></label>`);
    }
    $("[data-gunler] .secim", form).innerHTML = gunler.join("");
    const bitis = [12, 14, 18, 22], vakitler = $$("[name=vakit]", form);
    const yenile = () => {
      const bugun = $("[name=gun]:checked", form)?.dataset.bugun;
      vakitler.forEach((v, i) => { v.disabled = !!bugun && simdi.getHours() >= bitis[i] - 1; });
      if ($("[name=vakit]:checked", form)?.disabled) vakitler.find(v => !v.disabled).checked = true;
      const al = ad => $(`[name=${ad}]:checked`, form).value;
      const m = `Merhaba, ${al("konu")} için randevu almak istiyorum. Benim için uygun zaman: ${al("gun")}, ${al("vakit")}.`;
      $("[data-mesaj]", form).textContent = m;
      $("[data-gonder]", form).href = `https://wa.me/${KLINIK.whatsapp}?text=${encodeURIComponent(m)}`;
    };
    form.addEventListener("change", yenile); yenile();
  }
})();
