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

  // Fio sob o cabeçalho ao rolar
  var topo = document.querySelector(".topo");
  var marcaRolagem = function () { if (topo) topo.classList.toggle("rolou", window.scrollY > 8); };
  window.addEventListener("scroll", marcaRolagem, { passive: true }); marcaRolagem();

  // Revelação progressiva, discreta
  var revs = document.querySelectorAll(".revela");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
      var rotulos = { colecionador: "Colecionador(a)", arquitetura: "Arquitetura ou design de interiores", projeto: "Projeto corporativo ou especial", outro: "Outro" };
      var assunto = obraTxt ? "Consulta sobre a obra " + obraTxt : (perfil === "arquitetura" || perfil === "projeto" ? "Projeto: " + rotulos[perfil] : "Contato pelo site");
      var corpo = [
        form.mensagem.value.trim(), "",
        "—",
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
