# Publicação · Casa Carnieri Fine Art

## Onde está

| Item | Valor |
|---|---|
| Repositório | https://github.com/alecarnieri/fineart |
| Branch de produção | `main` |
| Hospedagem | Netlify, projeto `alecarnieri-fineart` |
| URL pública | https://alecarnieri-fineart.netlify.app |
| Build command | `npm run build` |
| Pasta publicada | `dist` |
| Node | 22 (definido em `netlify.toml`) |
| Instalação | automática pela Netlify (`npm ci`, a partir do `package-lock.json`) |
| Ligação com o GitHub | deploy key somente leitura no repositório + webhook de push para a Netlify |

## Deploy automático

Cada `git push` para `main` dispara um build e uma publicação na Netlify. Não há etapa manual.

```bash
git add -A
git commit -m "descreva a alteração"
git push
```

O andamento aparece em **app.netlify.com → alecarnieri-fineart → Deploys**.

## Deploy manual (sem passar pelo GitHub)

Só para emergências, com a Netlify CLI autenticada:

```bash
npm run build
netlify deploy --prod --dir=dist
```

Um deploy manual é sobrescrito pelo próximo push em `main`.

## Domínio próprio

O endereço público do site é lido em cada build, nesta ordem:
1. variável `URL_PUBLICA`, se existir;
2. domínio principal configurado na Netlify (variável `URL`, só em produção);
3. `siteUrl` em `data/site.json`.

Para usar um domínio próprio: em **Domain management**, adicione o domínio; crie no DNS um **CNAME** do subdomínio para `alecarnieri-fineart.netlify.app` (no Cloudflare, com proxy desligado); espere o certificado HTTPS; marque o domínio como **primary domain** e faça **Trigger deploy**. O canonical, o sitemap e o Open Graph passam a usar o domínio novo, e o endereço `netlify.app` redireciona para ele. Para o catálogo PDF, gere de novo com `URL_PUBLICA=https://<domínio> npm run catalogo` ou atualize `siteUrl`.

## Variáveis de ambiente

Nenhuma é obrigatória. Opcional:

| Variável | Uso |
|---|---|
| `URL_PUBLICA` | substitui `siteUrl` de `data/site.json` em canonical, Open Graph e sitemap |

O catálogo em alta resolução usa `CATALOGO_IMAGENS_ALTA`, apenas localmente.

## Domínio próprio (futuro)

1. Na Netlify: **Domain management → Add a domain**, informe o domínio e siga a configuração de DNS indicada.
2. Atualize `siteUrl` em `data/site.json` com o novo endereço.
3. Gere o catálogo de novo (`npm run catalogo`), para que os links do PDF apontem para o domínio novo.
4. Faça commit e push.

A Netlify emite o certificado HTTPS automaticamente.

## Reverter para a versão anterior

Pela Netlify, sem mexer no código: **Deploys →** escolha um deploy anterior **→ Publish deploy**. O site volta na hora. O próximo push em `main` publica de novo o código atual.

Pelo Git, desfazendo um commit de forma rastreável:

```bash
git revert <commit>
git push
```

Não use `git push --force` neste repositório.

## Solução de problemas

| Sintoma | O que verificar |
|---|---|
| Build falha em "Imagem sem derivado" | a obra em `data/obras.json` não tem imagens em `imagens/web` ou entrada em `imagens/manifesto.json` |
| Build falha ao copiar fontes | dependências não instaladas: rode `npm ci` |
| Botão de catálogo some do site | `catalogo/CATALOGO_CASA_CARNIERI_FINE_ART_DIGITAL.pdf` ausente ou `mostrarCatalogo: false` |
| Página nova não aparece | confira se ela foi adicionada em `src/build.mjs` e no sitemap |
| Link antigo quebrado | crie um redirecionamento em `netlify.toml` (`[[redirects]]`, status 301) |
| Imagem nova não atualiza | as imagens têm cache de 7 dias: use um nome de arquivo novo |

Validação local antes de publicar:

```bash
npm run checar
```
