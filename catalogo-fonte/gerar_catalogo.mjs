// Gera o catálogo em HTML (fonte editável) e exporta o PDF via Google Chrome (puppeteer-core).
// Uso, na raiz do projeto:
//   npm run catalogo                       -> catalogo/CATALOGO_CASA_CARNIERI_FINE_ART_DIGITAL.pdf (publicado no site)
//   CATALOGO_IMAGENS_ALTA=<pasta> npm run catalogo:alta
//                                          -> catalogo-fonte/saida-alta/CATALOGO_CASA_CARNIERI_FINE_ART_ALTA.pdf (não versionado)
// A versão digital usa as imagens de imagens/web. A versão alta usa uma pasta externa de imagens <slug>.jpg em alta resolução.
// CHROME_PATH permite indicar outro executável do Chrome.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { md, inline, esc } from "../src/md.mjs";
import puppeteer from "puppeteer-core";

const FONTE = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(FONTE, "..");
const ler = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p), "utf8"));
const site = ler("data/site.json");
const C = ler("data/contato.json");
const obras = ler("data/obras.json").sort((a, b) => a.ordem - b.ordem);
const manifesto = ler("imagens/manifesto.json");
const txt = (n) => fs.readFileSync(path.join(RAIZ, "conteudo", n), "utf8");
const VERSAO = process.argv.includes("--alta") ? "alta" : "digital";
const ALTA = process.env.CATALOGO_IMAGENS_ALTA;
if (VERSAO === "alta" && !ALTA) { console.error("Defina CATALOGO_IMAGENS_ALTA com a pasta das imagens em alta resolução."); process.exit(1); }
const nucleo = Object.fromEntries(site.nucleos.map((n) => [n.id, n]));
const ANO = new Date().getFullYear();
const URL_SITE = site.siteUrl.replace(/\/$/, "");
const EXTENSO = ["zero", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove", "vinte"];
const Cap = (s) => s[0].toUpperCase() + s.slice(1);

const idLinha = (o) => `${o.local}, ${o.pais}${o.ano ? ` · ${o.ano}` : ""}`;
const urlObra = (o) => `${URL_SITE}/obras/${o.slug}/`;
const wa = (msg) => `https://wa.me/${C.whatsappNumero}?text=${encodeURIComponent(msg)}`;
const waObra = (o) => wa(`Olá, Alê. Conheci a obra ${o.titulo} pelo catálogo da Casa Carnieri e gostaria de consultar disponibilidade, formatos e valores.\n${urlObra(o)}`);
const waGeral = wa("Olá, Alê. Conheci seu trabalho Fine Art pelo catálogo da Casa Carnieri e gostaria de receber mais informações sobre as obras.");
const mailObra = (o) => `mailto:${C.email}?subject=${encodeURIComponent(`Consulta sobre a obra ${o.titulo}`)}&body=${encodeURIComponent(`Olá, Alê.\n\nConheci a obra ${o.titulo} pelo catálogo da Casa Carnieri e gostaria de consultar disponibilidade, formatos, acabamentos e valores.\n\n${urlObra(o)}\n\nObrigado.`)}`;

const maiorW = (k) => manifesto[k].web[manifesto[k].web.length - 1];
const src = (k) => (VERSAO === "alta" && fs.existsSync(path.join(ALTA, `${k}.jpg`)) ? "file://" + path.join(ALTA, `${k}.jpg`) : `../imagens/web/${k}-${maiorW(k)[0]}.jpg`);
const ratio = (k) => { const [w, h] = maiorW(k); return w / h; };
/** encaixa a imagem numa caixa (mm) sem cortar; limita também pela resolução real do arquivo (mín. 200 ppi) */
const caixa = (k, bw, bh) => {
  const r = ratio(k), maxMm = (maiorW(k)[0] / 200) * 25.4;
  let w = Math.min(bw, maxMm), h = w / r;
  if (h > bh) { h = bh; w = bh * r; }
  return { w, h };
};
const img = (k, alt, x, y, w, h) => `<span class="obra-img" style="left:${x.toFixed(2)}mm;top:${y.toFixed(2)}mm;width:${w.toFixed(2)}mm;height:${h.toFixed(2)}mm"><img src="${src(k)}" alt="${esc(alt)}"></span>`;

const paginas = [];
let num = 0;
const pg = (corpo, { cls = "", rodape = true } = {}) => { num += 1; paginas.push(`<section class="pg ${cls}">${corpo}${rodape ? `<div class="rodape"><span>Alê Carnieri · Casa Carnieri</span><span>${String(num).padStart(2, "0")}</span></div>` : ""}</section>`); return num; };

const ficha = (o) => `<div class="ficha">${o.edicoes.map((e) => `<div class="ed">${o.edicoes.length > 1 ? `<b>${esc(e.nome)}</b>` : ""}<dl>
  <dt>Formato</dt><dd>${esc(e.formato)}</dd><dt>Papel</dt><dd>${esc(e.papel)}</dd>
  <dt>Impressão</dt><dd>${esc(e.processo)}${e.impressora ? `, ${esc(e.impressora)}` : ""}</dd>
  <dt>Montagem</dt><dd>${esc(e.montagem)}</dd><dt>Acabamento</dt><dd>${esc(e.acabamento)}</dd></dl></div>`).join("")}
  <p class="leg" style="margin-top:3mm">Edição, formatos e disponibilidade confirmados individualmente.</p></div>`;
const selos = (o) => [...o.exposicoes, ...(o.serie ? [o.serie] : [])].map((s) => `<span class="selo">${esc(s)}</span>`).join("");
const cta = (o) => `<p class="cta"><a href="${waObra(o)}">Conversar sobre esta obra</a> &nbsp;·&nbsp; <a href="${mailObra(o)}">E-mail</a> &nbsp;·&nbsp; <a href="${urlObra(o)}">Ver no site</a></p>`;
const W = 174; // largura útil

// protagonista ou abertura: página-parede + página de texto
const dupla = (o) => {
  const { w, h } = caixa(o.slug, 180, 250);
  const ini = pg(img(o.slug, o.alt, (210 - w) / 2, (297 - h) / 2 - 4, w, h) + `<div class="rodape"><span>${esc(o.titulo)}</span><span></span></div>`, { cls: "pg--parede", rodape: false });
  pg(`<div class="m"><p class="rot">Núcleo ${nucleo[o.nucleo].numero} · ${esc(nucleo[o.nucleo].nome)}</p>
    <h2 class="ttl">${esc(o.titulo)}</h2><p class="id">${esc(idLinha(o))} · Fotografia de Alê Carnieri</p>${selos(o)}
    <p class="lead">${esc(o.curatorial)}</p>
    <div class="dois" style="margin-top:7mm"><div class="historia">${o.historia.map((p) => `<p>${inline(p)}</p>`).join("")}${o.historia.length ? `<p class="assina">Alê Carnieri</p>` : ""}</div>
    <div>${ficha(o)}${cta(o)}</div></div></div>`);
  return ini;
};
// obra de apoio: uma página
const simples = (o) => {
  const box = { grande: [W, 150], a2: [150, 145], a3: [118, 140], a4: [80, 108] }[o.escala];
  const { w, h } = caixa(o.slug, box[0], box[1]);
  const x = o.escala === "a4" ? (210 - w) / 2 : o.escala === "a3" ? 210 - 18 - w : 18;
  const y = 20 + (box[1] - h) / 2 + (o.escala === "a4" ? 14 : 0);
  const topoTexto = 20 + box[1] + (o.escala === "a4" ? 26 : 12);
  const trecho = o.historia.slice(0, 2);
  return pg(img(o.slug, o.alt, x, y, w, h) + `<div class="m" style="top:${topoTexto}mm">
    <div class="dois"><div><p class="rot">Núcleo ${nucleo[o.nucleo].numero} · ${esc(nucleo[o.nucleo].nome)}</p><h2 class="ttl" style="font-size:21pt">${esc(o.titulo)}</h2><p class="id">${esc(idLinha(o))}</p>${selos(o)}
      <p class="corpo" style="font:300 10.4pt/1.45 var(--serif)">${esc(o.curatorial)}</p>
      <div class="trecho" style="margin-top:3mm">${trecho.map((p) => `<p>${inline(p)}</p>`).join("")}</div></div>
    <div>${ficha(o)}${cta(o)}</div></div></div>`);
};

// ---------- montagem ----------
const abertura = obras.find((o) => o.papel === "abertura"), fim = obras.find((o) => o.papel === "encerramento");
const capaH = 210 / ratio(abertura.slug);
pg(`<div class="capa__img"><img src="${src(abertura.slug)}" alt="${esc(abertura.alt)}" style="height:${capaH.toFixed(2)}mm"></div>
  <div class="capa__txt"><p class="rot">Fotografia Fine Art</p><h1>Alê Carnieri</h1><p class="lead" style="margin-top:4mm">Acervo · Casa Carnieri</p></div>
  <div class="capa__rodape"><span>Curitiba · Paraná · Brasil</span><span>${ANO}</span></div>`, { rodape: false });
pg(`<div class="frase"><p>${esc(site.assinatura)}</p></div>`, { rodape: false });

const retrato = caixa("artista-retrato", 78, 120);
pg(img("artista-retrato", "Retrato de Alê Carnieri com uma fotografia emoldurada.", 18, 20, retrato.w, retrato.h) +
  `<div class="m" style="left:${(18 + retrato.w + 10).toFixed(1)}mm"><p class="rot">O artista</p><h2 class="grande-t" style="font-size:26pt">Alê Carnieri</h2><div class="txt corpo">${md(txt("biografia_curta.md"))}</div></div>
   <div class="m" style="top:${(20 + retrato.h + 14).toFixed(1)}mm"><p class="rot">Manifesto</p><div class="txt historia" style="columns:2;column-gap:9mm">${md(txt("manifesto.md"))}</div></div>`);

pg(`<div class="m"><p class="rot">O acervo</p><h2 class="grande-t">Quem conhece o lugar onde está?</h2><div class="txt historia" style="max-width:135mm">${md(txt("texto_curatorial.md"))}</div></div>`);

// sumário: calculado depois; reservamos a página
const idxSumario = paginas.length; pg("");

const indice = {};
indice[abertura.slug] = dupla(abertura);
for (const n of site.nucleos) {
  const lista = obras.filter((o) => o.nucleo === n.id && o.slug !== abertura.slug && o.slug !== fim.slug);
  indice["nuc-" + n.id] = pg(`<div class="nuc"><p class="num">${n.numero}</p><h2>${esc(n.nome)}</h2><p class="lead">${esc(n.texto)}</p>
    <ol>${obras.filter((o) => o.nucleo === n.id).map((o) => `<li>${esc(o.titulo)}</li>`).join("")}</ol></div>`, { cls: "pg--parede" });
  for (const o of lista) indice[o.slug] = o.papel === "protagonista" || o.edicoes.length > 2 ? dupla(o) : simples(o);
}
indice[fim.slug] = simples(fim);

// detalhe: prova de nitidez
const det = caixa("o-dono-do-silencio-detalhe", W, 130);
pg(`<div class="m"><p class="rot">Do arquivo ao papel</p><h2 class="grande-t" style="font-size:24pt">O que a tela esconde, o papel mostra</h2></div>` +
  img("o-dono-do-silencio-detalhe", "Detalhe ampliado de O Dono do Silêncio: a ave sobre a duna.", 18, 58, det.w, det.h) +
  `<div class="m" style="top:${(58 + det.h + 6).toFixed(1)}mm"><p class="leg"><strong>O Dono do Silêncio · detalhe</strong>Recorte em tamanho real do arquivo original. Na obra inteira, a ave é um ponto. Na impressão em grande formato, ela volta a ser ave.</p></div>`);

// impressão Fine Art e processo
const imp = txt("impressao_fine_art.md").split(/^## /m).slice(1);
const bloco = (s) => `<h2>${inline(s.split("\n")[0])}</h2>${md(s.split("\n").slice(1).join("\n"))}`;
const pd = caixa("processo-prova-olho-da-duna", 70, 105);
pg(`<div class="m"><p class="rot">Casa Carnieri</p><h2 class="grande-t">Impressão Fine Art</h2></div>` + img("processo-prova-olho-da-duna", "Alê Carnieri segura uma prova em grande formato de O Olho da Duna.", 18, 52, pd.w, pd.h) +
  `<div class="m" style="top:52mm;left:${(18 + pd.w + 9).toFixed(1)}mm"><div class="txt corpo">${imp.slice(0, 3).map(bloco).join("")}</div></div>`);
pg(`<div class="m"><p class="rot">O processo da Casa Carnieri</p><div class="txt corpo colunas">${imp.slice(3).map(bloco).join("")}<h2>Casa Carnieri</h2>${md(txt("casa_carnieri.md"))}</div></div>`);

// colecionadores e projetos
pg(`<div class="m"><p class="rot">Colecionadores e projetos</p><h2 class="grande-t">A obra certa, na escala certa</h2>
  <div class="dois"><div class="txt corpo"><h2>Para colecionadores</h2>${md(txt("colecionadores.md"))}</div><div class="txt corpo">${md(txt("arquitetos_e_projetos.md").replace(/^# .*$/m, "## Para arquitetos e projetos"))}</div></div></div>`);

// como adquirir
pg(`<div class="m"><p class="rot">Aquisição</p><h2 class="grande-t">Como adquirir</h2><div class="dois"><div class="txt corpo">${md(txt("como_adquirir.md"))}<h2>Edição e documentação</h2>${md(txt("edicoes_e_documentacao.md"))}</div>
  <div class="txt corpo"><h2>Cuidados com a obra</h2>${md(txt("cuidados_com_a_obra.md"))}</div></div></div>`);

// contato
const vn = obras.find((o) => o.slug === "viver-e-navegar") || abertura;
const cv = caixa(vn.slug, 70, 110);
pg(img(vn.slug, vn.alt, 210 - 18 - cv.w, 20, cv.w, cv.h) +
  `<div class="m" style="right:${(18 + cv.w + 10).toFixed(1)}mm"><p class="rot">Contato</p><h2 class="grande-t" style="font-size:26pt">Falar com Alê Carnieri</h2>
  <p class="lead">A resposta vem do próprio autor.</p><p class="corpo">Edição, formatos e disponibilidade são confirmados individualmente.</p>
  <dl class="contato"><dt>WhatsApp</dt><dd><a href="${waGeral}">${esc(C.whatsapp)}</a></dd><dt>E-mail</dt><dd><a href="mailto:${C.email}">${esc(C.email)}</a></dd><dt>Instagram</dt><dd><a href="${C.instagram}">@alecarnieri</a></dd><dt>Site</dt><dd><a href="${URL_SITE}/">${URL_SITE.replace(/^https?:\/\//, "")}</a></dd><dt>Localização</dt><dd>${esc(C.localizacao)}</dd></dl></div>
  <div class="m" style="top:250mm"><p class="leg">© ${ANO} Alê Carnieri. Todas as imagens são protegidas por direitos autorais. Reprodução proibida sem autorização.</p></div>`);

// encerramento visual
const quatro = caixa("o-dono-do-silencio-detalhe", 210, 297);
pg(img("o-dono-do-silencio-detalhe", "Detalhe de O Dono do Silêncio.", (210 - quatro.w) / 2, (297 - quatro.h) / 2 - 20, quatro.w, quatro.h) +
  `<div class="m" style="top:auto;bottom:24mm"><p class="serif" style="font-size:20pt;text-align:center">${esc(site.assinatura)}</p></div>`, { cls: "pg--escura", rodape: false });

// sumário
const linhaSum = (o) => `<li><span>${esc(o.titulo)}</span><span>${String(indice[o.slug]).padStart(2, "0")}</span></li>`;
paginas[idxSumario] = `<section class="pg"><div class="m"><p class="rot">Sumário</p><h2 class="grande-t">${Cap(EXTENSO[obras.length])} obras, ${EXTENSO[site.nucleos.length]} núcleos</h2>
  <ul class="sum"><li><span class="n">·</span><div><h3>Abertura</h3><ul>${linhaSum(abertura)}</ul></div></li>
  ${site.nucleos.map((n) => `<li><span class="n">${n.numero}</span><div><h3>${esc(n.nome)}</h3><ul>${obras.filter((o) => o.nucleo === n.id && o !== abertura && o !== fim).map(linhaSum).join("")}</ul></div></li>`).join("")}
  <li><span class="n">·</span><div><h3>Encerramento</h3><ul>${linhaSum(fim)}</ul></div></li></ul></div>
  <div class="rodape"><span>Alê Carnieri · Casa Carnieri</span><span>${String(idxSumario + 1).padStart(2, "0")}</span></div></section>`;

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Alê Carnieri · Catálogo Casa Carnieri Fine Art</title>
<meta name="author" content="Alê Carnieri"><link rel="stylesheet" href="catalogo.css"></head><body>
${paginas.join("\n")}
</body></html>`;
const arq = path.join(FONTE, `catalogo_${VERSAO}.html`);
fs.writeFileSync(arq, html);

const destino = VERSAO === "alta"
  ? path.join(FONTE, "saida-alta", "CATALOGO_CASA_CARNIERI_FINE_ART_ALTA.pdf")
  : path.join(RAIZ, "catalogo", "CATALOGO_CASA_CARNIERI_FINE_ART_DIGITAL.pdf");
const chrome = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const nav = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--allow-file-access-from-files"] });
const p = await nav.newPage();
await p.goto("file://" + arq, { waitUntil: "networkidle0", timeout: 120000 });
await p.evaluate(() => document.fonts.ready);
fs.mkdirSync(path.dirname(destino), { recursive: true });
await p.pdf({ path: destino, width: "210mm", height: "297mm", printBackground: true, preferCSSPageSize: true, tagged: true, outline: false });
await nav.close();
console.log(`${path.basename(destino)}: ${paginas.length} páginas, ${(fs.statSync(destino).size / 1048576).toFixed(1)} MB`);
