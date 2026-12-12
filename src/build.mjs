// Gera o site estático da Casa Carnieri a partir de data/*.json, conteudo/*.md e imagens/.
// Uso: node src/build.mjs          -> dist/ (publicação, URLs limpas)
//      node src/build.mjs --local  -> dist-local/ (abre direto do disco, sem servidor)
// Tudo o que este script lê está dentro do repositório.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { md, secoes, esc, inline } from "./md.mjs";
import { criarPaginas } from "./paginas-novas.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCAL = process.argv.includes("--local");
const SAIDA = path.join(RAIZ, LOCAL ? "dist-local" : "dist");
const IMG = path.join(RAIZ, "imagens");
const CONT = path.join(RAIZ, "conteudo");
const lerJson = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p), "utf8"));

const site = lerJson("data/site.json");
const C = lerJson("data/contato.json");
const obras = lerJson("data/obras.json").sort((a, b) => a.ordem - b.ordem);
const manifesto = lerJson("imagens/manifesto.json");
const casa = lerJson("data/casa.json");
const paredeDe = (slug) => casa.parede.filter((p) => p.obras.includes(slug));
const txt = (n) => fs.readFileSync(path.join(CONT, n), "utf8");
// Endereço público: URL_PUBLICA manual > domínio principal configurado na Netlify (variável URL, só em produção) > data/site.json.
// Assim, quando um domínio próprio vira o principal na Netlify, canonical, sitemap, Open Graph e links de WhatsApp acompanham no próximo deploy.
const BASE = (process.env.URL_PUBLICA || (process.env.CONTEXT === "production" && process.env.URL) || site.siteUrl).replace(/\/$/, "");
const ANO = new Date().getFullYear();
const nucleo = Object.fromEntries(site.nucleos.map((n) => [n.id, n]));
const porSlug = Object.fromEntries(obras.map((o) => [o.slug, o]));
const PDF_ARQ = path.join(RAIZ, "catalogo", path.basename(site.catalogoPdf));
const TEM_PDF = site.mostrarCatalogo && fs.existsSync(PDF_ARQ);
const EXTENSO = ["zero", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove", "vinte"];
const extenso = (n) => EXTENSO[n] || String(n);
const Cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- utilidades ----------
const escrever = (rel, conteudo) => {
  const p = path.join(SAIDA, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, conteudo);
};
const copiar = (de, para) => { fs.mkdirSync(path.dirname(para), { recursive: true }); fs.copyFileSync(de, para); };
const profundidade = (rota) => (rota ? rota.split("/").filter(Boolean).length : 0);
let ROTA_ATUAL = "";
const pre = () => "../".repeat(profundidade(ROTA_ATUAL));
/** link interno relativo: funciona em servidor e abrindo os arquivos do disco */
const L = (rota) => {
  const r = rota.replace(/^\//, "");
  if (LOCAL) return pre() + r + (r === "" || r.endsWith("/") ? "index.html" : "");
  return pre() + r || "./";
};
const A = (arquivo) => pre() + arquivo;
const abs = (rota) => `${BASE}/${rota.replace(/^\//, "")}`;
const EXT = 'target="_blank" rel="noopener noreferrer"';

// ---------- contato ----------
const MSG = {
  institucional: "Olá, Alê. Conheci seu trabalho Fine Art pelo site da Casa Carnieri e gostaria de receber mais informações sobre as obras.",
  projeto: "Olá, Alê. Conheci o trabalho Fine Art da Casa Carnieri e gostaria de conversar sobre uma obra ou composição para um projeto.",
  obra: (o) => `Olá, Alê. Conheci a obra ${o.titulo} pelo site da Casa Carnieri e gostaria de consultar disponibilidade, formatos e valores.\n${abs(rotaObra(o))}`,
};
const wa = (msg) => `https://wa.me/${C.whatsappNumero}?text=${encodeURIComponent(msg)}`;
const btnWa = (msg, rotulo, cls = "btn") => `<a class="${cls}" href="${wa(msg)}" ${EXT} aria-label="${esc(rotulo)} pelo WhatsApp (abre em nova aba)">${esc(rotulo)}</a>`;
const mailto = (assunto, corpo) => `mailto:${C.email}?subject=${encodeURIComponent(assunto)}${corpo ? `&body=${encodeURIComponent(corpo)}` : ""}`;
const mailObra = (o) => mailto(`Consulta sobre a obra ${o.titulo}`, `Olá, Alê.\n\nConheci a obra ${o.titulo} pelo site da Casa Carnieri e gostaria de consultar disponibilidade, formatos, acabamentos e valores.\n\n${abs(rotaObra(o))}\n\nObrigado.`);
const mailGeral = () => mailto("Contato pelo site da Casa Carnieri", "Olá, Alê.\n\n");
const linkIg = (t = "Instagram @alecarnieri") => `<a href="${C.instagram}" ${EXT}>${esc(t)}</a>`;
const linkWaTexto = () => `<a href="${wa(MSG.institucional)}" ${EXT}>WhatsApp ${esc(C.whatsapp)}</a>`;
const linkEmail = () => `<a href="${mailGeral()}">${esc(C.email)}</a>`;
const linkPdf = (cls = "link-seta", t = "Baixar catálogo em PDF") => (TEM_PDF ? `<a class="${cls}" href="${A(site.catalogoPdf.replace(/^\//, ""))}" download>${t}</a>` : "");

// ---------- dados ----------
const formatoCurto = (f) => f.split(" · ")[0].replace(/\s*\(.*\)$/, "");
const formatos = (o) => o.edicoes.map((e) => formatoCurto(e.formato)).join(" · ");
const idLinha = (o) => `${o.local}, ${o.pais}${o.ano ? ` · ${o.ano}` : ""}`;
const categorias = (o) => [...new Set(o.edicoes.map((e) => (/cm$/.test(formatoCurto(e.formato)) ? "grande" : /^A4/.test(e.formato) ? "pequeno" : "medio")))];
const rotaObra = (o) => `obras/${o.slug}/`;
const papelSemGramatura = (o) => o.edicoes.map((e) => e.papel.replace(/\s*\d+ g\/m²/, "")).filter((v, k, a) => a.indexOf(v) === k).join(" e ");

function imagem(chave, { alt = "", sizes = "100vw", cls = "", carregar = "lazy", prioridade = "", estilo = "" } = {}) {
  const m = manifesto[chave];
  if (!m) throw new Error(`Imagem sem derivado: ${chave}`);
  const ws = m.web;
  const [wMax, hMax] = ws[ws.length - 1];
  const media = ws.find(([w]) => w >= 1200) || ws[ws.length - 1];
  const set = (ext) => ws.map(([w]) => `${A(`img/${chave}-${w}.${ext}`)} ${w}w`).join(", ");
  return `<picture${cls ? ` class="${cls}"` : ""}><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img src="${A(`img/${chave}-${media[0]}.jpg`)}" srcset="${set("jpg")}" sizes="${sizes}" width="${wMax}" height="${hMax}" alt="${esc(alt)}" loading="${carregar}" decoding="async"${prioridade ? ` fetchpriority="${prioridade}"` : ""}${estilo ? ` style="${estilo}"` : ""}></picture>`;
}
const maior = (chave) => { const ws = manifesto[chave].web; return A(`img/${chave}-${ws[ws.length - 1][0]}.jpg`); };

// ---------- moldura das páginas ----------
const NAV = [
  ["obras/", "Obras"],
  ["arte-para-projetos/", "Para projetos"],
  ["impressao-fine-art-curitiba/", "Imprima na Casa"],
  ["simulador/", "Na sua parede"],
  ["impressao-fine-art/", "A Casa"],
  ["artista/", "O artista"],
  ["contato/", "Contato"],
];
const pessoa = { "@type": "Person", name: "Alê Carnieri", alternateName: site.nomeCompleto, jobTitle: "Fotógrafo", url: abs(""), sameAs: [C.instagram], address: { "@type": "PostalAddress", addressLocality: "Curitiba", addressRegion: "PR", addressCountry: "BR" } };

function pagina({ rota, titulo, descricao, og = "o-dono-do-silencio", corpo, jsonld = [], tipoOg = "website", indexar = true, scripts = [] }) {
  ROTA_ATUAL = rota.endsWith(".html") ? "" : rota;
  const tituloCompleto = rota === "" ? `${site.nome} · Fotografia Fine Art · Casa Carnieri` : `${titulo} · ${site.nome}`;
  const ld = jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n");
  const atual = (r) => (rota === r || (r !== "" && rota.startsWith(r) && ["obras/"].includes(r)) ? ' aria-current="page"' : "");
  const ogImg = abs(`og/${og}.jpg`);
  return `<!doctype html>
<html lang="pt-BR" class="sem-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tituloCompleto)}</title>
<meta name="description" content="${esc(descricao)}">
${indexar ? `<link rel="canonical" href="${abs(rota)}">` : '<meta name="robots" content="noindex">'}
<meta name="author" content="Alê Carnieri">
<meta name="theme-color" content="#f5f2eb">
<meta property="og:type" content="${tipoOg}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(site.nome)} · Casa Carnieri">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${abs(rota)}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(titulo)} · Alê Carnieri, Casa Carnieri">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(descricao)}">
<meta name="twitter:image" content="${ogImg}">
<link rel="icon" href="${A("favicon.svg")}" type="image/svg+xml">
<link rel="icon" href="${A("favicon-32.png")}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${A("apple-touch-icon.png")}">
<link rel="preload" href="${A("fonts/newsreader-300.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${A("fonts/inter-400.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A("assets/site.css")}">
${ld}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="conteudo topo__in">
    <a class="marca" href="${L("")}">Alê Carnieri<span>Casa Carnieri</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" class="nav" aria-label="Principal">
      <ul>${NAV.map(([r, t]) => `<li><a href="${L(r)}"${atual(r)}>${t}</a></li>`).join("")}</ul>
    </nav>
  </div>
</header>
<main id="conteudo">
${corpo}
</main>
<footer class="rodape">
  <div class="conteudo">
    <div class="rodape__grade">
      <div>
        <p class="serif">Fotografo o que merece permanecer.</p>
        <p>Fotografia Fine Art e impressão Fine Art em Curitiba. Obras de Alê Carnieri, parcerias com arquitetura e hotelaria, e impressão para fotógrafos e artistas.</p>
      </div>
      <nav aria-label="Rodapé">
        <ul>
          <li><a href="${L("obras/")}">Obras</a></li>
          <li><a href="${L("artista/")}">O artista</a></li>
          <li><a href="${L("arte-para-projetos/")}">Arquitetos, interiores e hotelaria</a></li>
          <li><a href="${L("impressao-fine-art-curitiba/")}">Impressão Fine Art para artistas</a></li>
          <li><a href="${L("simulador/")}">Simulador: a obra na sua parede</a></li>
          <li><a href="${L("impressao-fine-art/")}">A Casa Carnieri</a></li>
          <li><a href="${L("colecionadores-e-projetos/")}">Colecionadores</a></li>
          <li><a href="${L("como-adquirir/")}">Como adquirir</a></li>
          <li><a href="${L("guias/")}">Guias</a></li>
          ${TEM_PDF ? `<li>${linkPdf("", "Catálogo em PDF")}</li>` : ""}
        </ul>
      </nav>
      <div>
        <ul>
          <li>${linkWaTexto()}</li>
          <li>${linkEmail()}</li>
          <li>${linkIg()}</li>
          <li>${esc(C.localizacao)}</li>
        </ul>
      </div>
    </div>
    <div class="rodape__fim">
      <span>© ${ANO} Alê Carnieri. Todas as imagens são protegidas por direitos autorais.</span>
      <span>Edição, formatos e disponibilidade confirmados individualmente · <a href="${L("privacidade/")}">Privacidade</a></span>
    </div>
  </div>
</footer>
<script src="${A("assets/site.js")}" defer></script>${scripts.map((s) => `\n<script src="${A(s)}" defer></script>`).join("")}
</body>
</html>
`;
}

// ---------- componentes ----------
const POS = { grande: ["pos-1"], a2: ["pos-1", "pos-5", "pos-3"], a3: ["pos-7", "pos-1", "pos-5"], a4: ["pos-5", "pos-9", "pos-1"] };
const contadorPos = {};
const zerarPos = () => Object.keys(contadorPos).forEach((k) => delete contadorPos[k]);
function peca(o, { forcarEscala } = {}) {
  const e = forcarEscala || o.escala;
  contadorPos[e] = (contadorPos[e] || 0) + 1;
  const pos = POS[e][(contadorPos[e] - 1) % POS[e].length];
  const alinh = pos === "pos-9" || pos === "pos-7" ? "peca--fim" : "";
  const sizes = e === "grande" ? "(min-width: 1360px) 1200px, 92vw" : e === "a2" ? "(min-width: 760px) 62vw, 92vw" : e === "a3" ? "(min-width: 760px) 46vw, 92vw" : "(min-width: 760px) 30vw, 70vw";
  return `<figure class="peca e-${e} ${pos} ${alinh} revela" data-escala="${categorias(o).join(" ")}">
  <a href="${L(rotaObra(o))}">
    ${imagem(o.slug, { alt: o.alt, sizes })}
    <figcaption class="peca__leg"><span><strong>${esc(o.titulo)}</strong>${esc(idLinha(o))}</span><span class="formato">${esc(formatos(o))}</span></figcaption>
  </a>
</figure>`;
}

function fichaTecnica(o) {
  return o.edicoes.map((e) => `<section>
    ${o.edicoes.length > 1 ? `<h3>${esc(e.nome)}</h3>` : ""}
    <dl>
      <dt>Formato</dt><dd>${esc(e.formato)}</dd>
      <dt>Papel</dt><dd>${esc(e.papel)}</dd>
      <dt>Impressão</dt><dd>${esc(e.processo)}${e.impressora ? `, ${esc(e.impressora)}` : ""}</dd>
      <dt>Montagem</dt><dd>${esc(e.montagem)}</dd>
      <dt>Acabamento</dt><dd>${esc(e.acabamento)}</dd>
    </dl>
  </section>`).join("") + `<p class="nota">Edição, formatos e disponibilidade confirmados individualmente. Valores sob consulta.</p>`;
}

function fotoParede(p, { sizes = "(min-width: 900px) 46vw, 92vw", cls = "" } = {}) {
  const links = p.obras.map((s) => porSlug[s]).filter(Boolean);
  return `<figure class="parede-foto${cls ? " " + cls : ""} revela">${imagem(p.img, { alt: p.alt, sizes })}<figcaption>${inline(p.legenda)}${links.length ? ` <span class="parede-links">${links.map((o) => `<a href="${L(rotaObra(o))}">Ver ${esc(o.titulo)}</a>`).join(" · ")}</span>` : ""}</figcaption></figure>`;
}

// ---------- páginas ----------
function home() {
  ROTA_ATUAL = "";
  const protag = obras.filter((o) => o.papel === "protagonista");
  const casaTxt = txt("casa_carnieri.md").split("\n\n").slice(2, 4).join("\n\n");
  zerarPos();
  const abertura = obras.find((o) => o.papel === "abertura"), fim = obras.find((o) => o.papel === "encerramento");
  return pagina({
    rota: "",
    titulo: "Fotografo o que merece permanecer",
    descricao: "Fotografias Fine Art de Alê Carnieri, impressas pelo autor na Casa Carnieri, em Curitiba. Obras para colecionadores, arquitetos, interiores e hotelaria, e impressão Fine Art para fotógrafos e artistas.",
    og: "o-dono-do-silencio",
    jsonld: [{ "@context": "https://schema.org", "@type": "WebSite", name: "Alê Carnieri · Casa Carnieri", url: abs(""), inLanguage: "pt-BR", author: pessoa },
      { "@context": "https://schema.org", "@type": "LocalBusiness", "@id": abs("#casa-carnieri"), name: "Casa Carnieri", description: "Ateliê de fotografia e impressão Fine Art de Alê Carnieri, em Curitiba.", url: abs(""), image: abs("og/casa-sala.jpg"), telephone: C.whatsapp, email: C.email, founder: pessoa, sameAs: [C.instagram], address: { "@type": "PostalAddress", addressLocality: "Curitiba", addressRegion: "PR", addressCountry: "BR" }, areaServed: "BR", knowsAbout: ["Fotografia Fine Art", "Impressão Fine Art", "Impressão giclée", "Papel Hahnemühle", "Arte para arquitetura e interiores", "Arte para hotelaria"],
        hasOfferCatalog: { "@type": "OfferCatalog", name: "Serviços", itemListElement: [
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Fotografias Fine Art de Alê Carnieri", url: abs("obras/") } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Curadoria e fotografia para projetos de arquitetura, interiores e hotelaria", url: abs("arte-para-projetos/") } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Impressão Fine Art para fotógrafos e artistas", url: abs("impressao-fine-art-curitiba/") } }] } }],
    corpo: `
<section aria-label="Obra de abertura">
  <div class="abertura" data-paralaxe="0.06">${imagem(abertura.slug, { alt: abertura.alt, carregar: "eager", prioridade: "high", estilo: `object-position:${abertura.foco}` })}</div>
  <div class="conteudo abertura__leg legenda"><a href="${L(rotaObra(abertura))}">${esc(abertura.titulo)}</a><span>${esc(abertura.local)}</span></div>
</section>

<section class="conteudo bloco assinatura">
  <div class="intro">
    <h1>${esc(site.assinatura)}</h1>
    <div>
      <p class="lead">Alê Carnieri fotografa há mais de vinte anos pessoas, territórios e o que existe entre eles: água, vento, movimento e silêncio.</p>
      <p>Fotografia Fine Art impressa por Alê Carnieri na Casa Carnieri, em Curitiba. Da seleção ao acabamento, a mesma pessoa que fez a fotografia decide como ela vai existir no papel. É ali que a imagem deixa de ser arquivo e volta a ocupar espaço no mundo.</p>
      <div class="acoes">
        <a class="btn btn--cheio" href="${L("obras/")}">Conhecer as obras</a>
        ${btnWa(MSG.institucional, "Falar com Alê Carnieri")}
        ${linkPdf()}
      </div>
    </div>
  </div>
</section>

<hr class="fio">

<section class="conteudo bloco" aria-labelledby="t-destaques">
  <p class="rotulo">Do acervo</p>
  <h2 id="t-destaques" style="margin-bottom:clamp(3rem,7vw,6rem)">${Cap(extenso(protag.length))} fotografias para começar</h2>
  <div class="sequencia">
    ${protag.map((o) => peca(o)).join("\n")}
  </div>
  <div class="acoes"><a class="link-seta" href="${L("obras/")}">Ver as ${extenso(obras.length)} obras</a></div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-nucleos">
  <p class="rotulo" id="t-nucleos">Núcleos do acervo</p>
  <div class="nucleos">
    ${site.nucleos.map((n) => {
      const capa = obras.find((o) => o.nucleo === n.id && o.papel !== "encerramento" && o.papel !== "abertura") || obras.find((o) => o.nucleo === n.id);
      const qtd = obras.filter((o) => o.nucleo === n.id).length;
      return `<a class="nucleo-card" href="${L("obras/")}#${n.id}">
        ${imagem(capa.slug, { alt: "", sizes: "(min-width: 1100px) 30vw, (min-width: 760px) 50vw, 92vw", estilo: `object-position:${capa.foco}` })}
        <span class="num">${n.numero} · ${qtd} obras</span>
        <h3>${esc(n.nome)}</h3>
        <p>${esc(n.texto.split(". ")[0])}.</p>
      </a>`;
    }).join("")}
  </div>
</section>

<section class="conteudo bloco" aria-labelledby="t-casa">
  <div class="duas duas--inv">
    <figure class="revela">
      ${imagem("parede-dono", { alt: casa.parede[0].alt, sizes: "(min-width: 900px) 55vw, 92vw" })}
      <figcaption><em>O Dono do Silêncio</em> em grande formato, impresso e emoldurado na Casa Carnieri.</figcaption>
    </figure>
    <div class="prosa">
      <p class="rotulo">Casa Carnieri</p>
      <h2 id="t-casa">Onde a fotografia ganha corpo</h2>
      <div style="margin-top:1.6rem">${md(casaTxt)}</div>
      <div class="acoes"><a class="btn" href="${L("impressao-fine-art/")}">Conhecer a Casa e as impressoras</a></div>
    </div>
  </div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-atelie">
  <div class="atelie-cab"><p class="rotulo">Do ateliê à parede</p><h2 id="t-atelie">Impressas e emolduradas pelo autor</h2></div>
  <div class="atelie">
    ${fotoParede(casa.parede.find((p) => p.img === "parede-guerreiros-taca"), { sizes: "(min-width: 900px) 40vw, 92vw", cls: "atelie__a" })}
    <figure class="parede-foto atelie__b revela">${imagem(casa.impressoras[0].img, { alt: casa.impressoras[0].alt, sizes: "(min-width: 900px) 28vw, 92vw" })}<figcaption>${esc(casa.impressoras[0].nome)}, na Casa Carnieri.</figcaption></figure>
    ${fotoParede(casa.parede.find((p) => p.img === "parede-dunas"), { sizes: "(min-width: 900px) 24vw, 92vw", cls: "atelie__c" })}
  </div>
</section>

<hr class="fio">

<section class="conteudo bloco" aria-labelledby="t-caminhos">
  <div class="atelie-cab"><p class="rotulo">Casa Carnieri</p><h2 id="t-caminhos">Três maneiras de trabalhar com a Casa</h2></div>
  <div class="caminhos">
    <a class="caminho revela" href="${L("arte-para-projetos/")}"><div class="caminho__img" data-paralaxe="0.08">${imagem("parede-dono-2", { alt: "", sizes: "(min-width: 900px) 32vw, 92vw" })}</div><span class="num">Arquitetura, interiores e hotelaria</span><h3>Para projetos</h3><p>Curadoria, simulação no ambiente e ficha técnica para o memorial. Parcerias com arquitetos, construtoras, hotéis e pousadas.</p><span class="link-seta">Conhecer a parceria</span></a>
    <a class="caminho revela" href="${L("impressao-fine-art-curitiba/")}"><div class="caminho__img" data-paralaxe="0.08">${imagem("casa-pro4600", { alt: "", sizes: "(min-width: 900px) 32vw, 92vw" })}</div><span class="num">Fotógrafos, ilustradores e artistas</span><h3>Imprima na Casa</h3><p>Impressão Fine Art em papel de algodão Hahnemühle e Canson, com prova de cor, feita por um fotógrafo.</p><span class="link-seta">Imprimir meu trabalho</span></a>
    <a class="caminho revela" href="${L("simulador/")}"><div class="caminho__img" data-paralaxe="0.08">${imagem("parede-canto", { alt: "", sizes: "(min-width: 900px) 32vw, 92vw" })}</div><span class="num">Simulador</span><h3>Na sua parede</h3><p>Envie a foto do ambiente, marque uma medida e veja a obra em escala, com moldura e passe-partout.</p><span class="link-seta">Abrir o simulador</span></a>
  </div>
  <p class="nota" style="margin-top:2.5rem">Para colecionadores: <a href="${L("colecionadores-e-projetos/")}">procedência, história e presença</a> · <a href="${L("como-adquirir/")}">como adquirir</a>.</p>
</section>

<section class="conteudo bloco" aria-label="Encerramento">
  <figure class="revela" style="max-width:520px;margin:0 auto">
    <a href="${L(rotaObra(fim))}">${imagem(fim.slug, { alt: fim.alt, sizes: "(min-width: 600px) 520px, 92vw" })}</a>
    <figcaption><strong>${esc(fim.titulo)}</strong>${esc(idLinha(fim))}</figcaption>
  </figure>
  <p class="citacao citacao--centro" style="margin-top:4rem">Certos começos carregam o mundo inteiro dentro deles.</p>
</section>`,
  });
}

function paginaObras() {
  ROTA_ATUAL = "obras/";
  zerarPos();
  const blocos = site.nucleos.map((n) => {
    const lista = obras.filter((o) => o.nucleo === n.id);
    return `<section class="bloco--curto" data-nucleo-bloco aria-labelledby="h-${n.id}">
      <div class="nucleo-cab" id="${n.id}">
        <div><p class="num">Núcleo ${n.numero} · ${lista.length} obras</p><h2 id="h-${n.id}">${esc(n.nome)}</h2></div>
        <p class="lead" style="font-size:clamp(1.15rem,1.7vw,1.4rem)">${esc(n.texto)}</p>
      </div>
      <div class="sequencia">${lista.map((o) => peca(o)).join("\n")}</div>
    </section><hr class="fio">`;
  }).join("\n");
  return pagina({
    rota: "obras/",
    titulo: "Obras",
    descricao: `${Cap(extenso(obras.length))} fotografias Fine Art de Alê Carnieri em ${extenso(site.nucleos.length)} núcleos: ${site.nucleos.map((n) => n.nome).join(", ")}.`,
    og: "pele-da-terra",
    jsonld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Obras · Alê Carnieri", url: abs("obras/"), hasPart: obras.map((o) => ({ "@type": "VisualArtwork", name: o.titulo, url: abs(rotaObra(o)) })) }],
    corpo: `
<div class="conteudo">
  <header class="pagina-cab">
    <p class="rotulo">Acervo · ${obras.length} obras</p>
    <h1>Obras</h1>
    <p class="lead">Fotografias feitas entre o litoral do Paraná, o Nordeste e o Mato Grosso, impressas pelo autor na Casa Carnieri. A ordem é a de uma caminhada, não a de um catálogo de produtos.</p>
  </header>
  <nav class="filtros" aria-label="Navegar pelo acervo">
    <div class="filtros__grupo"><span>Núcleos</span>${site.nucleos.map((n) => `<a href="#${n.id}">${n.numero}. ${esc(n.nome)}</a>`).join("")}</div>
    <div class="filtros__grupo" role="group" aria-label="Filtrar por formato"><span>Formato</span>
      <button type="button" data-filtro="todas" aria-pressed="true">Todos</button>
      <button type="button" data-filtro="grande" aria-pressed="false">Grandes formatos</button>
      <button type="button" data-filtro="medio" aria-pressed="false">A2 e A3+</button>
      <button type="button" data-filtro="pequeno" aria-pressed="false">A4</button>
    </div>
    <p id="estado-filtro" class="sr" aria-live="polite"></p>
  </nav>
  ${blocos}
</div>`,
  });
}

function paginaObra(o, i) {
  ROTA_ATUAL = rotaObra(o);
  zerarPos();
  const ant = obras[(i - 1 + obras.length) % obras.length], prox = obras[(i + 1) % obras.length];
  const rel = obras.filter((x) => x.nucleo === o.nucleo && x.slug !== o.slug).slice(0, 3);
  const extra = rel.length < 3 ? obras.filter((x) => x.papel === "protagonista" && x.slug !== o.slug && !rel.includes(x)).slice(0, 3 - rel.length) : [];
  const det = manifesto[`${o.slug}-detalhe`];
  const n = nucleo[o.nucleo];
  const url = abs(rotaObra(o));
  const ed0 = o.edicoes[0];
  const desc = `${o.titulo}, fotografia Fine Art de Alê Carnieri em ${o.local}. ${o.curatorial.split(". ")[0]}.`;
  const dim = ed0.formato.match(/([\d,]+)\s*×\s*([\d,]+)\s*cm/);
  const ld = {
    "@context": "https://schema.org", "@type": "VisualArtwork", name: o.titulo, url, image: abs(`og/${o.slug}.jpg`),
    creator: pessoa, artform: "Fotografia", artMedium: ed0.processo, artworkSurface: ed0.papel,
    locationCreated: { "@type": "Place", name: `${o.local}, ${o.pais}` }, description: o.curatorial, inLanguage: "pt-BR",
    ...(o.ano ? { dateCreated: o.ano } : {}),
    ...(dim ? { width: { "@type": "Distance", name: `${dim[1]} cm` }, height: { "@type": "Distance", name: `${dim[2]} cm` } } : {}),
  };
  return pagina({
    rota: rotaObra(o),
    titulo: o.titulo,
    descricao: desc,
    og: o.slug,
    tipoOg: "article",
    jsonld: [ld, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Obras", item: abs("obras/") }, { "@type": "ListItem", position: 2, name: o.titulo, item: url }] }],
    corpo: `
<div class="parede">
  <div class="parede__obra e-${o.escala}">
    <button type="button" data-ampliar="${maior(o.slug)}" data-alt="${esc(o.alt)}" aria-label="Ampliar a fotografia ${esc(o.titulo)}">
      ${imagem(o.slug, { alt: o.alt, carregar: "eager", prioridade: "high", sizes: o.escala === "grande" ? "92vw" : o.escala === "a4" ? "(min-width: 760px) 40vw, 90vw" : "(min-width: 760px) 62vw, 92vw" })}
    </button>
  </div>
  <p class="parede__dica" aria-hidden="true">Toque na imagem para ampliar</p>
</div>

<div class="conteudo">
  <section class="obra-cab">
    <div>
      <p class="rotulo"><a href="${L("obras/")}#${n.id}" style="text-decoration:none">Núcleo ${n.numero} · ${esc(n.nome)}</a></p>
      <h1>${esc(o.titulo)}</h1>
      <p class="id">${esc(idLinha(o))} · Fotografia de Alê Carnieri</p>
      ${o.exposicoes.map((x) => `<span class="selo">${esc(x)}</span>`).join("")}${o.serie ? `<span class="selo">${esc(o.serie)}</span>` : ""}
      <p class="lead" style="margin-top:1.4rem">${esc(o.curatorial)}</p>
      <div class="acoes">
        ${btnWa(MSG.obra(o), "Conversar sobre esta obra", "btn btn--cheio")}
        <a class="btn" href="${L("simulador/")}?obra=${o.slug}">Ver na sua parede</a>
        <a class="link-seta" href="${mailObra(o)}">Consultar por e-mail</a>
      </div>
    </div>
    <aside class="ficha" aria-labelledby="t-ficha">
      <h2 id="t-ficha">Ficha técnica${o.edicoes.length > 1 ? ` · ${o.edicoes.length} formatos` : ""}</h2>
      ${fichaTecnica(o)}
    </aside>
  </section>

  ${o.historia.length ? `<hr class="fio">

  <section class="bloco historia-bloco" aria-labelledby="t-hist">
    <div><p class="rotulo" id="t-hist">A fotografia</p></div>
    <div class="prosa historia" style="max-width:36rem">
      ${o.historia.map((p) => `<p>${inline(p)}</p>`).join("\n      ")}
      <p class="assina">Alê Carnieri</p>
    </div>
  </section>` : ""}

  ${paredeDe(o.slug).length ? `<section class="bloco--curto na-parede" aria-labelledby="t-par">
    <p class="rotulo" id="t-par">Na parede</p>
    <div class="na-parede__grade">${paredeDe(o.slug).map((p) => fotoParede({ ...p, obras: p.obras.filter((s) => s !== o.slug) }, { sizes: "(min-width: 900px) 60vw, 92vw" })).join("")}</div>
    <p class="nota-parede">Fotografia da obra impressa e emoldurada, na Casa Carnieri. Papel, moldura e montagem são definidos com o autor em cada consulta.</p>
  </section>` : ""}

  ${det ? `<section class="bloco--curto detalhe" aria-labelledby="t-det">
    <p class="rotulo" id="t-det">Detalhe</p>
    <figure>${imagem(`${o.slug}-detalhe`, { alt: `Detalhe ampliado de ${o.titulo}.`, sizes: "(min-width: 1360px) 1200px, 92vw" })}
    <figcaption>Recorte em tamanho real do arquivo original. É essa densidade de informação que sustenta a impressão em ${esc(formatoCurto(ed0.formato))}.</figcaption></figure>
  </section>` : ""}

  <section class="bloco--curto info3">
    <div><h2>Edição e documentação</h2><p>Informações sobre edição, autenticidade e documentação são apresentadas na consulta individual.</p>${o.exposicoes.length ? `<p>Exposição: ${esc(o.exposicoes.join("; "))}.</p>` : ""}</div>
    <div><h2>Impressão</h2><p>Impressa pelo autor na Casa Carnieri, com tintas pigmentadas sobre papel ${esc(papelSemGramatura(o))}. <a href="${L("impressao-fine-art/")}">Como as obras são impressas</a>.</p></div>
    <div><h2>Disponibilidade</h2><p>Formato, acabamento, prazo, frete e instalação são confirmados individualmente, diretamente com o autor.</p><p><a href="${wa(MSG.obra(o))}" ${EXT}>Conversar pelo WhatsApp</a> · <a href="${L("como-adquirir/")}">Como adquirir</a></p></div>
  </section>

  <nav class="vizinhas bloco--curto" aria-label="Obra anterior e próxima">
    <a href="${L(rotaObra(ant))}"><span>← Anterior</span><strong>${esc(ant.titulo)}</strong></a>
    <a class="dir" href="${L(rotaObra(prox))}"><span>Próxima →</span><strong>${esc(prox.titulo)}</strong></a>
  </nav>

  <section class="bloco--curto" aria-labelledby="t-rel">
    <p class="rotulo" id="t-rel">${rel.length ? `Também em ${esc(n.nome)}` : "Outras obras"}</p>
    <div class="relacionadas">
      ${[...rel, ...extra].map((x) => `<a href="${L(rotaObra(x))}"><figure>${imagem(x.slug, { alt: "", sizes: "(min-width: 900px) 30vw, 92vw" })}<figcaption><strong>${esc(x.titulo)}</strong>${esc(formatos(x))}</figcaption></figure></a>`).join("")}
    </div>
  </section>
</div>

<dialog class="ampliar" id="ampliar" aria-label="Fotografia ampliada">
  <button class="fechar" type="button">Fechar</button>
  <p>${esc(o.titulo)} · ${esc(idLinha(o))}</p>
  <img src="${maior(o.slug)}" alt="${esc(o.alt)}" loading="lazy" decoding="async">
</dialog>`,
  });
}

function paginaArtista() {
  ROTA_ATUAL = "artista/";
  const bio = txt("biografia_completa.md");
  const mani = txt("manifesto.md").split("\n\n").slice(1).map((p) => p.trim()).filter(Boolean);
  const expo = obras.filter((o) => o.exposicoes.length);
  return pagina({
    rota: "artista/",
    titulo: "O artista",
    descricao: "Alê Carnieri fotografa há mais de vinte anos pessoas, territórios, vento e água. Retratista, imprime as próprias obras na Casa Carnieri, em Curitiba.",
    og: "guerreiros-da-agua",
    jsonld: [{ "@context": "https://schema.org", ...pessoa, description: txt("biografia_curta.md").split("\n\n")[1].trim() }],
    corpo: `
<div class="conteudo">
  <header class="pagina-cab duas">
    <div><p class="rotulo">O artista</p><h1>Alê Carnieri</h1></div>
    <p class="lead" style="margin-top:0">Fotógrafo há mais de vinte anos. Retratista de formação, fotografa pessoas, territórios e memória, com a água e o vento sempre por perto.</p>
  </header>
  <div class="duas bloco--curto" style="padding-top:0">
    <figure class="artista-foto">
      ${imagem("artista-retrato", { alt: "Retrato de Alê Carnieri, de óculos e barba, com os braços apoiados sobre uma fotografia emoldurada.", sizes: "(min-width: 900px) 38vw, 92vw", carregar: "eager" })}
      <figcaption>Alê Carnieri</figcaption>
    </figure>
    <div class="prosa">${md(bio)}<div class="acoes">${btnWa(MSG.institucional, "Falar com Alê Carnieri", "btn btn--cheio")}</div></div>
  </div>
</div>
<hr class="fio">
<section class="conteudo bloco" aria-labelledby="t-man">
  <p class="rotulo" id="t-man">Manifesto</p>
  <div style="max-width:46rem">
    ${mani.map((p, k) => `<p class="${k === 0 ? "citacao" : "lead"}" style="${k === 0 ? "margin-bottom:2.5rem;max-width:none" : "margin-bottom:1.2rem"}">${inline(p)}</p>`).join("\n    ")}
  </div>
</section>
<section class="conteudo bloco--curto">
  <div class="duas duas--inv">
    <figure>${imagem("guerreiros-da-agua", { alt: porSlug["guerreiros-da-agua"].alt, sizes: "(min-width: 900px) 50vw, 92vw" })}<figcaption><em>Guerreiros da Água</em>, exposta na Bienal de Arte de Brasília, 2024.</figcaption></figure>
    <div><p class="rotulo">Exposição</p><p class="lead">Bienal de Arte de Brasília, 2024</p><p>${expo.map((o) => `<a href="${L(rotaObra(o))}">${esc(o.titulo)}</a>`).join(" · ")}</p>
    <div class="acoes"><a class="btn" href="${L("obras/")}">Conhecer as obras</a></div></div>
  </div>
</section>`,
  });
}

function paginaImpressao() {
  ROTA_ATUAL = "impressao-fine-art/";
  const sec = txt("impressao_fine_art.md").split(/^## /m).slice(1);
  const bloco = (s) => `<h2>${inline(s.split("\n")[0])}</h2>\n${md(s.split("\n").slice(1).join("\n"))}`;
  const pele = porSlug["pele-da-terra"];
  return pagina({
    rota: "impressao-fine-art/",
    titulo: "A Casa Carnieri, ateliê de impressão Fine Art",
    descricao: "A Casa Carnieri, em Curitiba: impressoras Canon imagePROGRAF PRO-4600 e PRO-1100, tintas pigmentadas, papéis Hahnemühle e Canson, provas de cor e obras emolduradas pelo próprio autor.",
    og: "o-olho-da-duna",
    corpo: `
<div class="conteudo">
  <header class="pagina-cab">
    <p class="rotulo">Casa Carnieri · Curitiba</p>
    <h1>Impressão Fine Art</h1>
    <p class="lead">A impressão é a última etapa de autoria da obra. Na Casa Carnieri, quem a faz é o próprio fotógrafo, do arquivo à moldura.</p>
    <div class="acoes">${btnWa(MSG.institucional, "Falar com Alê Carnieri", "btn btn--cheio")}<a class="link-seta" href="#t-parede">Ver obras emolduradas</a></div>
  </header>
</div>
<figure class="casa-larga" data-paralaxe="0.07">${imagem(casa.sala.img, { alt: casa.sala.alt, sizes: "(min-width: 1440px) 1360px, 100vw", carregar: "eager", prioridade: "high" })}<figcaption class="conteudo">${esc(casa.sala.legenda)}</figcaption></figure>
<section class="conteudo bloco--curto" aria-labelledby="t-bureau">
  <div class="duas"><div><p class="rotulo">O bureau</p><h2 id="t-bureau">Duas impressoras, um só critério</h2></div>
  <p class="lead">Toda obra é impressa aqui, com tintas pigmentadas Canon LUCIA PRO II e papéis de algodão e de conservação. Nada do que define a obra é terceirizado.</p></div>
  <div class="bureau">
    ${casa.impressoras.map((m) => `<figure class="revela">${imagem(m.img, { alt: m.alt, sizes: "(min-width: 900px) 44vw, 92vw" })}<figcaption><strong>${esc(m.nome)}</strong>${esc(m.texto)}</figcaption></figure>`).join("")}
  </div>
</section>
<div class="conteudo">
  <div class="duas bloco--curto" style="padding-top:0">
    <figure>${imagem("processo-prova-olho-da-duna", { alt: "Alê Carnieri, sorrindo, segura uma prova sem moldura de O Olho da Duna em grande formato, no ateliê da Casa Carnieri.", sizes: "(min-width: 900px) 40vw, 92vw", carregar: "eager" })}<figcaption>Prova em grande formato de <em>O Olho da Duna</em>, na Casa Carnieri.</figcaption></figure>
    <div class="prosa">${sec.slice(0, 3).map(bloco).join("\n")}</div>
  </div>
</div>
<section class="conteudo bloco--curto" aria-labelledby="t-parede">
  <p class="rotulo">Na parede</p>
  <h2 id="t-parede" style="max-width:22ch;margin-bottom:2.5rem">O resultado: obras impressas e emolduradas</h2>
  <div class="galeria-parede">${casa.parede.filter((p) => p.img !== "parede-canto").map((p, k) => fotoParede(p, { cls: `gp-${k + 1}`, sizes: k === 0 ? "(min-width: 900px) 66vw, 92vw" : "(min-width: 900px) 33vw, 92vw" })).join("")}</div>
  <div class="acoes">${btnWa(MSG.institucional, "Consultar disponibilidade", "btn btn--cheio")}<a class="btn" href="${L("arte-para-projetos/")}">Solicitar orientação para um projeto</a><a class="link-seta" href="${L("simulador/")}">Simular na sua parede</a></div>
</section>
<section class="chamada conteudo bloco--curto" aria-labelledby="t-art">
  <p class="rotulo">Para fotógrafos e artistas</p>
  <h2 id="t-art">As mesmas impressoras, para o seu trabalho</h2>
  <p class="lead">Fotógrafos, ilustradores e artistas imprimem na Casa Carnieri, em papel de algodão, com prova de cor e atendimento direto com Alê Carnieri.</p>
  <div class="acoes"><a class="btn btn--cheio" href="${L("impressao-fine-art-curitiba/")}">Imprimir meu trabalho</a></div>
</section>
<section class="conteudo bloco--curto" aria-labelledby="t-det">
  <p class="rotulo">Do arquivo ao papel</p>
  <h2 id="t-det" style="max-width:20ch;margin-bottom:2.5rem">O que a tela esconde, o papel mostra</h2>
  <div class="sequencia">
    <figure class="peca e-a2 pos-1 revela">${imagem("o-dono-do-silencio-detalhe", { alt: "Detalhe ampliado de O Dono do Silêncio: a ave escura sobre a crista lisa da duna.", sizes: "(min-width: 760px) 62vw, 92vw" })}<figcaption><strong><a href="${L("obras/o-dono-do-silencio/")}">O Dono do Silêncio</a></strong>Recorte em tamanho real do arquivo original. Na obra inteira, a ave é um ponto.</figcaption></figure>
    <figure class="peca e-a3 pos-7 revela">${imagem("guerreiros-da-agua-detalhe", { alt: "Detalhe ampliado de Guerreiros da Água: o corpo suspenso entre o galho e o rio, em preto e branco.", sizes: "(min-width: 760px) 46vw, 92vw" })}<figcaption><strong><a href="${L("obras/guerreiros-da-agua/")}">Guerreiros da Água</a></strong>O instante antes da água, em tamanho real.</figcaption></figure>
  </div>
</section>
<div class="conteudo">
  <div class="duas bloco--curto">
    <figure>${imagem(pele.slug, { alt: pele.alt, sizes: "(min-width: 900px) 40vw, 92vw" })}<figcaption><em>${esc(pele.titulo)}</em> · ${esc(formatos(pele))}</figcaption></figure>
    <div class="prosa">${sec.slice(3).map(bloco).join("\n")}
      <div class="acoes"><a class="btn btn--cheio" href="${L("obras/")}">Conhecer as obras</a><a class="link-seta" href="${L("como-adquirir/")}">Como adquirir e cuidados com a obra</a></div>
    </div>
  </div>
</div>`,
  });
}

function paginaProjetos() {
  ROTA_ATUAL = "colecionadores-e-projetos/";
  const col = txt("colecionadores.md"), arq = txt("arquitetos_e_projetos.md");
  const grandes = obras.filter((o) => categorias(o).includes("grande"));
  zerarPos();
  return pagina({
    rota: "colecionadores-e-projetos/",
    titulo: "Colecionadores e projetos",
    descricao: "Fotografias Fine Art para colecionadores, arquitetos, designers, hotéis, restaurantes, escritórios e projetos especiais: orientação de escala, papel, moldura e instalação.",
    og: "a-cidade-suspensa",
    corpo: `
<div class="conteudo">
  <header class="pagina-cab">
    <p class="rotulo">Colecionadores e projetos</p>
    <h1>A obra certa, na escala certa</h1>
    <p class="lead">Uma fotografia em grande formato muda um ambiente mais do que quase qualquer outro objeto. Por isso ela não deve entrar no projeto como acessório de última hora.</p>
  </header>
  <div class="duas bloco--curto" style="padding-top:0">
    <div><p class="rotulo">Para colecionadores</p><h2>Procedência, história e presença</h2></div>
    <div class="prosa">${md(col)}<div class="acoes">${btnWa(MSG.institucional, "Falar com Alê Carnieri", "btn btn--cheio")}<a class="btn" href="${L("obras/")}">Conhecer a obra</a></div></div>
  </div>
  <hr class="fio">
  <div class="duas bloco--curto">
    <div><p class="rotulo">Arquitetura, interiores e projetos especiais</p><h2>Orientação de escala, papel e instalação</h2></div>
    <div class="prosa">${md(arq.split("\n").slice(3).join("\n"))}<div class="acoes">${btnWa(MSG.projeto, "Conversar sobre um projeto", "btn btn--cheio")}<a class="btn" href="${mailto("Orientação para um projeto", MSG.projeto + "\n\n")}">Solicitar orientação por e-mail</a></div></div>
  </div>
</div>
<section class="conteudo bloco--curto" aria-labelledby="t-amb">
  <p class="rotulo" id="t-amb">Escala no ambiente</p>
  <div class="duas duas--inv">
    ${fotoParede(casa.parede.find((p) => p.img === "parede-dono-2"), { sizes: "(min-width: 900px) 55vw, 92vw" })}
    ${fotoParede(casa.parede.find((p) => p.img === "parede-canto"), { sizes: "(min-width: 900px) 35vw, 92vw" })}
  </div>
</section>
<section class="conteudo bloco--curto" aria-labelledby="t-gf">
  <p class="rotulo" id="t-gf">Obras em grande formato</p>
  <div class="sequencia">${grandes.map((o, k) => peca(o, { forcarEscala: k % 3 === 0 ? "grande" : "a3" })).join("\n")}</div>
</section>`,
  });
}

function paginaAquisicao() {
  ROTA_ATUAL = "como-adquirir/";
  const faq = secoes(txt("perguntas_frequentes.md"), 3);
  return pagina({
    rota: "como-adquirir/",
    titulo: "Como adquirir",
    descricao: "Como adquirir uma fotografia Fine Art de Alê Carnieri: consulta, disponibilidade, formato e acabamento, orçamento, produção e envio.",
    og: "o-olho-da-duna",
    corpo: `
<div class="conteudo">
  <header class="pagina-cab">
    <p class="rotulo">Aquisição</p>
    <h1>Como adquirir</h1>
    <p class="lead">Toda aquisição começa por uma conversa. Não há carrinho, nem pressa.</p>
    <div class="acoes">${btnWa(MSG.institucional, "Falar com Alê Carnieri", "btn btn--cheio")}<a class="btn" href="${mailGeral()}">Escrever por e-mail</a></div>
  </header>
  <div class="duas bloco--curto" style="padding-top:0"><div><h2>O caminho</h2></div><div class="prosa">${md(txt("como_adquirir.md"))}</div></div>
  <hr class="fio">
  <div class="duas bloco--curto"><div><h2>Edição e documentação</h2></div><div class="prosa">${md(txt("edicoes_e_documentacao.md"))}</div></div>
  <hr class="fio">
  <div class="duas bloco--curto"><div><h2>Perguntas frequentes</h2></div><div class="faq prosa">${faq.map((q) => `<div><h3>${inline(q.titulo)}</h3>${md(q.corpo)}</div>`).join("")}</div></div>
  <hr class="fio">
  <div class="duas bloco--curto"><div><h2>Cuidados com a obra</h2></div><div class="prosa">${md(txt("cuidados_com_a_obra.md"))}<div class="acoes">${btnWa(MSG.institucional, "Consultar disponibilidade", "btn btn--cheio")}</div></div></div>
</div>`,
  });
}

function paginaContato() {
  ROTA_ATUAL = "contato/";
  return pagina({
    rota: "contato/",
    titulo: "Contato",
    descricao: "Fale com Alê Carnieri pelo WhatsApp, por e-mail ou pelo Instagram para consultar uma obra ou conversar sobre um projeto. Curitiba, Paraná, Brasil.",
    og: "viver-e-navegar",
    corpo: `
<div class="conteudo">
  <header class="pagina-cab">
    <p class="rotulo">Contato</p>
    <h1>Falar com Alê Carnieri</h1>
    <p class="lead">A resposta vem do próprio autor. Edição, formatos e disponibilidade são confirmados individualmente.</p>
    <div class="acoes">${btnWa(MSG.institucional, "Falar com Alê Carnieri", "btn btn--cheio")}${btnWa(MSG.projeto, "Conversar sobre um projeto")}</div>
  </header>
  <div class="duas bloco--curto" style="padding-top:0">
    <dl class="contatos">
      <dt>WhatsApp</dt><dd>${linkWaTexto().replace(/>WhatsApp /, ">")}</dd>
      <dt>E-mail</dt><dd>${linkEmail()}</dd>
      <dt>Instagram</dt><dd>${linkIg("@alecarnieri")}</dd>
      <dt>Localização</dt><dd>${esc(C.localizacao)}</dd>
    </dl>
    <div>
      <form id="consulta" class="consulta" action="${mailGeral()}" method="post" enctype="text/plain" data-para="${esc(C.email)}">
        <p class="rotulo" style="margin-bottom:0">Ou escreva por e-mail</p>
        <div class="campo"><label for="f-nome">Nome</label><input id="f-nome" name="nome" type="text" autocomplete="name" required></div>
        <fieldset class="campo"><legend>Você é</legend><div class="opcoes">
          <label><input type="radio" name="perfil" value="colecionador" checked> Colecionador(a)</label>
          <label><input type="radio" name="perfil" value="arquitetura"> Arquitetura ou interiores</label>
          <label><input type="radio" name="perfil" value="hotelaria"> Hotel, pousada ou restaurante</label>
          <label><input type="radio" name="perfil" value="construtora"> Construtora ou incorporadora</label>
          <label><input type="radio" name="perfil" value="impressao"> Artista: quero imprimir meu trabalho</label>
          <label><input type="radio" name="perfil" value="projeto"> Projeto corporativo ou especial</label>
          <label><input type="radio" name="perfil" value="outro"> Outro</label>
        </div></fieldset>
        <div class="campo"><label for="f-obra">Obra de interesse</label>
          <select id="f-obra" name="obra"><option value="">Nenhuma em particular</option>${obras.map((o) => `<option value="${o.slug}" data-url="${abs(rotaObra(o))}">${esc(o.titulo)}</option>`).join("")}</select></div>
        <div class="campo"><label for="f-cidade">Cidade (para frete e instalação)</label><input id="f-cidade" name="cidade" type="text" autocomplete="address-level2"></div>
        <div class="campo"><label for="f-msg">Mensagem</label><textarea id="f-msg" name="mensagem" required></textarea></div>
        <div><button class="btn btn--cheio" type="submit">Abrir no meu e-mail</button></div>
        <p class="nota">Ao enviar, o seu aplicativo de e-mail abre com a mensagem pronta, já identificando a obra. Este site não recebe nem armazena os dados. <a href="${L("privacidade/")}">Privacidade</a>.</p>
        <p id="consulta-ok" class="nota" tabindex="-1" hidden>Se o aplicativo de e-mail não abriu, escreva diretamente para ${esc(C.email)}.</p>
      </form>
    </div>
  </div>
</div>`,
  });
}

function paginaPrivacidade() {
  ROTA_ATUAL = "privacidade/";
  return pagina({
    rota: "privacidade/",
    titulo: "Privacidade",
    descricao: "Como este site trata dados: sem cookies de rastreamento, sem analytics, sem venda de dados. Contato por WhatsApp e e-mail.",
    corpo: `
<div class="conteudo">
  <header class="pagina-cab"><p class="rotulo">Privacidade</p><h1>Privacidade</h1></header>
  <div class="prosa bloco--curto" style="padding-top:0;max-width:40rem">${md(txt("privacidade.md"))}</div>
</div>`,
  });
}

function pagina404() {
  return pagina({
    rota: "404.html",
    titulo: "Página não encontrada",
    descricao: "Página não encontrada.",
    indexar: false,
    corpo: `<div class="conteudo"><header class="pagina-cab"><p class="rotulo">404</p><h1>Esta página não permaneceu.</h1><p class="lead">As fotografias, sim.</p><div class="acoes"><a class="btn btn--cheio" href="/obras/">Ver as obras</a><a class="link-seta" href="/">Início</a></div></header></div>`,
  });
}

// ---------- execução ----------
fs.rmSync(SAIDA, { recursive: true, force: true });
fs.mkdirSync(SAIDA, { recursive: true });

escrever("index.html", home());
escrever("obras/index.html", paginaObras());
obras.forEach((o, i) => escrever(`obras/${o.slug}/index.html`, paginaObra(o, i)));
escrever("artista/index.html", paginaArtista());
escrever("impressao-fine-art/index.html", paginaImpressao());
escrever("colecionadores-e-projetos/index.html", paginaProjetos());
escrever("como-adquirir/index.html", paginaAquisicao());
escrever("contato/index.html", paginaContato());
escrever("privacidade/index.html", paginaPrivacidade());
const novas = criarPaginas({ RAIZ, pagina, imagem, L, A, abs, wa, btnWa, mailto, EXT, casa, obras, porSlug, manifesto, rotaObra, formatoCurto, pessoa, linkPdf, setRota: (r) => { ROTA_ATUAL = r; } });
escrever("arte-para-projetos/index.html", novas.projetos());
escrever("impressao-fine-art-curitiba/index.html", novas.artistas());
escrever("simulador/index.html", novas.simulador());
escrever("guias/index.html", novas.guiasIndice());
novas.guias.forEach((g) => escrever(`guias/${g.slug}/index.html`, novas.guia(g)));
if (!LOCAL) {
  // a 404 é servida em qualquer profundidade: usa caminhos absolutos a partir da raiz
  escrever("404.html", pagina404().replace(/(href|src|srcset)="(?!https?:|mailto:|\/|#)([^"]+)"/g, (m, a, v) => `${a}="/${v}"`));
}

// ativos
for (const f of ["site.css", "site.js", "simulador.js"]) copiar(path.join(RAIZ, "src/assets", f), path.join(SAIDA, "assets", f));
const FONTES = {
  "newsreader-300": "@fontsource/newsreader/files/newsreader-latin-300-normal.woff2",
  "newsreader-400": "@fontsource/newsreader/files/newsreader-latin-400-normal.woff2",
  "newsreader-400-italic": "@fontsource/newsreader/files/newsreader-latin-400-italic.woff2",
  "inter-400": "@fontsource/inter/files/inter-latin-400-normal.woff2",
  "inter-500": "@fontsource/inter/files/inter-latin-500-normal.woff2",
};
for (const [n, f] of Object.entries(FONTES)) copiar(path.join(RAIZ, "node_modules", f), path.join(SAIDA, "fonts", `${n}.woff2`));
copiar(path.join(RAIZ, "node_modules/@fontsource/newsreader/LICENSE"), path.join(SAIDA, "fonts/LICENCA-Newsreader-OFL.txt"));
copiar(path.join(RAIZ, "node_modules/@fontsource/inter/LICENSE"), path.join(SAIDA, "fonts/LICENCA-Inter-OFL.txt"));
for (const f of fs.readdirSync(path.join(IMG, "web"))) copiar(path.join(IMG, "web", f), path.join(SAIDA, "img", f));
for (const f of fs.readdirSync(path.join(IMG, "og"))) copiar(path.join(IMG, "og", f), path.join(SAIDA, "og", f));
for (const f of ["favicon.svg", "favicon-32.png", "apple-touch-icon.png"]) copiar(path.join(RAIZ, "src/assets", f), path.join(SAIDA, f));
if (TEM_PDF) copiar(PDF_ARQ, path.join(SAIDA, "catalogo", path.basename(PDF_ARQ)));
else if (site.mostrarCatalogo) console.warn("AVISO: catálogo PDF ausente em catalogo/; o botão de download foi omitido.");

if (!LOCAL) {
  const rotas = ["", "obras/", ...obras.map(rotaObra), "arte-para-projetos/", "impressao-fine-art-curitiba/", "simulador/", "impressao-fine-art/", "artista/", "colecionadores-e-projetos/", "como-adquirir/", "contato/", "guias/", ...novas.guias.map((g) => `guias/${g.slug}/`), "privacidade/"];
  const hoje = new Date().toISOString().slice(0, 10);
  escrever("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rotas.map((r) => { const o = obras.find((x) => rotaObra(x) === r); return `  <url><loc>${abs(r)}</loc><lastmod>${hoje}</lastmod>${o ? `<image:image><image:loc>${abs(`og/${o.slug}.jpg`)}</image:loc></image:image>` : ""}</url>`; }).join("\n")}\n</urlset>\n`);
  escrever("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${abs("sitemap.xml")}\n`);
}
console.log(`Site gerado em ${path.basename(SAIDA)}/ (${LOCAL ? "local" : "publicação"}): ${obras.length} obras · ${BASE}${TEM_PDF ? " · com catálogo" : " · sem catálogo"}.`);
