// Casa Carnieri: comportamento mínimo. O site funciona sem JavaScript.
(function () {
  var doc = document.documentElement;
  doc.classList.remove("sem-js");
  doc.classList.add("js");

  // Menu (telas pequenas)
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var aberto = nav.classList.toggle("aberto");
      btn.setAttribute("aria-expanded", aberto ? "true" : "false");
      btn.textContent = aberto ? "Fechar" : "Menu";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("aberto")) { btn.click(); btn.focus(); }
    });
  }

  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Cabeçalho: fio ao rolar; recolhe ao descer e volta ao subir
  var topo = document.querySelector(".topo"), ultimoY = window.scrollY;
  var marcaRolagem = function () {
    if (!topo) return;
    var y = window.scrollY;
    topo.classList.toggle("rolou", y > 8);
    if (!(nav && nav.classList.contains("aberto"))) topo.classList.toggle("recolhido", y > 320 && y > ultimoY + 4);
    if (y < ultimoY - 4 || y < 320) topo.classList.remove("recolhido");
    ultimoY = y;
  };
  window.addEventListener("scroll", marcaRolagem, { passive: true }); marcaRolagem();

  // Paralaxe: a imagem anda mais devagar que a página, dentro da própria moldura.
  // Só em fotografias de ambiente e de abertura; as obras do acervo nunca são cortadas.
  var camadas = [].slice.call(document.querySelectorAll("[data-paralaxe]")).map(function (el) {
    return { el: el, img: el.querySelector("img"), f: parseFloat(el.getAttribute("data-paralaxe")) || 0.06 };
  }).filter(function (c) { return c.img; });
  if (camadas.length && !calmo) {
    camadas.forEach(function (c) { c.el.classList.add("px"); c.img.style.transform = "scale(" + (1 + c.f * 2.4).toFixed(3) + ")"; });
    var pedido = false;
    var paralaxe = function () {
      pedido = false;
      var vh = window.innerHeight;
      camadas.forEach(function (c) {
        var r = c.el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); // -1 (saindo por cima) a 1 (entrando por baixo)
        c.img.style.transform = "translate3d(0," + (p * c.f * r.height).toFixed(1) + "px,0) scale(" + (1 + c.f * 2.4).toFixed(3) + ")";
      });
    };
    var pedir = function () { if (!pedido) { pedido = true; requestAnimationFrame(paralaxe); } };
    window.addEventListener("scroll", pedir, { passive: true }); window.addEventListener("resize", pedir); paralaxe();
  }

  // Revelação progressiva, discreta
  var revs = document.querySelectorAll(".revela");
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    revs.forEach(function (el) { io.observe(el); });
  } else { revs.forEach(function (el) { el.classList.add("visivel"); }); }

  // Ampliação da obra
  var dlg = document.getElementById("ampliar");
  document.querySelectorAll("[data-ampliar]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!dlg || !dlg.showModal) { window.open(b.getAttribute("data-ampliar"), "_blank"); return; }
      var img = dlg.querySelector("img");
      img.src = b.getAttribute("data-ampliar"); img.alt = b.getAttribute("data-alt") || "";
      dlg.showModal();
    });
  });
  if (dlg) {
    dlg.querySelector(".fechar").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }

  // Filtro por formato (página Obras)
  var filtros = document.querySelectorAll("[data-filtro]");
  filtros.forEach(function (f) {
    f.addEventListener("click", function () {
      var v = f.getAttribute("data-filtro");
      filtros.forEach(function (o) { o.setAttribute("aria-pressed", o === f ? "true" : "false"); });
      document.querySelectorAll("[data-escala]").forEach(function (p) {
        var esc = p.getAttribute("data-escala").split(" ");
        p.classList.toggle("oculta", v !== "todas" && esc.indexOf(v) < 0);
      });
      document.querySelectorAll("[data-nucleo-bloco]").forEach(function (s) {
        var vis = s.querySelectorAll("[data-escala]:not(.oculta)").length;
        s.classList.toggle("oculta", vis === 0);
      });
      var st = document.getElementById("estado-filtro");
      if (st) st.textContent = v === "todas" ? "Mostrando todas as obras." : "Filtro aplicado: " + f.textContent.trim() + ".";
    });
  });

  // Orçamento de impressão: compõe a mensagem e abre o WhatsApp (nada é enviado a este site)
  var orc = document.getElementById("orcamento");
  if (orc) {
    orc.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (n) { var el = orc.elements[n]; return el ? String(el.value || "").trim() : ""; };
      var linhas = [
        "Olá, Alê. Gostaria de um orçamento de impressão.",
        "O que: " + v("oque"),
        "Tamanho: " + v("tamanho"),
        "Quantidade: " + (v("quantidade") || "1"),
        "Papel: " + v("papel"),
        "Acabamento: " + ((orc.querySelector('input[name="acabamento"]:checked') || {}).value || ""),
        v("prazo") ? "Prazo desejado: " + v("prazo") : ""
      ].filter(Boolean);
      var url = orc.getAttribute("data-wa") + "?text=" + encodeURIComponent(linhas.join("\n"));
      var w = window.open(url, "_blank", "noopener");
      if (!w) location.href = url;
    });
  }

  // Formulário de consulta: identifica a obra e compõe o e-mail
  var form = document.getElementById("consulta");
  if (form) {
    var q = new URLSearchParams(location.search);
    var obra = q.get("obra"), tipo = q.get("tipo");
    if (obra && form.obra) form.obra.value = obra;
    if (tipo) { var r = form.querySelector('input[name="perfil"][value="' + tipo + '"]'); if (r) r.checked = true; }
    if (obra && form.mensagem && !form.mensagem.value) {
      var opt = form.obra.selectedOptions[0];
      if (opt && opt.value) form.mensagem.value = "Gostaria de consultar a disponibilidade da obra " + opt.textContent.trim() + ".";
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var o = form.obra.selectedOptions[0], obraTxt = o && o.value ? o.textContent.trim() : "";
      var perfil = (form.querySelector('input[name="perfil"]:checked') || {}).value || "";
      var rotulos = { colecionador: "Colecionador(a)", arquitetura: "Arquitetura ou design de interiores", hotelaria: "Hotel, pousada ou restaurante", construtora: "Construtora ou incorporadora", impressao: "Artista: impressão Fine Art do meu trabalho", projeto: "Projeto corporativo ou especial", outro: "Outro" };
      var assunto = obraTxt ? "Consulta sobre a obra " + obraTxt : (perfil === "impressao" ? "Impressão Fine Art: meu trabalho" : perfil && perfil !== "colecionador" && perfil !== "outro" ? "Projeto: " + rotulos[perfil] : "Contato pelo site");
      var corpo = [
        form.mensagem.value.trim(), "",
        "--",
        "Nome: " + form.nome.value.trim(),
        perfil ? "Perfil: " + rotulos[perfil] : "",
        obraTxt ? "Obra: " + obraTxt + (o.getAttribute("data-url") ? " · " + o.getAttribute("data-url") : "") : "",
        form.cidade && form.cidade.value.trim() ? "Cidade: " + form.cidade.value.trim() : ""
      ].filter(function (l, i) { return l !== "" || i === 1; }).join("\n");
      location.href = "mailto:" + form.getAttribute("data-para") + "?subject=" + encodeURIComponent(assunto) + "&body=" + encodeURIComponent(corpo);
      var ok = document.getElementById("consulta-ok"); if (ok) { ok.hidden = false; ok.focus(); }
    });
  }
})();
