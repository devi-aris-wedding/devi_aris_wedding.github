/* ===== DATA: ubah di sini ===== */
const CFG = {
  couple: "Devi & Aris",
  events: [
    { t:"Akad Nikah", i:"💍", at:"2027-01-11T08:00:00+07:00", venue:"Kediaman Mempelai Wanita",
      addr:"Lingk. VII, Tanah Lapang, Bukit Kubu, Pekan Besitang",
      map:"https://maps.google.com/?q=Bukit+Kubu+Pekan+Besitang" },
    { t:"Resepsi Pernikahan", i:"🥂", at:"2027-01-11T10:00:00+07:00", venue:"Kediaman Mempelai Wanita",
      addr:"Lingk. VII, Tanah Lapang, Bukit Kubu, Pekan Besitang",
      map:"https://maps.google.com/?q=Bukit+Kubu+Pekan+Besitang" }
  ],
  story: [
    ["Awal Pertemuan","Dengan izin Allah, dua insan dipertemukan dan saling mengenal hingga tumbuh rasa nyaman dan saling percaya."],
    ["Menuju Pernikahan","Kami memutuskan melangkah ke jenjang yang lebih serius dengan restu dan doa dari kedua keluarga."],
    ["Akad Cinta","Kami berharap rumah tangga kami sakinah, mawaddah, warahmah, dan till Jannah, sehidup sesurga."]
  ],
  gifts: [
    { bank:"BNI", name:"Aris Munandar", no:"0644616574" }
  ]
};

/* ===== Helper ===== */
const $ = s => document.querySelector(s);
const TZ = "Asia/Jakarta";
const fd = d => new Date(d).toLocaleDateString("id-ID", { weekday:"long", day:"numeric", month:"long", year:"numeric", timeZone:TZ });
const ft = d => new Date(d).toLocaleTimeString("id-ID", { hour:"2-digit", minute:"2-digit", timeZone:TZ }).replace(":", ".");
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

/* ===== Isi otomatis dari CFG ===== */
document.querySelectorAll("[data-couple]").forEach(e => e.textContent = CFG.couple);
const first = CFG.events[0];
$("#coverDate").textContent = fd(first.at);
$("#heroDate").textContent = fd(first.at);

// Nama tamu dari ?to=nama
const guest = new URLSearchParams(location.search).get("to");
if (guest) $("#guest").textContent = guest.slice(0, 60);

CFG.events.forEach(e => {
  const c = el("article", "card floral-card"); const fl = el("img", "card-fl"); fl.src = "floral-corner.svg"; fl.alt = ""; fl.setAttribute("aria-hidden", "true"); c.append(fl);
  c.append(el("div", "ic", e.i), el("h3", "", e.t),
    el("p", "", fd(e.at)), el("p", "", ft(e.at) + " WIB - Selesai"),
    el("p", "v", e.venue), el("p", "", e.addr));
  const a = el("a", "btn sm", "Petunjuk Lokasi");
  a.href = e.map; a.target = "_blank"; a.rel = "noopener noreferrer";
  c.append(a); $("#events").append(c);
});

CFG.story.forEach(([h, p]) => { const s = el("div", "st"); s.append(el("h3", "", h), el("p", "", p)); $("#story").append(s); });

/* ===== Hitung mundur ===== */
const pad = n => String(n).padStart(2, "0");
function tick() {
  let ms = Math.max(0, new Date(first.at) - Date.now());
  $("#d").textContent = pad(Math.floor(ms / 864e5));
  $("#h").textContent = pad(Math.floor(ms / 36e5) % 24);
  $("#m").textContent = pad(Math.floor(ms / 6e4) % 60);
  $("#s").textContent = pad(Math.floor(ms / 1e3) % 60);
}
tick(); setInterval(tick, 1000);

/* ===== Salin nomor rekening ===== */
CFG.gifts.forEach(g => {
  const c = el("article", "card floral-card"); const fl = el("img", "card-fl"); fl.src = "floral-corner.svg"; fl.alt = ""; fl.setAttribute("aria-hidden", "true"); c.append(fl); c.style.marginTop = "0";
  const b = el("button", "btn sm", "Salin");
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(g.no); }
    catch (_) { const t = el("textarea"); t.value = g.no; document.body.append(t); t.select(); try { document.execCommand("copy"); } catch (_) {} t.remove(); }
    b.textContent = "Tersalin ✓"; setTimeout(() => b.textContent = "Salin", 1800);
  };
  c.append(el("p", "bk", g.bank), el("p", "", g.name), el("p", "no", g.no), b);
  $("#gifts").append(c);
});

/* ===== RSVP & ucapan (localStorage, per perangkat) ===== */
const KEY = "undangan_devi_aris_v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { return []; } };
const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} };
function render() {
  const list = load(), wl = $("#wl");
  $("#nH").textContent = list.filter(x => x.status === "Hadir").length;
  $("#nT").textContent = list.filter(x => x.status === "Tidak Hadir").length;
  $("#nR").textContent = list.filter(x => x.status === "Masih Ragu").length;
  wl.replaceChildren();
  if (!list.length) { wl.append(el("p", "empty", "Belum ada ucapan. Jadilah yang pertama mengirim doa.")); return; }
  list.forEach(x => {
    const w = el("article", "w"), t = el("div", "t");
    t.append(el("strong", "", x.nama), el("span", "b", x.status));
    w.append(t, el("p", "", "“" + x.pesan + "”"), el("small", "", x.waktu));
    wl.append(w);
  });
}
if (guest) $("#nama").value = guest.slice(0, 60);
$("#rsvp").addEventListener("submit", e => {
  e.preventDefault();
  const nama = $("#nama").value.trim(), pesan = $("#pesan").value.trim();
  if (nama.length < 2 || pesan.length < 2) { $("#err").textContent = "Isi nama dan pesan, minimal 2 karakter."; return; }
  $("#err").textContent = "";
  const d = load();
  d.unshift({ nama, status: $("#stat").value, pesan, waktu: new Date().toLocaleString("id-ID", { day:"2-digit", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit" }) });
  save(d); render(); $("#pesan").value = "";
});
render();

/* ===== Buka undangan, kelopak, musik ===== */
function petals() {
  const box = $("#petals");
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("i");
    p.style.cssText = `left:${Math.random() * 100}%;animation-duration:${9 + Math.random() * 9}s;animation-delay:${-Math.random() * 12}s;transform:scale(${0.6 + Math.random() * 0.8})`;
    box.append(p);
  }
}
const bgm = $("#bgm");
let on = false;
function music(play) {
  if (play) {
    bgm.volume = 0.7;
    bgm.play().then(() => { on = true; $("#mus").classList.add("on"); }).catch(() => { on = false; });
  } else {
    bgm.pause(); on = false; $("#mus").classList.remove("on");
  }
}
$("#mus").onclick = () => music(!on);
$("#up").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
$("#openBtn").onclick = () => {
  $("#cover").classList.add("gone"); document.body.classList.remove("locked");
  window.scrollTo(0, 0); music(true);
};
petals();
