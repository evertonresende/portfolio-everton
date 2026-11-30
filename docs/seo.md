# SEO do evertonresende.com

O que está no ar, onde mora no código, o que foi feito fora do repo e o que falta.
Estado de 2026-11-30 (último deploy: versão `689b2af7-30ec-45a6-89a8-fcc8059090f7`, com os 301 das URLs antigas).

## Regra que vale para tudo: o mesmo cargo em todo lugar

O Google junta site, LinkedIn, GitHub e CV numa pessoa só quando o nome e o cargo batem.
Cargo atual: **Forward Deployed AI Engineer** (o "AI Engineer" sozinho segue no resumo do CV, por causa do ATS).
Mudou o cargo? Mude em todos estes lugares no mesmo dia:

1. `app/content/shared.ts`: `PERSON.jobTitle` (alimenta o JSON-LD e o alt da imagem OG).
2. `app/content/{pt,en}/home.ts`: `seo.title`, `seo.description`, `hero.qualifier` e `hero.title`.
3. Imagens OG: `scripts/og/og.html`, gerar com nome novo (`og-v3.png`...) e atualizar `OG_IMAGE` em `shared.ts`.
4. `curriculo.html` e `curriculo-en.html` (linha `.role` e `<title>`), e depois gerar os PDFs de novo.
5. Fora do repo: headline e cargo do LinkedIn (PT e EN), o currículo enviado nas candidaturas do LinkedIn e a bio do GitHub.

O `llms.txt` e as versões em Markdown saem de `app/content` sozinhas.

## No código

| O quê | Onde | Detalhe |
|---|---|---|
| Título e descrição por página | `app/content/{pt,en}/home.ts` (`seo`), `detail.seo` de cada case | Nome + cargo no título. |
| Canonical, hreflang (pt-BR, en, x-default), Open Graph | `app/seo.ts` (`pageMetadata`) | O canonical fica sem barra final. |
| JSON-LD | `lib/json-ld.ts`, `app/components/json-ld.tsx` | Homes: `@graph` com WebSite, ProfilePage e Person (`@id` `https://evertonresende.com/#person`). Cases: Article com essa mesma Person como autora. Testes em `lib/json-ld.test.ts`. |
| Serviços no JSON-LD | `makesOffer` vem de `home.delivery.items` | É o mesmo texto da seção "O que eu entrego". Mudou a seção, o schema muda junto. |
| `sameAs` (perfis) | `CONTACT` em `shared.ts` + `person()` em `lib/json-ld.ts` | Hoje só LinkedIn e GitHub. Quando ele criar Instagram ou X, adicione nos dois lugares. |
| Sitemap | `public/sitemap.xml` | Arquivo estático: 8 URLs (a home e 3 cases, em PT e EN), com hreflang. Página nova = entrada nova à mão. |
| robots.txt | `public/robots.txt` | Libera tudo e aponta o sitemap. Não bloqueie robôs de busca: a busca do Claude usa o índice do Brave. |
| Domínio único (301) | `lib/redirects.ts` (`canonicalRedirect`), `worker/index.ts` | www e http vão para `https://evertonresende.com` com o mesmo caminho e query, num salto só. |
| URLs antigas (301) | `lib/redirects.ts` (`legacyRedirect`) | Site de 2018 (`/institucional`, `/portfolio`, `/vamos-conversar`), `/index.html` e currículos em HTML (`/curriculo.html` → PDF) vão para o que ficou no lugar. Testes em `lib/redirects.test.ts`. |
| noindex nas cópias | `worker/index.ts` e `public/_headers` | `*.workers.dev` (e toda URL de preview) responde `X-Robots-Tag: noindex`. |
| Imagens de prévia (OG) | `public/og-v2.png`, `public/og-en-v2.png`; fonte em `scripts/og/` | 1200x630. Comando no topo de `scripts/og/render.cjs`. |
| Markdown para agentes de IA | `lib/markdown.ts` | `/llms.txt`, `/llms-full.txt`, `.md` de cada página (ver `CLAUDE.md`). |

Por que o 301 e o noindex estão em dois lugares (o worker não vê arquivo estático): `.trail/learnings/2026-11-28-canonical-host-and-noindex-worker-for-everton.md`.

## Fora do repo

- **Cloudflare:** a regra de Single Redirect na zona (fase `http_request_dynamic_redirect`) faz o 301 de www e http também para PDFs e imagens.
  Adicione regras com create-rule e nunca troque o ruleset inteiro por PUT: a regra desativada `molt-token-redirect` tem de continuar lá.
  Bloqueio de bots de IA desligado (conferido em 2026-11-29 por `botManagementForAZoneGetConfig`: `ai_bots_protection`, `ai_search`, `ai_user` e `ai_training` em `disabled`).
  Não ligue: robô de IA bloqueado não cita o site.
- **Google Search Console:** verificado por DNS (registro TXT `google-site-verification`) em 2026-11-28.
- **Bing Webmaster Tools:** importado do Search Console em 2026-11-28. O índice do Bing também alimenta o DuckDuckGo e parte da busca do ChatGPT.
- **Brave Search:** não tem painel. O pedido de visita é feito em https://search.brave.com/submit-url (homes PT e EN). Para conferir se entrou: `site:evertonresende.com` em search.brave.com.
- **GitHub:** o campo "website" de portfolio-everton, agente-concierge e agent-evals-demo aponta para o site.
- **LinkedIn:** headline e cargo dizem Forward Deployed AI Engineer (PT e EN) desde 2026-11-26.

## Medido em 2026-11-28

- 301 de www e de http num salto só, mantendo o caminho e a query, para páginas e para arquivos estáticos. A versão https sem www responde 200 sem noindex.
- O JSON-LD é válido nas 8 URLs.
- Lighthouse local: LCP de 2,6 s, logo acima da meta de 2,5 s do Google.
- Ainda não verificado: o Rich Results Test do Google.

## Search Console em 2026-11-30

O relatório "Por que as páginas não foram indexadas" trazia quatro motivos. O que cada um é aqui:

| Motivo | Qtd | Leitura |
|---|---|---|
| Não encontrado (404) | 2 | URLs antigas do domínio. Os 301 de `lib/redirects.ts` cobrem as conhecidas: site de 2018 (`/institucional`, `/portfolio`, `/vamos-conversar`), `/index.html` e os currículos em HTML (→ PDF). |
| Página com redirecionamento | 2 | Os cases que saíram (`/projects/sat-bank` e `/projects/softplan`, ainda no índice com o título antigo). Já têm 301; falta o Google recrawlar. Não é erro. |
| Página alternativa com tag canônica adequada | 1 | Cópia em Markdown de uma página (`/index.md` ou equivalente). É intencional: o header `Link: rel="canonical"` aponta para o HTML. Não é erro. |
| Rastreada, mas não indexada no momento | 6 | As seis páginas de case (3 cases × PT/EN). Não é erro técnico: o site é novo e os cases ainda não têm links de fora. Sai com autoridade e tempo, não com mudança de código. |

As 8 URLs do sitemap respondem 200 com canonical, hreflang e o texto no HTML para o Googlebot (conferido em 2026-11-30).

### O que fazer no Search Console (manual)

1. **Inspeção de URL** (barra do topo): colar a URL, aguardar a análise e clicar em "Solicitar indexação". A cota é de ~10 por dia; as 8 do sitemap cabem numa rodada:
   ```
   https://evertonresende.com
   https://evertonresende.com/en
   https://evertonresende.com/projects/coppay
   https://evertonresende.com/en/projects/coppay
   https://evertonresende.com/projects/tazz
   https://evertonresende.com/en/projects/tazz
   https://evertonresende.com/projects/dental-smart
   https://evertonresende.com/en/projects/dental-smart
   ```
2. **Indexação › Sitemaps:** `https://evertonresende.com/sitemap.xml` com status "Êxito" e 8 URLs descobertas. Se não estiver listado, envie.
3. **Não valide** "Página com redirecionamento" nem "Página alternativa com tag canônica adequada": são informativos e não têm correção a validar. Os 404 somem quando o Google recrawlar e ver o 301. "Rastreada, mas não indexada" também não tem botão de validação.
4. **Conferir os 404:** clicar na linha "Não encontrado (404)" › "Exemplos". Se aparecer URL fora das cobertas em `LEGACY_PAGES`, adicionar o 301 em `lib/redirects.ts` e o caso em `lib/redirects.test.ts`.
5. **Bing Webmaster Tools:** repetir o pedido de indexação das 8 URLs. O índice do Bing alimenta o DuckDuckGo e parte da busca do ChatGPT.
6. **Depois de 1 a 2 semanas:** conferir Desempenho › Consultas e o relatório Páginas para ver o que saiu de "não indexada".

Para os 6 cases, o que muda o jogo é link de fora apontando para eles: post no LinkedIn, cópia no dev.to com canonical para o site e README do GitHub.

## Próximo passo: ranquear por cargo, não só pelo nome

Os alvos são **"Forward Deployed Engineer"** (o principal) e **"AI Engineer"**.

- **A frase exata não está no site.** O site diz "Forward Deployed AI Engineer", e "Forward Deployed Engineer" não aparece em nenhum texto.
- **Os termos sozinhos são disputados no mundo todo.** Em 2026-11-28, "forward deployed engineer" trazia McKinsey, Salesforce, DataCamp, Pragmatic Engineer, Fortune e vagas. Um site pessoal não entra ali sem muitos links de fora.
- **Em português o espaço está aberto.** "forward deployed engineer brasil" e "o que é forward deployed engineer" trazem só traduções de blogs gringos. Um texto original, com os casos reais dele, tem chance.

Ordem de ataque:

1. Pôr a frase exata "Forward Deployed Engineer (FDE)" na home (descrição ou lead), sem inventar fato.
2. Criar uma página em PT e EN sobre o trabalho de FDE com os casos reais, com a frase no título, no H1 e na URL. Depois: entrada no sitemap e pedido de indexação no Search Console.
3. Conseguir links de fora para essa página: post no LinkedIn, cópia no dev.to ou Medium com canonical apontando para o site, e o README do perfil no GitHub.
4. De 2 a 4 semanas depois, conferir em Search Console › Desempenho › Consultas quais buscas já mostram o site.
