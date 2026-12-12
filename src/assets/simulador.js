// Casa Carnieri · simulador de obra na parede.
// Tudo acontece no navegador: a foto enviada vira um endereço local (blob:) e nunca sai do aparelho.
(function () {
  var dadosEl = document.getElementById("sim-dados");
  var palco = document.getElementById("sim-palco");
  if (!dadosEl || !palco) return;
  var D = JSON.parse(dadosEl.textContent);
  var $ = function (id) { return document.getElementById(id); };
  var fundo = $("sim-fundo"), obraEl = $("sim-obra"), img = $("sim-img"), passeEl = obraEl.querySelector(".sim__passe");
  var regua = $("sim-regua"), reguaLeg = $("sim-regua-leg"), info = $("sim-info");

  // ---------- ambientes desenhados (viewBox 1600 × 1000, chão em y = 880) ----------
  var CORES = [["#ebe7df", "Branco gelo"], ["#ddd4c4", "Areia"], ["#c4c2bc", "Cinza claro"], ["#7f8873", "Verde oliva"], ["#b07a5f", "Terracota"], ["#46484a", "Grafite"]];
  var CENAS = {
    sala: { u: 4, topo: 85, nome: "sala com sofá de 220 cm" },
    quarto: { u: 4, topo: 120, nome: "quarto com cama de 160 cm" },
    hall: { u: 4, topo: 80, nome: "hall com aparador de 140 cm" },
    lobby: { u: 2.5, topo: 0, nome: "lobby com pé-direito de 3,5 m e pessoa de 1,72 m" }
  };
  function svgCena(id, cor) {
    var escuro = cor === "#46484a" || cor === "#7f8873" || cor === "#b07a5f";
    var luz = escuro ? 0.10 : 0.35;
    var p = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">',
      '<defs><linearGradient id="lz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="' + luz + '"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".10"/></linearGradient>',
      '<linearGradient id="ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a88a69"/><stop offset="1" stop-color="#8a6d50"/></linearGradient>',
      '<radialGradient id="sb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>',
      '<rect width="1600" height="880" fill="' + cor + '"/><rect width="1600" height="880" fill="url(#lz)"/>',
      '<rect y="880" width="1600" height="120" fill="url(#ch)"/><rect y="862" width="1600" height="18" fill="#f3f1ec"/><rect y="878" width="1600" height="3" fill="#000" opacity=".08"/>'];
    if (id === "sala") p.push(
      '<ellipse cx="800" cy="884" rx="520" ry="26" fill="url(#sb)"/>',
      '<rect x="380" y="540" width="840" height="170" rx="22" fill="#6e6a64"/>',
      '<rect x="360" y="640" width="880" height="200" rx="18" fill="#7a766f"/>',
      '<rect x="400" y="660" width="395" height="70" rx="14" fill="#86827b"/><rect x="805" y="660" width="395" height="70" rx="14" fill="#86827b"/>',
      '<rect x="330" y="610" width="80" height="230" rx="20" fill="#706c66"/><rect x="1190" y="610" width="80" height="230" rx="20" fill="#706c66"/>',
      '<rect x="430" y="585" width="150" height="110" rx="20" fill="#e9e4da" transform="rotate(-8 505 640)"/><rect x="1030" y="590" width="140" height="105" rx="20" fill="#c9b9a3" transform="rotate(7 1100 642)"/>',
      '<rect x="380" y="840" width="12" height="40" fill="#3a3632"/><rect x="1208" y="840" width="12" height="40" fill="#3a3632"/>',
      '<ellipse cx="1390" cy="884" rx="90" ry="12" fill="url(#sb)"/><rect x="1330" y="700" width="120" height="180" fill="#5b4a3a"/><rect x="1322" y="692" width="136" height="12" fill="#4b3d30"/>',
      '<path d="M1360 692 L1372 560 L1408 560 L1420 692 Z" fill="#d9d1c3"/><rect x="1386" y="470" width="8" height="92" fill="#2f2b27"/><path d="M1340 470 L1440 470 L1415 400 L1365 400 Z" fill="#efe9de"/>',
      '<ellipse cx="200" cy="884" rx="80" ry="12" fill="url(#sb)"/><path d="M160 880 L170 790 L230 790 L240 880 Z" fill="#cfc6b8"/><path d="M200 790 C150 700 120 640 140 560 C175 640 190 700 200 790 C205 690 230 600 280 560 C260 650 230 720 200 790 Z" fill="#5e6b4f"/>');
    if (id === "quarto") p.push(
      '<ellipse cx="800" cy="890" rx="420" ry="24" fill="url(#sb)"/>',
      '<rect x="470" y="400" width="660" height="480" rx="10" fill="#8f8577"/>',
      '<rect x="480" y="660" width="640" height="220" rx="8" fill="#eeebe5"/><rect x="480" y="720" width="640" height="160" fill="#d8cfc1"/>',
      '<rect x="520" y="610" width="250" height="90" rx="22" fill="#f6f4ef"/><rect x="830" y="610" width="250" height="90" rx="22" fill="#f6f4ef"/>',
      '<rect x="250" y="660" width="200" height="220" fill="#6d5a47"/><rect x="1150" y="660" width="200" height="220" fill="#6d5a47"/>',
      '<rect x="300" y="560" width="10" height="100" fill="#2f2b27"/><path d="M265 560 L345 560 L330 500 L280 500 Z" fill="#efe9de"/>',
      '<rect x="1290" y="560" width="10" height="100" fill="#2f2b27"/><path d="M1255 560 L1335 560 L1320 500 L1270 500 Z" fill="#efe9de"/>');
    if (id === "hall") p.push(
      '<ellipse cx="800" cy="884" rx="320" ry="16" fill="url(#sb)"/>',
      '<rect x="520" y="560" width="560" height="26" fill="#4b3d30"/><rect x="530" y="586" width="540" height="70" fill="#5b4a3a"/>',
      '<rect x="545" y="656" width="10" height="224" fill="#2f2b27"/><rect x="1045" y="656" width="10" height="224" fill="#2f2b27"/>',
      '<path d="M600 560 C590 500 610 470 640 460 C670 470 690 500 680 560 Z" fill="#d6cec0"/><path d="M640 462 C620 400 600 360 610 320 C630 370 640 410 640 462 C650 400 670 360 700 340 C690 390 660 430 640 462 Z" fill="#6b7a5c"/>',
      '<rect x="930" y="520" width="90" height="40" fill="#cdbfa9"/><rect x="940" y="500" width="70" height="20" fill="#b9a68b"/>');
    if (id === "lobby") p.push(
      '<rect x="0" y="0" width="1600" height="12" fill="#000" opacity=".06"/>',
      '<ellipse cx="760" cy="884" rx="260" ry="12" fill="url(#sb)"/><rect x="535" y="768" width="450" height="30" rx="6" fill="#5b4a3a"/><rect x="555" y="798" width="14" height="82" fill="#2f2b27"/><rect x="951" y="798" width="14" height="82" fill="#2f2b27"/>',
      '<ellipse cx="1290" cy="884" rx="60" ry="9" fill="url(#sb)"/><g fill="#3d3b38"><circle cx="1290" cy="478" r="26"/><path d="M1256 512 Q1290 500 1324 512 L1334 690 L1316 692 L1312 880 L1294 880 L1290 720 L1286 880 L1268 880 L1264 692 L1246 690 Z"/></g>');
    p.push("</svg>");
    return p.join("");
  }

  // ---------- estado ----------
  var q = new URLSearchParams(location.search);
  var S = {
    obra: D.obras.find(function (o) { return o.slug === q.get("obra"); }) || D.obras[0],
    fmt: 0, custom: false, longoCustom: 120,
    moldura: "preta", passe: null,
    modo: "cena", cena: "sala", cor: CORES[0][0],
    foto: null, fotoW: 0, fotoH: 0,
    cx: 0.5, cy: 0.35, movida: false,
    regua: { ax: 0.3, ay: 0.82, bx: 0.6, by: 0.82 }, medida: 80
  };

  // ---------- interface ----------
  var listaObras = $("sim-obras");
  D.obras.forEach(function (o) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "sim__mini"; b.setAttribute("role", "radio"); b.dataset.slug = o.slug; b.title = o.titulo;
    b.innerHTML = '<img src="' + o.mini + '" alt="" loading="lazy" decoding="async"><span>' + o.titulo + "</span>";
    b.addEventListener("click", function () { S.obra = o; S.fmt = 0; S.custom = false; S.passe = null; montarFormatos(); render(true); });
    listaObras.appendChild(b);
  });
  var cores = $("sim-cores");
  CORES.forEach(function (c, k) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "sim__cor"; b.style.background = c[0]; b.setAttribute("role", "radio"); b.setAttribute("aria-label", "Parede " + c[1]); b.title = c[1];
    b.setAttribute("aria-checked", k === 0 ? "true" : "false");
    b.addEventListener("click", function () { S.cor = c[0]; [].forEach.call(cores.children, function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); }); desenharFundo(); });
    cores.appendChild(b);
  });
  function montarFormatos() {
    var box = $("sim-fmts"); box.innerHTML = "";
    var itens = S.obra.fmts.map(function (f, k) { return { rot: f.nome, k: k }; });
    itens.push({ rot: "Outro tamanho", k: -1 });
    itens.forEach(function (it) {
      var l = document.createElement("label");
      l.innerHTML = '<input type="radio" name="fmt" value="' + it.k + '"> ' + it.rot;
      var inp = l.querySelector("input");
      inp.checked = it.k === -1 ? S.custom : (!S.custom && it.k === S.fmt);
      inp.addEventListener("change", function () { S.custom = it.k === -1; if (!S.custom) S.fmt = it.k; S.passe = null; $("sim-custom-w").hidden = !S.custom; render(true); });
      box.appendChild(l);
    });
    $("sim-custom-w").hidden = !S.custom;
    [].forEach.call(listaObras.children, function (b) { b.setAttribute("aria-checked", b.dataset.slug === S.obra.slug ? "true" : "false"); });
  }
  $("sim-custom").addEventListener("input", function () { var v = parseFloat(this.value); if (v >= 20 && v <= 300) { S.longoCustom = v; render(true); } });
  document.querySelectorAll('input[name="moldura"]').forEach(function (r) { r.addEventListener("change", function () { S.moldura = r.value; render(); }); });
  $("sim-passe").addEventListener("change", function () { S.passe = this.checked; render(true); });
  document.querySelectorAll('input[name="cena"]').forEach(function (r) {
    r.addEventListener("change", function () { S.modo = "cena"; S.cena = r.value; S.movida = false; desenharFundo(); render(true); });
  });
  $("sim-arquivo").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    if (S.foto) URL.revokeObjectURL(S.foto.src);
    var im = new Image();
    im.onload = function () {
      S.foto = im; S.fotoW = im.naturalWidth; S.fotoH = im.naturalHeight; S.modo = "foto"; S.movida = false; S.cx = 0.5; S.cy = 0.4;
      document.querySelectorAll('input[name="cena"]').forEach(function (r) { r.checked = false; });
      desenharFundo(); render(true);
    };
    im.onerror = function () { info.textContent = "Não foi possível abrir essa imagem. Tente uma foto em JPG ou PNG."; };
    im.src = URL.createObjectURL(f);
  });
  $("sim-medida").addEventListener("input", function () { var v = parseFloat(this.value); if (v > 0) { S.medida = v; render(); } });
  $("sim-ver-regua").addEventListener("change", function () { render(); });

  // ---------- geometria ----------
  function medidas() {
    var o = S.obra, f = o.fmts[S.fmt];
    var longo = S.custom || !f ? S.longoCustom : f.longo;
    var w = o.r >= 1 ? longo : longo * o.r, h = o.r >= 1 ? longo / o.r : longo;
    var passe = S.passe === null ? (S.custom ? longo < 80 : !!(f && f.passe)) : S.passe;
    var mat = passe ? Math.max(5, Math.min(12, Math.round(Math.min(w, h) * 0.18))) : 0;
    var fr = S.moldura === "nenhuma" ? 0 : (longo >= 80 ? 3.5 : 2.5);
    return { w: w, h: h, mat: mat, fr: fr, W: w + 2 * (mat + fr), H: h + 2 * (mat + fr), passe: passe, rot: S.custom || !f ? "≈ " + Math.round(w) + " × " + Math.round(h) + " cm" : f.nome };
  }
  function pxPorCm(larg) {
    if (S.modo === "cena") return larg * CENAS[S.cena].u / 1600;
    var r = S.regua, alt = larg * S.fotoH / S.fotoW;
    var d = Math.hypot((r.bx - r.ax) * larg, (r.by - r.ay) * alt);
    return d / Math.max(1, S.medida);
  }

  function desenharFundo() {
    palco.dataset.modo = S.modo;
    cores.hidden = S.modo !== "cena";
    $("sim-calibra").hidden = S.modo !== "foto";
    if (S.modo === "cena") { fundo.innerHTML = svgCena(S.cena, S.cor); palco.style.aspectRatio = "1600 / 1000"; palco.style.width = "min(100%, " + (78 * 1.6).toFixed(1) + "vh)"; }
    else { fundo.innerHTML = ""; var i = document.createElement("img"); i.src = S.foto.src; i.alt = "Foto da sua parede"; fundo.appendChild(i); palco.style.aspectRatio = S.fotoW + " / " + S.fotoH; palco.style.width = "min(100%, " + (78 * S.fotoW / S.fotoH).toFixed(1) + "vh)"; }
  }

  var COR_MOLDURA = { preta: "#1d1c1a", branca: "#f4f2ee", madeira: "#a27b55", nenhuma: "transparent" };
  function render(reposicionar) {
    var larg = palco.clientWidth, alt = palco.clientHeight; if (!larg) return;
    var m = medidas(), s = pxPorCm(larg);
    if (reposicionar && !S.movida && S.modo === "cena") {
      var c = CENAS[S.cena], centro = Math.max(150, c.topo ? c.topo + 25 + m.H / 2 : 150);
      S.cy = Math.max(0.08, (880 - centro * c.u) / 1000); S.cx = 0.5;
    }
    img.src = S.obra.img; img.alt = "";
    obraEl.style.width = m.W * s + "px"; obraEl.style.height = m.H * s + "px";
    obraEl.style.left = S.cx * 100 + "%"; obraEl.style.top = S.cy * 100 + "%";
    obraEl.style.borderWidth = m.fr * s + "px"; obraEl.style.borderColor = COR_MOLDURA[S.moldura];
    obraEl.dataset.moldura = S.moldura;
    passeEl.style.padding = m.mat * s + "px";
    obraEl.style.boxShadow = "0 " + (s * 1.4).toFixed(1) + "px " + (s * 3.2).toFixed(1) + "px rgba(0,0,0,.28), 0 " + (s * 0.35).toFixed(1) + "px " + (s * 0.7).toFixed(1) + "px rgba(0,0,0,.22)";
    $("sim-passe").checked = m.passe;
    // régua
    var verRegua = S.modo === "foto" && $("sim-ver-regua").checked;
    regua.hidden = !verRegua;
    if (verRegua) {
      var r = S.regua, a = regua.querySelector('[data-ponta="a"]'), b = regua.querySelector('[data-ponta="b"]'), linha = regua.querySelector(".sim__linha");
      var ax = r.ax * larg, ay = r.ay * alt, bx = r.bx * larg, by = r.by * alt;
      a.style.left = ax + "px"; a.style.top = ay + "px"; b.style.left = bx + "px"; b.style.top = by + "px";
      linha.style.left = ax + "px"; linha.style.top = ay + "px"; linha.style.width = Math.hypot(bx - ax, by - ay) + "px";
      linha.style.transform = "rotate(" + Math.atan2(by - ay, bx - ax) + "rad)";
      reguaLeg.style.left = (ax + bx) / 2 + "px"; reguaLeg.style.top = (ay + by) / 2 + "px"; reguaLeg.textContent = S.medida + " cm";
    }
    var mold = { preta: "moldura preta", branca: "moldura branca", madeira: "moldura de madeira natural", nenhuma: "sem moldura" }[S.moldura];
    info.textContent = S.obra.titulo + " · " + m.rot + (m.fr || m.mat ? " · com acabamento, cerca de " + Math.round(m.W) + " × " + Math.round(m.H) + " cm" : "") + " · " + mold + (m.passe ? ", com passe-partout" : "") + (S.modo === "cena" ? " · " + CENAS[S.cena].nome : "");
    var txt = "Olá, Alê. Fiz uma simulação no site com a obra " + S.obra.titulo + ", formato " + m.rot + ", " + mold + (m.passe ? ", com passe-partout" : "") + ". Vou te enviar a imagem da simulação.\n" + S.obra.url;
    $("sim-wa").href = D.wa + "?text=" + encodeURIComponent(txt);
    S._m = m; S._s = s;
  }

  // ---------- arrastar ----------
  function arrastavel(el, aoMover) {
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add("arrastando");
      var rect = palco.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
      function mv(ev) { aoMover((ev.clientX - x0) / rect.width, (ev.clientY - y0) / rect.height); x0 = ev.clientX; y0 = ev.clientY; render(); }
      function up() { el.classList.remove("arrastando"); el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); }
      el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    });
  }
  var lim = function (v) { return Math.max(0, Math.min(1, v)); };
  arrastavel(obraEl, function (dx, dy) { S.cx = lim(S.cx + dx); S.cy = lim(S.cy + dy); S.movida = true; });
  obraEl.addEventListener("keydown", function (e) {
    var p = e.shiftKey ? 0.05 : 0.01, d = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, -p], ArrowDown: [0, p] }[e.key];
    if (!d) return; e.preventDefault(); S.cx = lim(S.cx + d[0]); S.cy = lim(S.cy + d[1]); S.movida = true; render();
  });
  regua.querySelectorAll(".sim__ponta").forEach(function (pt) {
    var k = pt.dataset.ponta;
    arrastavel(pt, function (dx, dy) { S.regua[k + "x"] = lim(S.regua[k + "x"] + dx); S.regua[k + "y"] = lim(S.regua[k + "y"] + dy); });
    pt.addEventListener("keydown", function (e) {
      var p = e.shiftKey ? 0.02 : 0.004, d = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, -p], ArrowDown: [0, p] }[e.key];
      if (!d) return; e.preventDefault(); S.regua[k + "x"] = lim(S.regua[k + "x"] + d[0]); S.regua[k + "y"] = lim(S.regua[k + "y"] + d[1]); render();
    });
  });

  // ---------- baixar a simulação ----------
  function carregar(src) { return new Promise(function (ok, erro) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = erro; i.src = src; }); }
  $("sim-baixar").addEventListener("click", function () {
    var larg = palco.clientWidth, alt = palco.clientHeight, m = S._m, s = S._s;
    var W = S.modo === "foto" ? Math.min(2400, S.fotoW) : 2000, H = Math.round(W * alt / larg), k = W / larg;
    var fundoSrc = S.modo === "foto" ? S.foto.src : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgCena(S.cena, S.cor));
    Promise.all([carregar(fundoSrc), carregar(S.obra.img)]).then(function (r) {
      var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      g.drawImage(r[0], 0, 0, W, H);
      var ow = m.W * s * k, oh = m.H * s * k, x = S.cx * W - ow / 2, y = S.cy * H - oh / 2, fr = m.fr * s * k, mat = m.mat * s * k, sk = s * k;
      g.save(); g.shadowColor = "rgba(0,0,0,.32)"; g.shadowBlur = sk * 3.2; g.shadowOffsetY = sk * 1.4;
      g.fillStyle = S.moldura === "nenhuma" ? "#fff" : COR_MOLDURA[S.moldura]; g.fillRect(x, y, ow, oh); g.restore();
      if (mat) { g.fillStyle = "#f7f5f0"; g.fillRect(x + fr, y + fr, ow - 2 * fr, oh - 2 * fr); }
      g.drawImage(r[1], x + fr + mat, y + fr + mat, ow - 2 * (fr + mat), oh - 2 * (fr + mat));
      var tam = Math.round(W / 70); g.font = tam + "px Inter, system-ui, sans-serif";
      var leg = "Simulação · " + S.obra.titulo + " · " + m.rot + " · Alê Carnieri · Casa Carnieri";
      var tw = g.measureText(leg).width; g.fillStyle = "rgba(245,242,235,.88)"; g.fillRect(0, H - tam * 2.4, tw + tam * 2, tam * 2.4);
      g.fillStyle = "#1e1d1a"; g.fillText(leg, tam, H - tam * 0.85);
      cv.toBlob(function (bl) {
        var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "simulacao-" + S.obra.slug + ".jpg";
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }, "image/jpeg", 0.9);
    }).catch(function () { info.textContent = "Não foi possível gerar a imagem neste navegador. Uma captura de tela também serve."; });
  });

  // ---------- início ----------
  montarFormatos(); desenharFundo();
  if ("ResizeObserver" in window) new ResizeObserver(function () { render(); }).observe(palco); else window.addEventListener("resize", function () { render(); });
  render(true);
  if (q.get("obra")) { var sel = listaObras.querySelector('[aria-checked="true"]'); if (sel) listaObras.scrollLeft += sel.getBoundingClientRect().left - listaObras.getBoundingClientRect().left - listaObras.clientWidth / 2 + sel.clientWidth / 2; }
})();
