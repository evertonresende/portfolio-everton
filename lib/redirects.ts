import { CV_URL, CV_URL_EN } from "../app/content/shared.ts";

/** Páginas de projeto que saíram do site e a seção da home que as substitui (fapam em 2026-10-23, sat-bank e softplan em 2026-10-27). */
const REMOVED_PAGES: Readonly<Record<string, string>> = {
  fapam: "#trajetoria",
  "sat-bank": "#cases",
  softplan: "#trajetoria",
};

/**
 * URLs antigas do domínio que ainda podem estar no índice do Google e hoje dariam 404:
 * as páginas do site de 2018 (institucional, portfolio, vamos-conversar), /index.html e os currículos em HTML.
 * O currículo em HTML saiu do ar; o PDF é o documento que ficou no lugar.
 */
const LEGACY_PAGES: Readonly<Record<string, string>> = {
  "/institucional": "/#trajetoria",
  "/portfolio": "/#cases",
  "/vamos-conversar": "/#contato",
  "/index.html": "/",
  "/curriculo": CV_URL,
  "/curriculo.html": CV_URL,
  "/curriculo-en": CV_URL_EN,
  "/curriculo-en.html": CV_URL_EN,
};

/** Nomes que pessoas e agentes tentam para o llms.txt (singular, .md): 301 para o endereço padrão do llmstxt.org. */
const LLMS_ALIASES: Readonly<Record<string, string>> = {
  "/llm.txt": "/llms.txt",
  "/llm.md": "/llms.txt",
  "/llms.md": "/llms.txt",
  "/llm-full.txt": "/llms-full.txt",
};

const HOST = "evertonresende.com";

/**
 * 301 de www e de http para https://evertonresende.com, com o mesmo caminho e query: o Google vê um endereço só.
 * null = já está no endereço certo, ou não é o domínio de produção (preview em workers.dev, localhost).
 */
export function canonicalRedirect(url: URL): string | null {
  const production = url.hostname === HOST || url.hostname === `www.${HOST}`;
  if (!production || (url.hostname === HOST && url.protocol === "https:")) return null;
  return `https://${HOST}${url.pathname}${url.search}`;
}

/** Destino do 301: página antiga do domínio, apelido do llms.txt, ou página removida → seção da home no mesmo idioma. null = segue para o app. */
export function legacyRedirect(pathname: string): string | null {
  if (Object.hasOwn(LLMS_ALIASES, pathname)) return LLMS_ALIASES[pathname];
  const page = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (Object.hasOwn(LEGACY_PAGES, page)) return LEGACY_PAGES[page];
  const match = /^(\/en)?\/projects\/([^/]+)\/?$/.exec(pathname);
  if (!match || !Object.hasOwn(REMOVED_PAGES, match[2])) return null;
  return (match[1] ? "/en" : "/") + REMOVED_PAGES[match[2]];
}
