# Relatório de publicação · Casa Carnieri Fine Art

Publicação inicial: dezembro de 2026.

## Endereços

| Item | Valor |
|---|---|
| URL pública | https://alecarnieri-fineart.netlify.app |
| Repositório | https://github.com/alecarnieri/fineart |
| Projeto Netlify | `alecarnieri-fineart` (equipe Alexandre Carnieri) |
| Branch de produção | `main` |
| HTTPS | ativo, com redirecionamento automático de HTTP e HSTS |

## Build

| Item | Valor |
|---|---|
| Framework | gerador estático próprio em Node.js, sem framework |
| Node | 22 na Netlify (`netlify.toml`); compatível com 20 ou superior |
| Gerenciador de pacotes | npm (`package-lock.json`) |
| Instalação | `npm ci` |
| Build | `npm run build` |
| Pasta publicada | `dist` |
| Variáveis obrigatórias | nenhuma |
| Rotas | uma pasta por página (URLs limpas), sem fallback de SPA; páginas inexistentes recebem 404 real |
| Deploy contínuo | cada push em `main` dispara build e publicação (deploy key somente leitura + webhook de push) |

## Conteúdo publicado

- Páginas: início, obras, 19 páginas de obra, para projetos (arquitetura, interiores e hotelaria), impressão Fine Art para artistas, simulador, a Casa (impressão Fine Art), o artista, colecionadores e projetos, como adquirir, contato, guias (índice e 4 guias), privacidade e 404.
- Simulador: o visitante escolhe obra, formato, moldura e passe-partout, usa um ambiente desenhado ou a foto da própria parede (calibrada por uma régua), baixa a simulação e envia pelo WhatsApp. A foto é processada no navegador e não é enviada a nenhum servidor.
- Movimento: paralaxe discreta nas fotografias de ambiente e de abertura (as obras nunca são cortadas), cabeçalho que recolhe ao descer, entradas suaves. Tudo desativado quando o sistema pede menos movimento.
- SEO: dados estruturados (LocalBusiness, Service, FAQPage, Article, BreadcrumbList, VisualArtwork, WebApplication), sitemap com todas as rotas, títulos e descrições por página e imagens de compartilhamento próprias.
- Obras publicadas (19), em ordem curatorial: O Dono do Silêncio (abertura), Pele da Terra, O Olho da Duna, O Vento Tem Rosto, Viver é Navegar, A Linha de Piriquara, O Ofício das Águas, O Céu do Café, Antes de Nós, Guerreiros da Água, Ofício, A Lamparina, A Cidade Suspensa, The Quiet Walk, Make Art, Not Euros, A Taça, Entre a Tormenta e a Luz, O Trabocco e Antes que o Dia Comece (encerramento).
- Quatro núcleos: O Desenho do Vento, Quem Conhece o Caminho, Cidades em Camadas e O Que Permanece.
- Fotografias da Casa Carnieri (sala, impressoras Canon imagePROGRAF PRO-4600 e PRO-1100, obras emolduradas) na página de impressão, na home, em Colecionadores e projetos e na página de cada obra fotografada na parede. Provas de clientes que aparecem na mesa de trabalho foram desfocadas ou recortadas.
- Catálogo PDF digital, 44 páginas, cerca de 8,4 MB, com links de WhatsApp, e-mail, Instagram e site.

## Decisões públicas

- Valores não são exibidos no site nem no catálogo.
- Edição, tiragem e disponibilidade não são publicadas: são confirmadas individualmente.
- Informações sobre autenticidade e documentação são apresentadas na consulta individual.
- O ano só aparece quando está confirmado.
- Todas as obras do acervo estão publicadas, por decisão do autor.
- Obras disponíveis apenas em resolução de tela aparecem em tamanho moderado no site e no catálogo.
- Não há analytics, pixels, cookies de rastreamento, pop-ups nem widgets de terceiros.
- Contato por WhatsApp (link `wa.me` com mensagem pronta), e-mail (`mailto:`) e Instagram, sempre por ação do visitante.

## Testes realizados

| Teste | Resultado |
|---|---|
| Validação HTML (html-validate) em todas as páginas | sem erros |
| Links e imagens internas (cerca de 1.870 referências) | 0 quebrados |
| Instalação limpa a partir de um clone do repositório + build | ok |
| Larguras 320, 375, 390, 430, 768, 1024, 1440 e 1920 px em 11 páginas | sem rolagem horizontal nem elementos cortados |
| Menu móvel: abre, fecha, Esc, foco, rolagem própria | ok |
| Produção: rotas públicas (todas as do sitemap) | 200 |
| Produção: rota inexistente e arquivos de fonte (`/data`, `/src`, `/package.json`…) | 404 |
| Produção: sitemap, robots, PDF, Open Graph, fontes, AVIF | ok |
| Headers: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy | presentes |
| Console do navegador em produção | sem erros |
| Links de WhatsApp e e-mail por obra (título e URL codificados) | ok |
| Metadados das imagens publicadas | apenas autoria e direitos autorais; sem localização ou número de série |
| Busca por segredos e caminhos locais no repositório | nada encontrado |

## Como atualizar

- **Uma obra:** edite `data/obras.json` e, se for o caso, as imagens em `imagens/`. Veja o `README.md`.
- **Os textos:** `conteudo/*.md`.
- **O PDF:** `npm run catalogo`, depois `npm run build`.
- **Publicar:** `git add -A && git commit -m "…" && git push`. A Netlify publica sozinha.
- **Reverter:** na Netlify, **Deploys →** deploy anterior **→ Publish deploy**; ou `git revert <commit>` e push. Veja o `README_DEPLOY.md`.

## Histórico

| Commit | Descrição |
|---|---|
| `884f6d1` | primeira publicação do site e do catálogo |
| `c017c9d` | relatório de publicação e ligação do deploy contínuo |
| `8e97234` | verificação do deploy contínuo a partir do GitHub |
| `3c196ae` | acervo completo: 17 obras em quatro núcleos; catálogo com 40 páginas |
| `1ea6f9d` | O Trabocco e A Lamparina, com fichas provisórias; catálogo com 42 páginas |
| `f66b67f` | a Casa Carnieri: ateliê, impressoras e obras emolduradas no site e no catálogo (44 páginas) |
| (este) | parcerias para projetos, impressão para artistas, simulador de parede, guias, paralaxe e SEO estruturado |
