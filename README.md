# Casa Carnieri Fine Art

Site e catálogo das fotografias Fine Art de **Alê Carnieri**, impressas na Casa Carnieri, em Curitiba.

> Fotografo o que merece permanecer.

## Tecnologia

- Gerador estático próprio em Node.js (ES modules), sem framework e sem JavaScript obrigatório no navegador.
- HTML semântico, CSS próprio e um único script pequeno (`src/assets/site.js`) para menu, ampliação de imagem e filtros.
- Fontes Newsreader e Inter (SIL Open Font License), servidas pelo próprio site a partir dos pacotes `@fontsource`.
- Imagens responsivas em AVIF, WebP e JPEG, já otimizadas e sem metadados de localização.
- Catálogo PDF gerado a partir de HTML com `puppeteer-core` e o Google Chrome instalado na máquina.

## Requisitos

- Node.js 20 ou superior (a Netlify usa a versão 22).
- npm.
- Google Chrome, apenas para gerar o catálogo PDF.

## Instalação

```bash
npm ci
```

## Desenvolvimento

```bash
npm run build      # gera dist/
npm run servir     # serve dist/ em http://localhost:4173
```

`npm run build:local` gera `dist-local/`, uma versão que abre direto do disco (sem servidor).

## Build de produção

```bash
npm run checar     # build + validação de HTML
```

A pasta publicada é `dist/`.

## Estrutura

```
data/
  site.json         nome, frase, URL pública, núcleos curatoriais, chaves de exibição
  contato.json      WhatsApp, e-mail, Instagram, localização
  obras.json        obras publicadas: textos, ficha técnica, ordem e papel curatorial
conteudo/           textos institucionais em Markdown (artista, impressão, aquisição, privacidade…)
imagens/
  web/              derivados responsivos (AVIF, WebP, JPEG) de cada obra
  og/               imagens 1200 × 630 para compartilhamento
  manifesto.json    larguras disponíveis de cada imagem
catalogo/           PDF digital publicado no site
catalogo-fonte/     fonte editável do catálogo (HTML, CSS e gerador)
src/
  build.mjs         gerador do site
  md.mjs            conversor Markdown mínimo
  assets/           CSS, JS e favicons
netlify.toml        build, headers de segurança e cache
```

## Atualizar uma obra

1. Edite a obra em `data/obras.json` (título, local, ano, texto curatorial, história, ficha técnica, ordem, núcleo).
   - `ano` fica `null` quando não está confirmado; nesse caso ele não aparece.
   - `papel` pode ser `abertura`, `protagonista`, `apoio` ou `encerramento`.
   - `escala` (`grande`, `a2`, `a3`, `a4`) define o tamanho com que a obra aparece nas sequências.
2. Para uma obra nova, acrescente as imagens em `imagens/web/` (`<slug>-<largura>.avif|webp|jpg`), a imagem `imagens/og/<slug>.jpg` e a entrada correspondente em `imagens/manifesto.json`.
3. Rode `npm run checar` e confira a página em `dist/obras/<slug>/`.

## Atualizar os textos

Os textos institucionais estão em `conteudo/*.md`. Os textos de cada obra estão em `data/obras.json`. Os núcleos estão em `data/site.json`.

## Atualizar o PDF

```bash
npm run catalogo
```

Gera `catalogo/CATALOGO_CASA_CARNIERI_FINE_ART_DIGITAL.pdf` (publicado no site) e a fonte editável `catalogo-fonte/catalogo_digital.html`.

A versão em alta resolução usa uma pasta externa de imagens, que não faz parte do repositório:

```bash
CATALOGO_IMAGENS_ALTA=/caminho/das/imagens npm run catalogo:alta
```

Depois de gerar o PDF, rode `npm run build` para que o site publique a versão nova.

## Valores

O site não mostra valores (`mostrarPrecos: false` em `data/site.json`). Nenhuma informação de custo ou negociação faz parte deste repositório.

## Direitos

© Alê Carnieri. Todas as fotografias e textos são protegidos por direitos autorais (Lei nº 9.610/1998). O código do site pode ser consultado, mas as imagens e os textos não podem ser reproduzidos sem autorização.
