// Cloudflare Worker 서버: server/ 폴더(Express + Neon)의 API 7개를 D1 로 옮긴 것.
import { Buffer } from "node:buffer";
import { COMPANY_NAMES, LOGO_VARIANTS } from "../shared/company-branding";
import { LogoInputError, parseLogoDataUrl } from "../server/company-logo-input";
import { limitDeliveryNotice } from "../shared/delivery-notice";

interface Statement {
  bind(...values: unknown[]): Statement;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface Env {
  DB: { prepare(query: string): Statement };
  ASSETS: { fetch(request: Request): Promise<Response> };
  SITE_PASSWORD?: string;
}

// 로그인 기능이 아직 없어 원본과 같이 시연용 사용자 하나만 사용한다.
const DEMO_USER = "demo-saebom-pharmacy";
const PRODUCT_ID = /^[a-zA-Z0-9_-]{1,64}$/;
const MAX_BODY = 750 * 1024;

const json = (body: unknown, status = 200) => Response.json(body, { status });

async function sameText(a: string, b: string) {
  const digest = async (value: string) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0;
}

// 화면은 누구나 보고, 회사 로고 변경·삭제만 비밀번호를 묻는다. (기획 단계)
async function authorized(request: Request, password: string) {
  const header = request.headers.get("Authorization") ?? "";
  if (!header.startsWith("Basic ")) return false;
  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  const colon = decoded.indexOf(":");
  return colon >= 0 && sameText(decoded.slice(colon + 1), password);
}

async function favorites(env: Env) {
  const { results } = await env.DB.prepare("SELECT product_id FROM user_favorites WHERE user_id = ?")
    .bind(DEMO_USER)
    .all<{ product_id: string }>();
  return json({ favoriteProductIds: results.map((row) => row.product_id) });
}

async function logos(env: Env) {
  const { results } = await env.DB.prepare(
    "SELECT company, variant, updated_at FROM company_logos ORDER BY company, variant",
  ).all<{ company: string; variant: string; updated_at: string }>();
  return json({
    logos: results.map((row) => ({
      company: row.company,
      variant: row.variant,
      updatedAt: row.updated_at,
      url: `/api/company-logos/${encodeURIComponent(row.company)}/${row.variant}/image?v=${encodeURIComponent(row.updated_at)}`,
    })),
  });
}

// 배송 마감 안내 메모: 회사별 1건. 표가 없으면 처음 쓸 때 만든다.
let noticeTableReady = false;
async function ensureNoticeTable(env: Env) {
  if (noticeTableReady) return;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS delivery_notices (company TEXT PRIMARY KEY, memo TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL)",
  ).run();
  noticeTableReady = true;
}

async function notices(env: Env) {
  await ensureNoticeTable(env);
  const { results } = await env.DB.prepare(
    "SELECT company, memo, enabled, updated_at FROM delivery_notices ORDER BY company",
  ).all<{ company: string; memo: string; enabled: number; updated_at: string }>();
  return json({
    notices: results.map((row) => ({
      company: row.company,
      memo: row.memo,
      enabled: row.enabled === 1,
      updatedAt: row.updated_at,
    })),
  });
}

async function api(request: Request, env: Env, url: URL): Promise<Response> {
  const method = request.method;
  // 다른 사이트가 로그인된 브라우저를 이용해 값을 바꾸지 못하게 막는다.
  const origin = request.headers.get("Origin");
  if (method !== "GET" && origin && origin !== url.origin) return json({ message: "허용되지 않은 요청입니다." }, 403);

  let parts: string[];
  try {
    parts = url.pathname.split("/").slice(2).map(decodeURIComponent);
  } catch {
    return json({ message: "올바르지 않은 주소입니다." }, 400);
  }
  const [resource, first, variant, tail] = parts;

  if (resource === "favorites") {
    if (parts.length === 1 && method === "GET") return favorites(env);
    if (parts.length === 2 && (method === "PUT" || method === "DELETE")) {
      if (!PRODUCT_ID.test(first)) return json({ message: "올바르지 않은 품목입니다." }, 400);
      const query = method === "PUT"
        ? "INSERT INTO user_favorites (user_id, product_id) VALUES (?, ?) ON CONFLICT DO NOTHING"
        : "DELETE FROM user_favorites WHERE user_id = ? AND product_id = ?";
      await env.DB.prepare(query).bind(DEMO_USER, first).run();
      return favorites(env);
    }
  }

  if (resource === "delivery-notices") {
    if (parts.length === 1 && method === "GET") return notices(env);
    if (parts.length === 2 && method === "PUT") {
      if (!(COMPANY_NAMES as readonly string[]).includes(first)) return json({ message: "올바른 회사를 선택해 주세요." }, 400);
      const text = await request.text();
      if (text.length > 8 * 1024) return json({ message: "내용이 너무 깁니다." }, 413);
      let body: { memo?: unknown; enabled?: unknown } | null;
      try {
        body = JSON.parse(text) as { memo?: unknown; enabled?: unknown } | null;
      } catch {
        return json({ message: "올바르지 않은 요청입니다." }, 400);
      }
      if (typeof body?.memo !== "string" || typeof body?.enabled !== "boolean") {
        return json({ message: "안내 내용과 표시 여부를 확인해 주세요." }, 400);
      }
      await ensureNoticeTable(env);
      await env.DB.prepare(
        "INSERT INTO delivery_notices (company, memo, enabled, updated_at) VALUES (?, ?, ?, ?) "
        + "ON CONFLICT (company) DO UPDATE SET memo = excluded.memo, enabled = excluded.enabled, updated_at = excluded.updated_at",
      ).bind(first, limitDeliveryNotice(body.memo), body.enabled ? 1 : 0, new Date().toISOString()).run();
      return notices(env);
    }
  }

  if (resource === "company-logos") {
    if (parts.length === 1 && method === "GET") return logos(env);
    const valid = (COMPANY_NAMES as readonly string[]).includes(first)
      && (LOGO_VARIANTS as readonly string[]).includes(variant);
    if (parts.length >= 3 && !valid) return json({ message: "올바른 회사와 로고 종류를 선택해 주세요." }, 400);

    if (parts.length === 4 && tail === "image" && method === "GET") {
      const row = await env.DB.prepare("SELECT data_url FROM company_logos WHERE company = ? AND variant = ?")
        .bind(first, variant)
        .first<{ data_url: string }>();
      if (!row) return json({ message: "등록된 로고가 없습니다." }, 404);
      const { mime, bytes } = parseLogoDataUrl(row.data_url);
      return new Response(new Uint8Array(bytes), {
        headers: { "Content-Type": mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-cache" },
      });
    }

    if (parts.length === 3 && method === "PUT") {
      const text = await request.text();
      if (text.length > MAX_BODY) return json({ message: "512KB 이하의 이미지를 선택해 주세요." }, 413);
      let dataUrl: unknown;
      try {
        dataUrl = (JSON.parse(text) as { dataUrl?: unknown } | null)?.dataUrl;
      } catch {
        return json({ message: "올바르지 않은 요청입니다." }, 400);
      }
      parseLogoDataUrl(dataUrl);
      await env.DB.prepare(
        "INSERT INTO company_logos (company, variant, data_url, updated_at) VALUES (?, ?, ?, ?) "
        + "ON CONFLICT (company, variant) DO UPDATE SET data_url = excluded.data_url, updated_at = excluded.updated_at",
      ).bind(first, variant, dataUrl, new Date().toISOString()).run();
      return logos(env);
    }

    if (parts.length === 3 && method === "DELETE") {
      await env.DB.prepare("DELETE FROM company_logos WHERE company = ? AND variant = ?").bind(first, variant).run();
      return logos(env);
    }
  }

  return json({ message: "없는 기능입니다." }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // 비밀번호가 암호화 없이 전송되지 않도록 http 는 https 로 넘긴다. (PC 시험 주소는 제외)
    if (url.protocol === "http:" && url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    // 비밀번호가 설정되지 않았으면 아무도 로고를 바꿀 수 없다.
    const needsPassword = (url.pathname.startsWith("/api/company-logos") || url.pathname.startsWith("/api/delivery-notices"))
      && !["GET", "HEAD"].includes(request.method);
    if (needsPassword && (!env.SITE_PASSWORD || !(await authorized(request, env.SITE_PASSWORD)))) {
      return new Response(JSON.stringify({ message: "관리자 비밀번호가 필요합니다." }), {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="WOS", charset="UTF-8"',
          "Content-Type": "application/json; charset=utf-8",
        },
      });
    }

    if (url.pathname.startsWith("/api/")) {
      try {
        return await api(request, env, url);
      } catch (error) {
        if (error instanceof LogoInputError) return json({ message: error.message }, error.status);
        console.error("Request failed", error);
        return json({ message: "처리하지 못했습니다. 다시 시도해 주세요." }, 500);
      }
    }

    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  },
};
