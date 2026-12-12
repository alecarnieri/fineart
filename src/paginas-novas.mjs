// Páginas de demanda: parcerias para projetos, impressão para artistas, simulador e guias.
// Recebe do build.mjs os utilitários de página, imagem e links (ctx), para manter um único gerador.
import fs from "node:fs";
import path from "node:path";
import { md, esc, inline } from "./md.mjs";

export function criarPaginas(ctx) {
  const { RAIZ, pagina, imagem, L, A, abs, wa, btnWa, mailto, EXT, casa, obras, porSlug, manifesto, rotaObra, formatoCurto, pessoa, linkPdf, setRota } = ctx;
  const guias = JSON.parse(fs.readFileSync(path.join(RAIZ, "data/guias.json"), "utf8"));
  const txtGuia = (s) => fs.readFileSync(path.join(RAIZ, "conteudo/guias", `${s}.md`), "utf8");
  /** links absolutos do markdown ("/rota/") viram links relativos, que funcionam também na versão local */
  const relativos = (html) => html.replace(/href="\/([^"]*)"/g, (m, r) => `href="${L(r)}"`);
  const parede = (k) => casa.parede.find((p) => p.img === k);

  const MSG = {
    parceria: "Olá, Alê. Trabalho com projetos (arquitetura, interiores ou hotelaria) e gostaria de conhecer a parceria da Casa Carnieri para fotografia Fine Art.",
    hotel: "Olá, Alê. Estou desenvolvendo um projeto de hotelaria e gostaria de conversar sobre fotografias Fine Art para os ambientes.",
    impressao: "Olá, Alê. Sou fotógrafo(a)/artista e gostaria de imprimir meu trabalho em Fine Art na Casa Carnieri. Posso te contar o projeto?",
  };

  const faqLd = (itens) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: itens.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  const faqHtml = (itens) => `<div class="faq prosa">${itens.map(([q, a]) => `<div><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join("")}</div>`;
  const migalhas = (itens) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: itens.map(([n, r], k) => ({ "@type": "ListItem", position: k + 1, name: n, item: abs(r) })) });
  const negocio = { "@type": "LocalBusiness", "@id": abs("#casa-carnieri"), name: "Casa Carnieri", url: abs(""), image: abs("og/casa-sala.jpg"), founder: pessoa, address: { "@type": "PostalAddress", addressLocality: "Curitiba", addressRegion: "PR", addressCountry: "BR" }, areaServed: "BR" };
  const cartaoGuia = (g) => `<a class="guia-card revela" href="${L(`guias/${g.slug}/`)}">${imagem(g.img, { alt: "", sizes: "(min-width: 900px) 30vw, 92vw" })}<span class="num">${esc(g.publico)}</span><h3>${esc(g.titulo)}</h3></a>`;
  const passos = (lista) => `<ol class="passos">${lista.map(([t, d]) => `<li class="revela"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>`;

  // ---------- parcerias: arquitetura, interiores, construtoras, hotelaria ----------
  function projetos() {
    setRota("arte-para-projetos/");
    const segmentos = [
      ["Arquitetos e designers de interiores", "Curadoria a partir da linguagem do projeto, com simulação no ambiente e ficha técnica pronta para o memorial."],
      ["Construtoras e incorporadoras", "Obras para apartamentos decorados, halls, lobbies e áreas comuns: a fotografia que apresenta o empreendimento."],
      ["Hotéis e pousadas", "Do lobby ao quarto, uma coleção com a identidade do lugar, em conjuntos coerentes e materiais que aguentam uso intenso."],
      ["Restaurantes, cafés e bares", "Grandes formatos que dão personalidade ao salão e aparecem bem em cada fotografia que o cliente posta."],
      ["Escritórios, clínicas e consultórios", "Imagens de silêncio e permanência para recepções, salas de reunião e espaços de espera."],
      ["Engenharia e gerenciamento de obra", "Especificação técnica, cronograma e fixação previstos junto com marcenaria e iluminação."],
    ];
    const recebe = [
      ["Curadoria por projeto", "Seleção de obras do acervo a partir da planta, das referências, da paleta e da luz de cada ambiente."],
      ["Simulação no ambiente", "As obras aplicadas na foto, no render ou na elevação do projeto, em escala, para apresentar ao cliente."],
      ["Ficha técnica para o memorial", "Formato, papel, tinta, montagem, moldura, vidro e fixação descritos para o caderno de especificações."],
      ["Provas de papel", "A cor e a textura conferidas no papel definitivo antes da produção. Nada é aprovado só na tela."],
      ["Produção pelo autor", "Impressão, montagem e acabamento feitos e conferidos por Alê Carnieri, na Casa Carnieri, em Curitiba."],
      ["Entrega e instalação", "Frete e instalação combinados caso a caso, para Curitiba e outras cidades."],
    ];
    const faq = [
      ["Vocês fazem fotografias em tamanho sob medida?", "Sim, dentro do que cada imagem suporta. A impressora de grande formato da Casa Carnieri trabalha com rolos de até 111,8 cm de largura, e cada formato é estudado com o autor para preservar a qualidade da obra."],
      ["Como funciona a simulação da obra no ambiente?", "Você pode usar o simulador do site com a foto da parede, ou enviar fotos, renders ou elevações do projeto. As obras são aplicadas em escala, identificadas como simulação, com proporção e enquadramento preservados."],
      ["A Casa Carnieri atende projetos fora de Curitiba?", "Sim. Frete, embalagem e instalação são combinados caso a caso, de acordo com o formato das obras e a cidade do projeto."],
      ["Posso especificar as obras no memorial descritivo?", "Sim. Cada obra tem ficha técnica com formato, papel, tinta pigmentada, montagem, moldura e vidro, pronta para o caderno de especificações."],
      ["Existem condições para profissionais parceiros?", "Sim. As condições de parceria para arquitetos, designers, construtoras e hotelaria são conversadas diretamente com Alê Carnieri, de acordo com o projeto."],
      ["A mesma imagem pode ser usada em vários quartos de um hotel?", "Quantidade, edição e variação de imagens entre os ambientes são definidas com o autor no início do projeto, para que a coleção tenha unidade sem repetição óbvia."],
    ];
    const grandes = obras.filter((o) => o.edicoes.some((e) => /^\d/.test(e.formato)));
    return pagina({
      rota: "arte-para-projetos/",
      titulo: "Fotografia Fine Art para arquitetos e hotelaria",
      descricao: "Parceria da Casa Carnieri com arquitetos, designers de interiores, construtoras, hotéis, pousadas e restaurantes: curadoria, simulação no ambiente, ficha técnica e fotografias Fine Art em grande formato, em Curitiba.",
      og: "parede-dono-2",
      jsonld: [
        { "@context": "https://schema.org", "@type": "Service", name: "Curadoria e fotografia Fine Art para projetos de arquitetura, interiores e hotelaria", serviceType: "Arte para projetos de arquitetura e interiores", provider: negocio, areaServed: "BR", audience: { "@type": "BusinessAudience", audienceType: "Arquitetos, designers de interiores, construtoras, hotéis, pousadas e restaurantes" }, url: abs("arte-para-projetos/") },
        faqLd(faq), migalhas([["Início", ""], ["Para projetos", "arte-para-projetos/"]]),
      ],
      corpo: `
<div class="conteudo">
  <header class="pagina-cab">
    <p class="rotulo">Parcerias · Arquitetura, interiores e hotelaria</p>
    <h1>A fotografia entra no projeto, não depois dele</h1>
    <p class="lead">Fotografias Fine Art de Alê Carnieri para arquitetos, designers de interiores, construtoras, hotéis e pousadas. Curadoria, simulação no ambiente e produção pelo próprio autor.</p>
    <div class="acoes">${btnWa(MSG.parceria, "Quero ser parceiro", "btn btn--cheio")}<a class="btn" href="${L("simulador/")}">Simular uma obra no ambiente</a></div>
  </header>
</div>
<figure class="casa-larga" data-paralaxe="0.07">${imagem("parede-dono-2", { alt: parede("parede-dono-2").alt, sizes: "(min-width: 1440px) 1360px, 100vw", carregar: "eager", prioridade: "high" })}<figcaption class="conteudo"><em>O Dono do Silêncio</em>, 100 × 150 cm, na Casa Carnieri. A escala muda o ambiente inteiro.</figcaption></figure>

<section class="conteudo bloco--curto" aria-labelledby="t-quem">
  <div class="duas"><div><p class="rotulo">Para quem</p><h2 id="t-quem">Quem projeta espaços</h2></div>
  <p class="lead">Uma obra autoral faz o que nenhum revestimento faz: dá ao ambiente uma história. A parceria existe para que ela entre cedo, com escala, luz e fixação pensadas junto com o resto.</p></div>
  <ul class="segmentos">${segmentos.map(([t, d]) => `<li class="revela"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ul>
</section>

<section class="faixa-escura" aria-labelledby="t-recebe">
  <div class="conteudo bloco--curto">
    <p class="rotulo">A parceria</p>
    <h2 id="t-recebe" style="max-width:20ch">O que o parceiro recebe</h2>
    <ul class="beneficios">${recebe.map(([t, d], k) => `<li class="revela"><span class="num">${String(k + 1).padStart(2, "0")}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ul>
    <div class="acoes">${btnWa(MSG.parceria, "Conversar sobre parceria", "btn btn--claro")}${linkPdf("link-seta link-seta--claro", "Baixar o catálogo para apresentar ao cliente")}</div>
  </div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-como">
  <div class="duas">
    <div><p class="rotulo">Como funciona</p><h2 id="t-como">Do briefing à parede</h2>
      <figure class="revela" style="margin-top:2.5rem" data-paralaxe="0.05">${imagem("parede-canto", { alt: parede("parede-canto").alt, sizes: "(min-width: 900px) 34vw, 92vw" })}<figcaption>${inline(parede("parede-canto").legenda)}</figcaption></figure>
    </div>
    ${passos([
      ["Briefing", "Planta, fotos ou renders dos ambientes, paleta, iluminação, prazo e o que o projeto quer contar."],
      ["Curadoria e simulação", "Seleção de obras do acervo e simulação em escala nos ambientes, para apresentar ao cliente."],
      ["Prova e aprovação", "Prova no papel definitivo, definição de formato, montagem, moldura e vidro."],
      ["Produção", "Impressão Fine Art com tintas pigmentadas, montagem de conservação e moldura, feitas pelo autor."],
      ["Entrega e instalação", "Embalagem, frete e instalação combinados com a obra e com o cronograma do projeto."],
    ])}
  </div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-hotel">
  <div class="duas duas--inv">
    ${(() => { const p = parede("parede-guerreiros-taca"); return `<figure class="parede-foto revela" data-paralaxe="0.05">${imagem(p.img, { alt: p.alt, sizes: "(min-width: 900px) 55vw, 92vw" })}<figcaption>${inline(p.legenda)}</figcaption></figure>`; })()}
    <div class="prosa">
      <p class="rotulo">Hotelaria</p>
      <h2 id="t-hotel">Do lobby ao quarto</h2>
      <p>No lobby, uma obra em grande formato define o tom do lugar. Nos corredores, uma sequência acompanha quem passa. Nos quartos, imagens da mesma família visual fazem cada hóspede ter um quarto que é só seu.</p>
      <p>Vento, água, território e as pessoas que conhecem o caminho: o acervo de Alê Carnieri nasceu no litoral, no sertão e nas cidades, e conversa com hotéis e pousadas que querem contar de onde o hóspede está.</p>
      <div class="acoes">${btnWa(MSG.hotel, "Projeto de hotelaria", "btn btn--cheio")}<a class="link-seta" href="${L("guias/fotografia-para-hoteis-e-pousadas/")}">Guia: arte para hotéis</a></div>
    </div>
  </div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-gf">
  <p class="rotulo">Prontas para grande formato</p>
  <h2 id="t-gf" style="max-width:22ch;margin-bottom:2.5rem">Obras pensadas para paredes grandes</h2>
  <div class="relacionadas">${grandes.map((o) => `<a href="${L(rotaObra(o))}"><figure>${imagem(o.slug, { alt: "", sizes: "(min-width: 900px) 30vw, 92vw" })}<figcaption><strong>${esc(o.titulo)}</strong>${esc(o.edicoes.filter((e) => /^\d/.test(e.formato)).map((e) => formatoCurto(e.formato)).join(" · "))}</figcaption></figure></a>`).join("")}</div>
  <p class="nota" style="margin-top:2rem">Outros formatos são estudados com o autor, sempre respeitando o que a imagem suporta. A obra não é ajustada para combinar com o sofá: o projeto escolhe a obra, e ela continua sendo do autor.</p>
</section>

<hr class="fio">
<section class="conteudo bloco--curto" aria-labelledby="t-faq">
  <div class="duas"><div><p class="rotulo">Perguntas frequentes</p><h2 id="t-faq">Antes de especificar</h2></div>${faqHtml(faq)}</div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-guias">
  <p class="rotulo" id="t-guias">Guias para projetos</p>
  <div class="guias">${guias.filter((g) => g.slug !== "como-preparar-arquivo-para-impressao-fine-art").map(cartaoGuia).join("")}</div>
</section>

<section class="chamada conteudo bloco--curto" aria-labelledby="t-cta">
  <h2 id="t-cta">Tem um projeto em andamento?</h2>
  <p class="lead">Envie a planta, as fotos ou o render. A conversa é direta com o autor.</p>
  <div class="acoes">${btnWa(MSG.parceria, "Falar com Alê Carnieri", "btn btn--cheio")}<a class="btn" href="${L("contato/")}?tipo=arquitetura">Escrever por e-mail</a></div>
</section>`,
    });
  }

  // ---------- impressão Fine Art para fotógrafos e artistas ----------
  function artistas() {
    setRota("impressao-fine-art-curitiba/");
    const papeis = [
      ["Hahnemühle Photo Rag", "Algodão", "Liso e fosco", "Fotografias com transições delicadas de luz, retratos, preto e branco suave.", "liso"],
      ["Hahnemühle Museum Etching", "Algodão", "Texturizado, papel de gravura", "Imagens com matéria: areia, pele, água, pedra. Ilustrações e reproduções de obras sobre papel.", "textura"],
      ["Canson Infinity", "Papel de conservação", "Para grandes formatos", "Obras em grande formato montadas sobre suporte rígido.", "acetinado"],
      ["Canson Matte", "Papel fosco", "Alta definição", "Formatos menores, provas e portfólios.", "fosco"],
    ];
    const faq = [
      ["Qual o tamanho máximo de impressão?", "A Canon imagePROGRAF PRO-4600 imprime em rolo de até 44 polegadas, ou 111,8 cm de largura. A PRO-1100 imprime folhas de até 17 polegadas de largura, como A2 e A3+."],
      ["Quais papéis estão disponíveis?", "Papéis de algodão e de conservação da Hahnemühle e da Canson, como Hahnemühle Photo Rag e Museum Etching. A escolha é feita com você, a partir da imagem e de como ela vai ser exposta."],
      ["Vocês imprimem ilustração e desenho?", "Sim, a partir de um arquivo digital de boa qualidade. Obras feitas à mão precisam ser digitalizadas antes, com scanner ou reprodução fotográfica adequada."],
      ["Posso ver uma prova antes da impressão final?", "Sim. A prova no papel definitivo é a forma de conferir cor, densidade e textura antes da impressão final."],
      ["Como envio os arquivos?", "Por link de transferência, como Google Drive, Dropbox ou WeTransfer, com o tamanho e o papel pretendidos. O guia de preparação de arquivo explica formato, perfil de cor e resolução."],
      ["Quanto custa e qual o prazo?", "Valores e prazos dependem do tamanho, do papel, da quantidade e do acabamento. O orçamento é feito diretamente com Alê Carnieri."],
    ];
    const [i1, i2] = casa.impressoras;
    return pagina({
      rota: "impressao-fine-art-curitiba/",
      titulo: "Impressão Fine Art em Curitiba para artistas",
      descricao: "Imprima suas fotografias, ilustrações e obras em papel de algodão Hahnemühle e Canson, com tintas pigmentadas nas Canon imagePROGRAF PRO-4600 e PRO-1100. Impressão Fine Art (giclée) em Curitiba, feita por um fotógrafo.",
      og: "casa-pro4600",
      jsonld: [
        { "@context": "https://schema.org", "@type": "Service", name: "Impressão Fine Art (giclée) para fotógrafos e artistas", serviceType: "Impressão Fine Art", provider: negocio, areaServed: [{ "@type": "City", name: "Curitiba" }, "BR"], audience: { "@type": "Audience", audienceType: "Fotógrafos, ilustradores, desenhistas e artistas visuais" }, url: abs("impressao-fine-art-curitiba/") },
        faqLd(faq), migalhas([["Início", ""], ["Impressão para artistas", "impressao-fine-art-curitiba/"]]),
      ],
      corpo: `
<div class="conteudo">
  <header class="pagina-cab">
    <p class="rotulo">Impressão Fine Art em Curitiba · Para fotógrafos e artistas</p>
    <h1>Seu trabalho merece o papel certo</h1>
    <p class="lead">Fotógrafos, ilustradores, desenhistas e artistas visuais imprimem na Casa Carnieri com o mesmo critério das obras de Alê Carnieri: tinta pigmentada, papel de algodão e prova de cor.</p>
    <div class="acoes">${btnWa(MSG.impressao, "Quero imprimir meu trabalho", "btn btn--cheio")}<a class="link-seta" href="${L("guias/como-preparar-arquivo-para-impressao-fine-art/")}">Como preparar o arquivo</a></div>
  </header>
</div>
<figure class="casa-larga" data-paralaxe="0.07">${imagem(casa.sala.img, { alt: casa.sala.alt, sizes: "(min-width: 1440px) 1360px, 100vw", carregar: "eager", prioridade: "high" })}<figcaption class="conteudo">${esc(casa.sala.legenda)}</figcaption></figure>

<section class="conteudo bloco--curto" aria-labelledby="t-por">
  <div class="duas"><div><p class="rotulo">Por que imprimir aqui</p><h2 id="t-por">Impressão feita por quem fotografa</h2></div>
  <div class="prosa"><p class="lead">Quem imprime decide o tom do preto, o quanto o branco do papel participa da imagem, a densidade das sombras. Na Casa Carnieri, essas decisões são tomadas por um fotógrafo, com você.</p>
  <ul class="lista-check"><li>Atendimento direto com Alê Carnieri, do arquivo ao acabamento.</li><li>Prova no papel definitivo antes da impressão final.</li><li>Orientação de arquivo: perfil de cor, resolução, margens e nitidez.</li><li>Impressão para exposições, editais, portfólios, vendas e presentes.</li></ul></div></div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-equip">
  <p class="rotulo">O equipamento</p>
  <h2 id="t-equip" style="max-width:22ch">Duas Canon imagePROGRAF, tintas LUCIA PRO II</h2>
  <div class="bureau">
    <figure class="revela">${imagem(i1.img, { alt: i1.alt, sizes: "(min-width: 900px) 44vw, 92vw" })}<figcaption><strong>${esc(i1.nome)}</strong>Grande formato, rolo de até 44 polegadas (111,8 cm). Doze tintas pigmentadas LUCIA PRO II, com <em>Chroma Optimizer</em> para pretos mais profundos.</figcaption></figure>
    <figure class="revela">${imagem(i2.img, { alt: i2.alt, sizes: "(min-width: 900px) 44vw, 92vw" })}<figcaption><strong>${esc(i2.nome)}</strong>Folhas de até 17 polegadas de largura, como A2 e A3+. Tintas pigmentadas LUCIA PRO II com <em>Chroma Optimizer</em>, para provas e tiragens em formato médio.</figcaption></figure>
  </div>
</section>

<section class="faixa-escura" aria-labelledby="t-papeis">
  <div class="conteudo bloco--curto">
    <p class="rotulo">Papéis</p>
    <h2 id="t-papeis" style="max-width:20ch">O papel é escolhido pela imagem</h2>
    <ul class="papeis">${papeis.map(([n, base, sup, uso, cls]) => `<li class="papel papel--${cls} revela"><span class="papel__amostra" aria-hidden="true"></span><h3>${esc(n)}</h3><dl><dt>Base</dt><dd>${esc(base)}</dd><dt>Superfície</dt><dd>${esc(sup)}</dd><dt>Indicado para</dt><dd>${esc(uso)}</dd></dl></li>`).join("")}</ul>
    <p class="nota nota--claro">Outros papéis das linhas Hahnemühle e Canson podem ser consultados. As amostras acima são ilustrativas; a textura real se conhece no papel.</p>
  </div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-fluxo">
  <div class="duas">
    <div><p class="rotulo">Como funciona</p><h2 id="t-fluxo">Do arquivo à impressão</h2>
      <figure class="revela" style="margin-top:2.5rem">${imagem("processo-prova-olho-da-duna", { alt: "Alê Carnieri segura uma prova em grande formato de O Olho da Duna, na Casa Carnieri.", sizes: "(min-width: 900px) 34vw, 92vw" })}<figcaption>Conferência de uma prova em grande formato.</figcaption></figure>
    </div>
    ${passos([
      ["Conte o projeto", "Pelo WhatsApp: o que vai imprimir, em que tamanho, para quê e onde vai ser exposto."],
      ["Envie os arquivos", "Por link de transferência, de preferência em TIFF 16 bits com perfil de cor incorporado."],
      ["Orçamento e papel", "Papel, formato, quantidade e acabamento definidos com você, com valores e prazo."],
      ["Prova", "Prova no papel definitivo para conferir cor, densidade e textura."],
      ["Impressão e retirada", "Impressão final, conferida uma a uma. Retirada em Curitiba ou envio combinado."],
    ])}
  </div>
</section>

<hr class="fio">
<section class="conteudo bloco--curto" aria-labelledby="t-faqa">
  <div class="duas"><div><p class="rotulo">Perguntas frequentes</p><h2 id="t-faqa">Antes de imprimir</h2></div>${faqHtml(faq)}</div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-guiasa">
  <p class="rotulo" id="t-guiasa">Guias</p>
  <div class="guias guias--2">${guias.filter((g) => ["como-preparar-arquivo-para-impressao-fine-art", "o-que-e-impressao-fine-art"].includes(g.slug)).map(cartaoGuia).join("")}</div>
</section>

<section class="chamada conteudo bloco--curto" aria-labelledby="t-ctaa">
  <h2 id="t-ctaa">Vamos imprimir o seu trabalho?</h2>
  <p class="lead">Conte o que você quer imprimir. A resposta vem de quem vai imprimir.</p>
  <div class="acoes">${btnWa(MSG.impressao, "Falar com Alê Carnieri", "btn btn--cheio")}<a class="btn" href="${L("contato/")}?tipo=impressao">Escrever por e-mail</a></div>
</section>`,
    });
  }

  // ---------- simulador: a obra na parede do cliente ----------
  function simulador() {
    setRota("simulador/");
    const dados = obras.map((o) => {
      const ws = manifesto[o.slug].web;
      const [w, h] = ws[ws.length - 1];
      const media = ws.find(([x]) => x >= 1200) || ws[ws.length - 1];
      const fmts = o.edicoes.map((e) => {
        const m = e.formato.match(/([\d,]+)\s*×\s*([\d,]+)\s*cm/);
        if (!m) return null;
        const a = parseFloat(m[1].replace(",", ".")), b = parseFloat(m[2].replace(",", "."));
        return { nome: e.formato.split(" · ").slice(0, 2).join(" · ").replace(/\s*\(.*\)$/, ""), longo: Math.max(a, b), passe: !/^\d/.test(e.formato) };
      }).filter(Boolean);
      return { slug: o.slug, titulo: o.titulo, img: A(`img/${o.slug}-${media[0]}.jpg`), mini: A(`img/${o.slug}-${ws[0][0]}.jpg`), r: +(w / h).toFixed(4), fmts, url: abs(rotaObra(o)) };
    });
    const json = JSON.stringify({ obras: dados, wa: wa("").replace(/\?text=$/, "") }).replace(/</g, "\\u003c");
    return pagina({
      rota: "simulador/",
      titulo: "Simulador: veja a obra na sua parede",
      descricao: "Simule uma fotografia Fine Art de Alê Carnieri na sua parede: envie a foto do ambiente, marque uma medida e veja a obra em escala real, com moldura e passe-partout. A foto não sai do seu aparelho.",
      og: "parede-canto",
      scripts: ["assets/simulador.js"],
      jsonld: [{ "@context": "https://schema.org", "@type": "WebApplication", name: "Simulador de obras na parede · Casa Carnieri", applicationCategory: "DesignApplication", operatingSystem: "Navegador", url: abs("simulador/"), offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" }, author: pessoa }, migalhas([["Início", ""], ["Simulador", "simulador/"]])],
      corpo: `
<div class="conteudo">
  <header class="pagina-cab pagina-cab--curta">
    <p class="rotulo">Simulador</p>
    <h1>Veja a obra na sua parede</h1>
    <p class="lead">Escolha uma obra, um formato e uma moldura. Use um dos ambientes de exemplo ou envie a foto da sua parede e marque uma medida conhecida.</p>
  </header>
</div>
<section class="conteudo sim" id="sim" aria-label="Simulador">
  <noscript><p class="nota">O simulador precisa de JavaScript ativado. Se preferir, envie a foto da parede pelo WhatsApp e a simulação é feita para você.</p></noscript>
  <div class="sim__palco-col">
    <div class="sim__palco" id="sim-palco" data-modo="cena">
      <div class="sim__fundo" id="sim-fundo"></div>
      <div class="sim__regua" id="sim-regua" hidden><span class="sim__ponta" data-ponta="a" tabindex="0" role="slider" aria-label="Início da medida"></span><span class="sim__linha"></span><span class="sim__ponta" data-ponta="b" tabindex="0" role="slider" aria-label="Fim da medida"></span><output class="sim__regua-leg" id="sim-regua-leg"></output></div>
      <div class="sim__obra" id="sim-obra" tabindex="0" role="img" aria-label="Obra simulada. Arraste para posicionar; use as setas do teclado para ajustar."><div class="sim__passe"><img id="sim-img" src="${dados[0].img}" alt=""></div></div>
    </div>
    <p class="sim__info" id="sim-info" aria-live="polite"></p>
    <p class="nota">Simulação: proporção e escala aproximadas. Cor, textura e brilho reais só no papel. A foto da sua parede é processada no seu aparelho e não é enviada a ninguém.</p>
  </div>
  <div class="sim__painel" id="sim-painel">
    <fieldset><legend>1 · Obra</legend><div class="sim__obras" id="sim-obras" role="radiogroup" aria-label="Obras"></div></fieldset>
    <fieldset><legend>2 · Formato</legend><div class="sim__opcoes" id="sim-fmts"></div>
      <label class="sim__custom" id="sim-custom-w" hidden>Lado maior, em cm <input type="number" id="sim-custom" min="20" max="300" step="1" value="120" inputmode="numeric"></label></fieldset>
    <fieldset><legend>3 · Acabamento</legend>
      <div class="sim__opcoes" id="sim-molduras">
        <label><input type="radio" name="moldura" value="preta" checked> Moldura preta</label>
        <label><input type="radio" name="moldura" value="branca"> Moldura branca</label>
        <label><input type="radio" name="moldura" value="madeira"> Madeira natural</label>
        <label><input type="radio" name="moldura" value="nenhuma"> Sem moldura</label>
      </div>
      <label class="sim__check"><input type="checkbox" id="sim-passe"> Passe-partout</label></fieldset>
    <fieldset><legend>4 · Ambiente</legend>
      <div class="sim__opcoes" id="sim-cenas">
        <label><input type="radio" name="cena" value="sala" checked> Sala</label>
        <label><input type="radio" name="cena" value="quarto"> Quarto</label>
        <label><input type="radio" name="cena" value="hall"> Hall</label>
        <label><input type="radio" name="cena" value="lobby"> Lobby</label>
      </div>
      <div class="sim__cores" id="sim-cores" role="radiogroup" aria-label="Cor da parede"></div>
      <div class="sim__foto">
        <label class="btn" for="sim-arquivo">Usar foto da minha parede</label>
        <input class="sr" type="file" id="sim-arquivo" accept="image/*">
        <div id="sim-calibra" hidden>
          <p class="nota">Arraste as pontas da régua sobre algo de medida conhecida (uma porta tem cerca de 80 cm; um sofá, 200 a 220 cm) e informe a medida.</p>
          <label class="sim__custom">Essa medida tem, em cm <input type="number" id="sim-medida" min="5" max="2000" step="1" value="80" inputmode="numeric"></label>
          <label class="sim__check"><input type="checkbox" id="sim-ver-regua" checked> Mostrar a régua</label>
        </div>
      </div>
    </fieldset>
    <div class="acoes">
      <button class="btn btn--cheio" type="button" id="sim-baixar">Baixar a simulação</button>
      <a class="btn" id="sim-wa" href="${wa("Olá, Alê. Fiz uma simulação no site da Casa Carnieri.")}" ${EXT}>Enviar ao Alê</a>
    </div>
    <p class="nota">Para enviar a imagem, baixe a simulação e anexe na conversa do WhatsApp.</p>
  </div>
</section>
<script type="application/json" id="sim-dados">${json}</script>

<section class="conteudo bloco--curto" aria-labelledby="t-dicas">
  <div class="duas"><div><p class="rotulo">Antes de decidir</p><h2 id="t-dicas">Três medidas que quase nunca falham</h2></div>
  <div class="prosa"><ul><li><strong>Sobre um móvel</strong>, a obra deve ocupar de dois terços a três quartos da largura dele, a 20 a 30 cm acima.</li><li><strong>Em parede livre</strong>, o centro da obra fica entre 145 e 155 cm do chão.</li><li><strong>Quanto mais longe</strong> a obra é vista, maior ela pode ser: a distância de leitura fica entre uma vez e meia e duas vezes a diagonal.</li></ul>
  <div class="acoes"><a class="link-seta" href="${L("guias/tamanho-de-quadro-para-parede/")}">Guia completo de tamanhos</a><a class="link-seta" href="${L("arte-para-projetos/")}">Simulação para projetos</a></div></div></div>
</section>`,
    });
  }

  // ---------- guias ----------
  function guiasIndice() {
    setRota("guias/");
    return pagina({
      rota: "guias/",
      titulo: "Guias de fotografia Fine Art, impressão e projetos",
      descricao: "Guias da Casa Carnieri: tamanho de quadro para cada parede, o que é impressão Fine Art, fotografia para hotéis e pousadas e como preparar arquivos para impressão.",
      og: "parede-dono-2",
      jsonld: [migalhas([["Início", ""], ["Guias", "guias/"]])],
      corpo: `
<div class="conteudo">
  <header class="pagina-cab"><p class="rotulo">Guias</p><h1>Para escolher, especificar e imprimir</h1>
  <p class="lead">O que se aprende em mais de vinte anos de fotografia e impressão, em textos curtos para colecionadores, arquitetos e artistas.</p></header>
  <div class="guias bloco--curto" style="padding-top:0">${guias.map(cartaoGuia).join("")}</div>
</div>`,
    });
  }

  function guia(g) {
    setRota(`guias/${g.slug}/`);
    const corpo = txtGuia(g.slug);
    const lead = corpo.split("\n\n")[1];
    const resto = corpo.split("\n\n").slice(2).join("\n\n");
    const outros = guias.filter((x) => x.slug !== g.slug);
    return pagina({
      rota: `guias/${g.slug}/`,
      titulo: g.seo || g.titulo,
      descricao: g.descricao,
      og: g.img,
      tipoOg: "article",
      jsonld: [{ "@context": "https://schema.org", "@type": "Article", headline: g.titulo, description: g.descricao, image: abs(`og/${g.img}.jpg`), author: pessoa, publisher: negocio, inLanguage: "pt-BR", mainEntityOfPage: abs(`guias/${g.slug}/`) }, migalhas([["Início", ""], ["Guias", "guias/"], [g.curto, `guias/${g.slug}/`]])],
      corpo: `
<article>
  <div class="conteudo">
    <header class="pagina-cab pagina-cab--guia"><p class="rotulo"><a href="${L("guias/")}" style="text-decoration:none">Guias</a> · ${esc(g.publico)}</p><h1>${esc(g.titulo)}</h1><p class="lead">${inline(lead)}</p><p class="nota">Por Alê Carnieri · Casa Carnieri, Curitiba</p></header>
  </div>
  <figure class="casa-larga casa-larga--baixa" data-paralaxe="0.08">${imagem(g.img, { alt: "", sizes: "(min-width: 1440px) 1360px, 100vw", carregar: "eager", prioridade: "high" })}</figure>
  <div class="conteudo"><div class="prosa prosa--guia bloco--curto">${relativos(md(resto))}</div></div>
</article>
<section class="conteudo bloco--curto" aria-labelledby="t-mais">
  <p class="rotulo" id="t-mais">Outros guias</p>
  <div class="guias">${outros.map(cartaoGuia).join("")}</div>
</section>`,
    });
  }

  return { projetos, artistas, simulador, guiasIndice, guia, guias };
}
