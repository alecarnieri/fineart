// Páginas de demanda: parcerias para projetos, impressão para artistas, simulador e guias.
// Recebe do build.mjs os utilitários de página, imagem e links (ctx), para manter um único gerador.
import fs from "node:fs";
import path from "node:path";
import { md, esc, inline } from "./md.mjs";

export function criarPaginas(ctx) {
  const { RAIZ, pagina, imagem, L, A, abs, wa, btnWa, mailto, EXT, casa, obras, porSlug, manifesto, rotaObra, formatoCurto, pessoa, linkPdf, setRota } = ctx;
  const guias = JSON.parse(fs.readFileSync(path.join(RAIZ, "data/guias.json"), "utf8"));
  const papeisDados = JSON.parse(fs.readFileSync(path.join(RAIZ, "data/papeis.json"), "utf8"));
  const EXT_N = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze"];
  const Cap = (s) => s[0].toUpperCase() + s.slice(1);
  const txtGuia = (s) => fs.readFileSync(path.join(RAIZ, "conteudo/guias", `${s}.md`), "utf8");
  /** links absolutos do markdown ("/rota/") viram links relativos, que funcionam também na versão local */
  const relativos = (html) => html.replace(/href="\/([^"#]*)(#[^"]*)?"/g, (m, r, h) => `href="${L(r)}${h || ""}"`);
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
      ["Provas de papel", "Quando necessárias, provas no papel escolhido para conferir cor e textura, previstas no orçamento."],
      ["Produção pelo autor", "Impressão, montagem e acabamento feitos e conferidos por Alê Carnieri, na Casa Carnieri, em Curitiba."],
      ["Entrega e instalação", "Frete e instalação combinados caso a caso, para Curitiba e outras cidades."],
    ];
    const faq = [
      ["Vocês fazem fotografias em tamanho sob medida?", "Sim, dentro do que cada imagem suporta. A impressora de grande formato da Casa Carnieri trabalha com rolos de até 44 polegadas (111,76 cm de largura nominal), e cada formato é estudado com o autor para preservar a qualidade da obra."],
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
      ["Prova e aprovação", "Definição de papel, formato, montagem e moldura, com provas quando necessárias."],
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

  // ---------- impressão Fine Art para clientes, fotógrafos e artistas ----------
  function artistas() {
    setRota("impressao-fine-art-curitiba/");
    const P = papeisDados;
    const fmt = (id) => P.formatos[id];
    const msgPapel = (p) => `Olá, Alê. Vi o ${p.nome} ${p.gramatura.replace(" g/m²", "")} no site e gostaria de um orçamento. Formato: __. Quantidade: __. Finalidade: __.`;
    const MSGI = {
      conversa: "Olá, Alê. Gostaria de conversar sobre a impressão de um trabalho na Casa Carnieri.",
      celular: "Olá, Alê. Tenho uma fotografia (feita no celular) e gostaria de avaliar as possibilidades de impressão, tamanho e acabamento.",
      especial: "Olá, Alê. Tenho um projeto de impressão e gostaria de conversar sobre papéis e acabamentos sob encomenda.",
    };
    const cartao = (p) => `<li class="papel-card revela" id="papel-${p.id}">
      ${p.imagem ? `${imagem(p.imagem.chave, { alt: p.imagem.alt, sizes: "(min-width: 1100px) 22vw, (min-width: 700px) 44vw, 92vw" })}<div class="papel-card__txt papel-card__txt--cab"><h4>${esc(p.nome)} <span>${esc(p.gramatura)}</span></h4></div>` : `<div class="papel-card__tipo"><span class="papel-card__marca">Hahnemühle</span><h4 class="papel-card__nome">${esc(p.nome.replace("Hahnemühle ", ""))} <span class="papel-card__g">${esc(p.gramatura)}</span></h4><span class="papel-card__acab">${esc(p.acabamento.split(",")[0])}</span></div>`}
      <div class="papel-card__txt">
        <p class="papel-card__meta">${esc(p.acabamento)} · ${esc(p.composicao)}</p>
        <p>${esc(p.superficie)} ${esc(p.descricao)}</p>
        <ul class="papel-card__fmts" aria-label="Formatos disponíveis">${p.formatos.map((f) => `<li title="${esc(fmt(f).medida)}">${esc(fmt(f).nome)}</li>`).join("")}</ul>
        ${p.notaFormato ? `<p class="nota">${esc(p.notaFormato)}</p>` : ""}
        <a class="link-seta" href="${wa(msgPapel(p))}" ${EXT} aria-label="Consultar o papel ${esc(p.nome)} ${esc(p.gramatura)} pelo WhatsApp (abre em nova aba)">Consultar este papel</a>
      </div>
    </li>`;
    const faq = [
      ["Posso imprimir uma foto feita com celular?", "Sim, muitas vezes. O tamanho possível depende da resolução, do foco, da compressão e da distância de observação. Envie o arquivo original para avaliação."],
      ["Qual o maior tamanho possível?", "A Canon imagePROGRAF PRO-4600 trabalha com rolos de até 44 polegadas (111,76 cm de largura nominal). A largura útil depende do papel, das margens e do acabamento, e o tamanho final depende do que o arquivo suporta."],
      ["Como escolher o papel?", "Pela imagem e pelo resultado desejado: superfície fosca ou brilhante, textura, tom do branco. Se preferir, a escolha é feita com você na conversa."],
      ["Posso conhecer amostras?", "Consulte disponibilidade de atendimento pelo WhatsApp."],
      ["Vocês imprimem ilustrações?", "Sim, a partir de um arquivo digital de boa qualidade. Obras feitas à mão precisam ser digitalizadas antes; reprodução fotográfica é avaliada e orçada à parte."],
      ["Posso contratar apenas a impressão?", "Sim. A impressão avulsa é a base do serviço. Montagem, moldura, embalagem especial, transporte e instalação são opcionais e orçados quando contratados."],
      ["Como funcionam as provas?", "Quando necessárias, as provas são previstas no orçamento, com formato e quantidade definidos para o projeto."],
      ["Vocês conseguem outros papéis?", "Para projetos especiais, podemos buscar outros suportes, sob encomenda, com orçamento, disponibilidade e prazo definidos caso a caso."],
      ["Como envio meu arquivo?", "Pelo arquivo original, por link de transferência (Google Drive, Dropbox, WeTransfer). JPEG de alta qualidade e TIFF são aceitos, com perfil de cor incorporado quando houver."],
      ["Como são definidos preço e prazo?", "Pelo papel, formato, quantidade, provas e acabamento escolhidos. O orçamento é feito diretamente com Alê Carnieri depois da avaliação do arquivo."],
    ];
    const [i1, i2] = casa.impressoras;
    const op = (v, t = v) => `<option value="${esc(v)}">${esc(t)}</option>`;
    return pagina({
      rota: "impressao-fine-art-curitiba/",
      titulo: "Impressão Fine Art em Curitiba · papéis Hahnemühle",
      descricao: "Impressão de fotografias, ilustrações e projetos em papéis Hahnemühle, em Curitiba, com orientação de Alê Carnieri do arquivo à impressão: papel, formato e acabamento escolhidos para cada imagem.",
      og: "casa-pro4600",
      jsonld: [
        { "@context": "https://schema.org", "@type": "Service", name: "Impressão Fine Art para fotografias, ilustrações e projetos", serviceType: "Impressão Fine Art", provider: negocio, areaServed: [{ "@type": "City", name: "Curitiba" }, "BR"], audience: { "@type": "Audience", audienceType: "Fotógrafos, ilustradores, artistas e pessoas com fotografias para imprimir" }, url: abs("impressao-fine-art-curitiba/") },
        faqLd(faq), migalhas([["Início", ""], ["Impressão Fine Art", "impressao-fine-art-curitiba/"]]),
      ],
      corpo: `
<div class="conteudo">
  <header class="pagina-cab">
    <p class="rotulo">Impressão Fine Art em Curitiba</p>
    <h1>Sua imagem. O papel certo. Outra presença.</h1>
    <p class="lead">Impressão para fotografias, ilustrações e projetos que pedem uma escolha cuidadosa de papel, formato e acabamento. Em Curitiba, com orientação de Alê Carnieri do arquivo à impressão.</p>
    <div class="acoes">${btnWa(MSGI.conversa, "Conversar sobre minha impressão", "btn btn--cheio")}<a class="btn" href="#papeis">Conhecer os papéis</a></div>
  </header>
</div>
<figure class="casa-larga" data-paralaxe="0.05">${imagem(casa.sala.img, { alt: casa.sala.alt, sizes: "(min-width: 1440px) 1360px, 100vw", carregar: "eager", prioridade: "high" })}<figcaption class="conteudo">${esc(casa.sala.legenda)}</figcaption></figure>

<section class="conteudo bloco--curto" aria-labelledby="t-orient">
  <div class="duas"><div><p class="rotulo">Do arquivo ao papel</p><h2 id="t-orient">Orientação antes da impressão</h2></div>
  <div><p class="lead">O equipamento sustenta a qualidade. O resultado depende das escolhas, e elas são acompanhadas por Alê Carnieri, fotógrafo há mais de vinte anos.</p>
  <ol class="passos passos--curtos">
    <li class="revela"><h3>Avaliar a imagem</h3><p>Resolução, foco, compressão, proporção e o tamanho que o arquivo realmente suporta.</p></li>
    <li class="revela"><h3>Escolher o suporte</h3><p>O papel que pode valorizar aquela imagem: superfície, textura, brilho e tom do branco.</p></li>
    <li class="revela"><h3>Definir formato e acabamento</h3><p>Tamanho, margens e, se houver interesse, montagem e moldura, conforme o uso.</p></li>
  </ol></div></div>
</section>

<section class="faixa-clara" aria-labelledby="t-cel">
  <div class="conteudo bloco--curto duas">
    <div><p class="rotulo">Fotografias pessoais</p><h2 id="t-cel">Pode estar no seu celular. Não precisa ficar só nele.</h2></div>
    <div class="prosa"><p class="lead">Uma viagem, um retrato de família, uma imagem que você sempre volta a olhar. Avaliamos o arquivo e orientamos as possibilidades de impressão, tamanho e acabamento.</p>
    <p>Nem todo arquivo comporta um grande formato: a avaliação considera resolução, foco, compressão, proporção e a distância de onde a imagem será vista.</p>
    <div class="acoes">${btnWa(MSGI.celular, "Avaliar minha fotografia", "btn btn--cheio")}</div></div>
  </div>
</section>

<section class="conteudo bloco--curto" id="papeis" aria-labelledby="t-papeis">
  <p class="rotulo">Papéis do laboratório</p>
  <h2 id="t-papeis" style="max-width:24ch">${Cap(EXT_N[P.papeis.length] || String(P.papeis.length))} papéis Hahnemühle, em quatro famílias</h2>
  <p class="lead" style="max-width:40rem;margin-top:1.2rem">Referência dos papéis e formatos com que o laboratório trabalha. A indicação de cada um é uma sugestão: a escolha depende da imagem e do resultado desejado. A disponibilidade de cada formato é confirmada no orçamento.</p>
  ${P.grupos.map((g) => { const lista = P.papeis.filter((p) => p.grupo === g.id); return lista.length ? `<div class="papel-grupo"><div class="papel-grupo__cab"><h3>${esc(g.nome)}</h3><p>${esc(g.texto)}</p></div><ul class="papel-cards">${lista.map(cartao).join("")}</ul></div>` : ""; }).join("")}
</section>

<section class="conteudo bloco--curto chamada" aria-labelledby="t-esp">
  <p class="rotulo">Sob encomenda</p>
  <h2 id="t-esp">Outros papéis. Projetos particulares.</h2>
  <p class="lead">Além dos papéis disponíveis no laboratório, podemos buscar outros suportes para projetos especiais. A escolha considera a imagem, a aplicação e o acabamento, com orçamento, disponibilidade e prazo definidos sob encomenda.</p>
  <div class="acoes">${btnWa(MSGI.especial, "Conversar sobre um projeto especial")}</div>
</section>

<hr class="fio">
<section class="conteudo bloco--curto" aria-labelledby="t-fmt">
  <div class="duas"><div><p class="rotulo">Formatos</p><h2 id="t-fmt">Folhas e rolos</h2></div>
  <div class="prosa">
    <dl class="formatos-lista">${Object.values(P.formatos).map((f) => `<dt>${esc(f.nome)}</dt><dd>${esc(f.medida)}</dd>`).join("")}</dl>
    <p>Nos papéis em rolo, formatos personalizados são possíveis mediante avaliação, conforme a largura do papel escolhido, a orientação, as bordas e o acabamento:</p>
    <ul class="papel-card__fmts papel-card__fmts--grande">${P.personalizados.map(([a, b]) => `<li>${a} × ${b} cm</li>`).join("")}</ul>
    <p>No rolo de 24″, a largura útil fica abaixo de 61 cm: 60 × 90 cm depende das margens e é confirmado antes da produção, e formatos com 70 cm ou mais de largura são feitos nos papéis de 44″. A largura nominal do rolo não é a largura útil garantida da impressão.</p>
    <p class="nota"><strong>Três medidas diferentes:</strong> a dimensão do papel, a área impressa (que pode ter margem) e a dimensão final com moldura, quando houver.</p>
  </div></div>
</section>

<section class="conteudo bloco--curto info3" aria-label="Provas, arquivos e acabamentos">
  <div><h2>Provas</h2><p>Quando necessárias, as provas são previstas no orçamento, com formato e quantidade definidos para o projeto.</p></div>
  <div><h2>Arquivos</h2><p>JPEG de alta qualidade ou TIFF, conforme a avaliação, com perfil de cor incorporado quando houver. Não é preciso converter para CMYK. Envie o original por link, para evitar compressão.</p><p>Tratamento, restauração, reprodução fotográfica e ajustes complexos são avaliados e orçados quando aplicáveis. <a href="${L("guias/como-preparar-arquivo-para-impressao-fine-art/")}">Como preparar o arquivo</a>.</p></div>
  <div><h2>Acabamentos</h2><p>A impressão pode ser avulsa. Montagem e moldura são possíveis conforme orçamento. Embalagem especial, transporte e instalação, somente quando contratados.</p></div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-equip">
  <div class="duas"><div><p class="rotulo">Equipamento</p><h2 id="t-equip">Duas impressoras Canon imagePROGRAF</h2></div>
  <p class="lead">Tintas pigmentadas Canon LUCIA PRO II, para folhas e para grandes formatos em rolo.</p></div>
  <div class="bureau">
    <figure class="revela">${imagem(i2.img, { alt: i2.alt, sizes: "(min-width: 900px) 44vw, 92vw" })}<figcaption><strong>${esc(i2.nome)}</strong>Folhas até A2.</figcaption></figure>
    <figure class="revela">${imagem(i1.img, { alt: i1.alt, sizes: "(min-width: 900px) 44vw, 92vw" })}<figcaption><strong>${esc(i1.nome)}</strong>Grandes formatos, em rolos de até 44 polegadas.</figcaption></figure>
  </div>
</section>

<section class="faixa-clara" aria-labelledby="t-orc">
  <div class="conteudo bloco--curto duas">
    <div><p class="rotulo">Orçamento</p><h2 id="t-orc">Conte o que você quer imprimir</h2>
      <p style="margin-top:1.2rem">Sem cadastro. Ao enviar, o WhatsApp abre com a mensagem pronta para Alê Carnieri. Este site não recebe nem armazena os dados.</p>
      <p class="nota">Seu arquivo, sua autoria: a impressão preserva a autoria de quem fez a imagem, e arquivos recebidos para impressão não são divulgados sem autorização.</p></div>
    <form id="orcamento" class="consulta" action="${wa(MSGI.conversa)}" method="get" data-wa="${esc(wa("").replace(/\?text=$/, ""))}">
      <div class="campo"><label for="o-oque">1 · O que deseja imprimir</label><input id="o-oque" name="oque" type="text" required placeholder="Ex.: fotografias de viagem, uma ilustração, uma série para exposição"></div>
      <div class="campo"><label for="o-tam">2 · Tamanho aproximado</label><select id="o-tam" name="tamanho">${op("Preciso de orientação")}${Object.values(P.formatos).filter((f) => f.tipo === "folha").map((f) => op(`${f.nome} (${f.medida})`)).join("")}${P.personalizados.map(([a, b]) => op(`${a} × ${b} cm`)).join("")}${op("Outro tamanho")}</select></div>
      <div class="campo"><label for="o-qtd">3 · Quantidade</label><input id="o-qtd" name="quantidade" type="number" min="1" step="1" value="1" inputmode="numeric"></div>
      <div class="campo"><label for="o-papel">4 · Papel</label><select id="o-papel" name="papel">${op("Quero ajuda para escolher")}${P.papeis.map((p) => op(`${p.nome} ${p.gramatura}`)).join("")}</select></div>
      <fieldset class="campo"><legend>5 · Acabamento</legend><div class="opcoes">
        <label><input type="radio" name="acabamento" value="Impressão avulsa" checked> Impressão avulsa</label>
        <label><input type="radio" name="acabamento" value="Tenho interesse em montagem ou moldura"> Tenho interesse em montagem ou moldura</label>
      </div></fieldset>
      <div class="campo"><label for="o-prazo">6 · Prazo desejado</label><input id="o-prazo" name="prazo" type="text" placeholder="Ex.: sem pressa, até o fim do mês"></div>
      <div><button class="btn btn--cheio" type="submit">Abrir conversa no WhatsApp</button></div>
    </form>
  </div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-faqa">
  <div class="duas"><div><p class="rotulo">Perguntas frequentes</p><h2 id="t-faqa">Antes de imprimir</h2></div>${faqHtml(faq)}</div>
</section>

<section class="conteudo bloco--curto" aria-labelledby="t-guiasa">
  <p class="rotulo" id="t-guiasa">Guias</p>
  <div class="guias guias--2">${guias.filter((g) => ["como-preparar-arquivo-para-impressao-fine-art", "o-que-e-impressao-fine-art"].includes(g.slug)).map(cartaoGuia).join("")}</div>
  <p class="nota" style="margin-top:2rem">Quer conhecer o ateliê e o processo das obras de Alê Carnieri? <a href="${L("impressao-fine-art/")}">A Casa Carnieri</a>.</p>
</section>

<section class="chamada conteudo bloco--curto" aria-labelledby="t-ctaa">
  <h2 id="t-ctaa">Vamos conversar sobre a sua impressão?</h2>
  <p class="lead">A resposta vem de quem vai acompanhar a impressão.</p>
  <div class="acoes">${btnWa(MSGI.conversa, "Conversar sobre minha impressão", "btn btn--cheio")}<a class="btn" href="${L("contato/")}?tipo=impressao">Escrever por e-mail</a></div>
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
