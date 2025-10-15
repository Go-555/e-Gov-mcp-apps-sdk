#!/usr/bin/env node

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { URL } from "node:url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  CallToolRequestSchema,
  ListResourceTemplatesRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  type CallToolRequest,
  type ListResourceTemplatesRequest,
  type ListResourcesRequest,
  type ListToolsRequest,
  type ReadResourceRequest,
  type Resource,
  type ResourceTemplate,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const MCP_NAME = process.env.MCP_NAME ?? "e-gov-mcp";
const E_GOV_API_BASE = "https://laws.e-gov.go.jp/api/2";

// Widget definitions
type EGovWidget = {
  id: string;
  title: string;
  templateUri: string;
  invoking: string;
  invoked: string;
  html: string;
  description: string;
};

// Assets configuration
// After running `npm run build`, update this hash to match the generated files
// Or set ASSETS_VERSION in your .env file
const ASSETS_VERSION = process.env.ASSETS_VERSION || "9252";
const ASSETS_BASE_URL = process.env.ASSETS_BASE_URL || "http://localhost:4444";

// Read inline HTML if available
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function getInlineHtml(name: string): string {
  try {
    const htmlPath = join(__dirname, "..", "..", "assets", `${name}-${ASSETS_VERSION}.html`);
    return readFileSync(htmlPath, "utf-8");
  } catch (error) {
    // Fallback to external references
    console.warn(`[${MCP_NAME}] Could not read inline HTML for ${name}, using external references`);
    return `
<div id="${name}-root"></div>
<link rel="stylesheet" href="${ASSETS_BASE_URL}/${name}-${ASSETS_VERSION}.css">
<script type="module" src="${ASSETS_BASE_URL}/${name}-${ASSETS_VERSION}.js"></script>
    `.trim();
  }
}

const widgets: EGovWidget[] = [
  {
    id: "get_law_data",
    title: "FOX条文 - 条文表示",
    templateUri: "ui://widget/e-gov-article.html",
    invoking: "🦊 条文を取得しています...",
    invoked: "✅ 条文を表示しました",
    html: getInlineHtml("e-gov-article"),
    description: "FOX条文: Law IDを使用して法令の詳細や特定の条文を取得します。",
  },
];

const widgetsById = new Map<string, EGovWidget>();
const widgetsByUri = new Map<string, EGovWidget>();

widgets.forEach((widget) => {
  widgetsById.set(widget.id, widget);
  widgetsByUri.set(widget.templateUri, widget);
});

function widgetMeta(widget: EGovWidget) {
  return {
    "openai/outputTemplate": widget.templateUri,
    "openai/toolInvocation/invoking": widget.invoking,
    "openai/toolInvocation/invoked": widget.invoked,
    "openai/widgetAccessible": true,
    "openai/resultCanProduceWidget": true,
  } as const;
}

// e-Gov API helper functions
async function searchLaws(params: {
  keyword?: string;
  lawNum?: string;
  lawType?: string;
  limit?: number;
}): Promise<any> {
  const searchParams = new URLSearchParams();

  if (params.keyword) {
    searchParams.append("law_title", params.keyword);
  }
  if (params.lawNum) {
    searchParams.append("law_num", params.lawNum);
  }
  if (params.lawType) {
    searchParams.append("law_type", params.lawType);
  }
  if (params.limit) {
    searchParams.append("limit", params.limit.toString());
  }

  const url = `${E_GOV_API_BASE}/laws?${searchParams.toString()}`;

  console.error(`[${MCP_NAME}] Searching laws: ${url}`);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`e-Gov API error: ${response.status} ${response.statusText}`);
  }

  const jsonData = (await response.json()) as any;
  return jsonData;
}

async function getLawData(
  lawId: string,
  articleNum?: string,
  paragraphNum?: string
): Promise<any> {
  const url = `${E_GOV_API_BASE}/law_data/${lawId}`;

  console.error(`[${MCP_NAME}] Fetching law data: ${url}`);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`e-Gov API error: ${response.status} ${response.statusText}`);
  }

  const jsonData = (await response.json()) as any;

  if (articleNum) {
    return extractArticle(jsonData, articleNum, paragraphNum);
  }

  return {
    lawInfo: jsonData.law_info,
    revisionInfo: jsonData.revision_info,
    articlesSummary: extractArticlesSummary(jsonData.law_full_text),
    note: "これは概要です。特定の条を取得するにはarticleNumパラメータを使用してください。",
  };
}

function extractArticle(lawData: any, articleNum: string, paragraphNum?: string): any {
  const lawFullText = lawData.law_full_text;
  const article = findArticleRecursive(lawFullText, articleNum);

  if (!article) {
    return {
      lawInfo: lawData.law_info,
      revisionInfo: lawData.revision_info,
      error: `第${articleNum}条が見つかりませんでした`,
    };
  }

  let filteredArticle = article;
  if (paragraphNum) {
    filteredArticle = {
      ...article,
      children:
        article.children?.filter(
          (child: any) =>
            (child.tag === "Paragraph" && child.attr?.Num === paragraphNum) ||
            child.tag === "ArticleTitle" ||
            child.tag === "ArticleCaption"
        ) || [],
    };
  }

  return {
    lawInfo: lawData.law_info,
    revisionInfo: lawData.revision_info,
    article: filteredArticle,
    note: paragraphNum
      ? `第${articleNum}条第${paragraphNum}項を表示`
      : `第${articleNum}条を表示`,
  };
}

function findArticleRecursive(node: any, articleNum: string): any {
  if (!node) return null;

  if (node.tag === "Article" && node.attr?.Num === articleNum) {
    return node;
  }

  if (node.children && Array.isArray(node.children)) {
    for (const child of node.children) {
      const found = findArticleRecursive(child, articleNum);
      if (found) return found;
    }
  }

  return null;
}

function extractArticlesSummary(lawFullText: any): any[] {
  const articles: any[] = [];
  collectArticles(lawFullText, articles);

  return articles.slice(0, 20).map((article) => ({
    articleNum: article.attr?.Num,
    title: extractTextFromNode(
      article.children?.find((c: any) => c.tag === "ArticleTitle")
    ),
    caption: extractTextFromNode(
      article.children?.find((c: any) => c.tag === "ArticleCaption")
    ),
  }));
}

function collectArticles(node: any, articles: any[]): void {
  if (!node) return;

  if (node.tag === "Article") {
    articles.push(node);
  }

  if (node.children && Array.isArray(node.children)) {
    for (const child of node.children) {
      collectArticles(child, articles);
    }
  }
}

function extractTextFromNode(node: any): string {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (Array.isArray(node.children)) {
    return node.children.map((c: any) => extractTextFromNode(c)).join("");
  }
  return "";
}

// Tool definitions
const searchLawsInputSchema = {
  type: "object" as const,
  properties: {
    keyword: {
      type: "string",
      description: "法令名で検索するキーワード（部分一致）",
    },
    lawNum: {
      type: "string",
      description: "法令番号（例：「昭和二十二年法律第三十四号」）",
    },
    lawType: {
      type: "string",
      description:
        "法令種別：'Constitution'（憲法）、'Act'（法律）、'CabinetOrder'（政令）、'ImperialOrder'（勅令）、'MinisterialOrdinance'（省令）",
    },
    limit: {
      type: "number",
      description: "最大取得件数（デフォルト: 10, 最大: 100）",
      default: 10,
    },
  },
  additionalProperties: false,
};

const getLawDataInputSchema = {
  type: "object" as const,
  properties: {
    lawId: {
      type: "string",
      description: "search_lawsで取得したLaw ID",
    },
    articleNum: {
      type: "string",
      description: "取得する条の番号（例：'22'で第22条）",
    },
    paragraphNum: {
      type: "string",
      description: "取得する項の番号（articleNumと併用、例：'4'で第4項）",
    },
  },
  required: ["lawId"],
  additionalProperties: false,
};

const searchLawsParser = z.object({
  keyword: z.string().optional(),
  lawNum: z.string().optional(),
  lawType: z.string().optional(),
  limit: z.number().optional(),
});

const getLawDataParser = z.object({
  lawId: z.string(),
  articleNum: z.string().optional(),
  paragraphNum: z.string().optional(),
});

const tools: Tool[] = [
  {
    name: "search_laws",
    description: "FOX条文: 日本の法令データベースから法令を検索します。キーワード、法令番号、または法令種別で検索できます。",
    inputSchema: searchLawsInputSchema,
    title: "FOX条文 - 法令検索",
  },
  {
    name: "get_law_data",
    description: widgets[0].description,
    inputSchema: getLawDataInputSchema,
    title: widgets[0].title,
    _meta: widgetMeta(widgets[0]),
  },
];

const resources: Resource[] = widgets.map((widget) => ({
  uri: widget.templateUri,
  name: widget.title,
  description: `${widget.title} ウィジェット`,
  mimeType: "text/html+skybridge",
  _meta: widgetMeta(widget),
}));

const resourceTemplates: ResourceTemplate[] = widgets.map((widget) => ({
  uriTemplate: widget.templateUri,
  name: widget.title,
  description: `${widget.title} ウィジェット`,
  mimeType: "text/html+skybridge",
  _meta: widgetMeta(widget),
}));

// Create MCP server
function createEGovMCPServer(): Server {
  const server = new Server(
    {
      name: "FOX条文",
      version: "1.0.0",
    },
    {
      capabilities: {
        resources: {},
        tools: {},
      },
    }
  );

  server.setRequestHandler(
    ListResourcesRequestSchema,
    async (_request: ListResourcesRequest) => ({
      resources,
    })
  );

  server.setRequestHandler(
    ReadResourceRequestSchema,
    async (request: ReadResourceRequest) => {
      const widget = widgetsByUri.get(request.params.uri);

      if (!widget) {
        throw new Error(`Unknown resource: ${request.params.uri}`);
      }

      return {
        contents: [
          {
            uri: widget.templateUri,
            mimeType: "text/html+skybridge",
            text: widget.html,
            _meta: widgetMeta(widget),
          },
        ],
      };
    }
  );

  server.setRequestHandler(
    ListResourceTemplatesRequestSchema,
    async (_request: ListResourceTemplatesRequest) => ({
      resourceTemplates,
    })
  );

  server.setRequestHandler(
    ListToolsRequestSchema,
    async (_request: ListToolsRequest) => ({
      tools,
    })
  );

  server.setRequestHandler(CallToolRequestSchema, async (request: CallToolRequest) => {
    try {
      let structuredContent: any = {};
      let responseText = "";
      let responseMeta: any = undefined;

      if (request.params.name === "search_laws") {
        const args = searchLawsParser.parse(request.params.arguments ?? {});
        const results = await searchLaws({
          keyword: args.keyword,
          lawNum: args.lawNum,
          lawType: args.lawType,
          limit: args.limit || 10,
        });

        structuredContent = results;
        responseText = `${results.count}件の法令が見つかりました。`;
        // search_lawsはウィジェットなしで動作
      } else if (request.params.name === "get_law_data") {
        const widget = widgetsById.get(request.params.name);
        if (!widget) {
          throw new Error(`Unknown widget for tool: ${request.params.name}`);
        }

        const args = getLawDataParser.parse(request.params.arguments ?? {});
        const lawData = await getLawData(args.lawId, args.articleNum, args.paragraphNum);

        structuredContent = lawData;
        responseText = lawData.note || "法令データを取得しました。";
        responseMeta = widgetMeta(widget);
      } else {
        throw new Error(`Unknown tool: ${request.params.name}`);
      }

      return {
        content: [
          {
            type: "text",
            text: responseText,
          },
        ],
        structuredContent,
        ...(responseMeta ? { _meta: responseMeta } : {}),
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`[${MCP_NAME}] Error:`, errorMessage);

      return {
        content: [
          {
            type: "text",
            text: `エラー: ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

// HTTP server setup
type SessionRecord = {
  server: Server;
  transport: SSEServerTransport;
};

const sessions = new Map<string, SessionRecord>();

const ssePath = "/mcp";
const postPath = "/mcp/messages";

async function handleSseRequest(res: ServerResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const server = createEGovMCPServer();
  const transport = new SSEServerTransport(postPath, res);
  const sessionId = transport.sessionId;

  sessions.set(sessionId, { server, transport });

  let isClosed = false;
  transport.onclose = async () => {
    if (isClosed) return;
    isClosed = true;
    sessions.delete(sessionId);
    // Don't call server.close() as it causes infinite loop
  };

  transport.onerror = (error) => {
    console.error("SSE transport error", error);
  };

  try {
    await server.connect(transport);
  } catch (error) {
    sessions.delete(sessionId);
    console.error("Failed to start SSE session", error);
    if (!res.headersSent) {
      res.writeHead(500).end("Failed to establish SSE connection");
    }
  }
}

async function handlePostMessage(req: IncomingMessage, res: ServerResponse, url: URL) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
  const sessionId = url.searchParams.get("sessionId");

  if (!sessionId) {
    res.writeHead(400).end("Missing sessionId query parameter");
    return;
  }

  const session = sessions.get(sessionId);

  if (!session) {
    res.writeHead(404).end("Unknown session");
    return;
  }

  try {
    await session.transport.handlePostMessage(req, res);
  } catch (error) {
    console.error("Failed to process message", error);
    if (!res.headersSent) {
      res.writeHead(500).end("Failed to process message");
    }
  }
}

const portEnv = Number(process.env.PORT ?? 8000);
const port = Number.isFinite(portEnv) ? portEnv : 8000;

const httpServer = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  if (!req.url) {
    res.writeHead(400).end("Missing URL");
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);

  // Serve static assets (images, CSS, JS)
  if (url.pathname.startsWith("/assets/") || url.pathname.match(/\.(png|jpg|jpeg|gif|svg|css|js)$/)) {
    // Remove leading slash and /assets/ prefix if present
    const filename = url.pathname.replace(/^\/assets\//, "").replace(/^\//, "");
    // NOTE: compiled server lives in build/server, real assets live in project-root/assets
    const assetPath = join(__dirname, "..", "..", "assets", filename);
    console.log(`[Asset Request] pathname: ${url.pathname}, filename: ${filename}, assetPath: ${assetPath}`);
    try {
      const content = readFileSync(assetPath);
      const ext = assetPath.split(".").pop()?.toLowerCase();
      const contentType = ext === "png" ? "image/png" :
                         ext === "jpg" || ext === "jpeg" ? "image/jpeg" :
                         ext === "svg" ? "image/svg+xml" :
                         ext === "css" ? "text/css" :
                         ext === "js" ? "application/javascript" :
                         "application/octet-stream";
      
      res.writeHead(200, {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000",
        "Access-Control-Allow-Origin": "*",
      });
      res.end(content);
      return;
    } catch (error) {
      console.error(`Failed to serve asset: ${url.pathname}`, error);
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }
  }

  if (req.method === "OPTIONS" && (url.pathname === ssePath || url.pathname === postPath)) {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type",
    });
    res.end();
    return;
  }

  if (req.method === "GET" && url.pathname === ssePath) {
    await handleSseRequest(res);
    return;
  }

  if (req.method === "POST" && url.pathname === postPath) {
    await handlePostMessage(req, res, url);
    return;
  }

  res.writeHead(404).end("Not Found");
});

httpServer.on("clientError", (err: Error, socket) => {
  console.error("HTTP client error", err);
  socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
});

httpServer.listen(port, () => {
  console.log(`🚀 e-Gov MCP server listening on http://localhost:${port}`);
  console.log(`  SSE stream: GET http://localhost:${port}${ssePath}`);
  console.log(`  Message post endpoint: POST http://localhost:${port}${postPath}?sessionId=...`);
  console.log(`\n📦 Assets base URL: ${ASSETS_BASE_URL}`);
  console.log(`\n💡 Make sure to build UI assets with: npm run build:ui`);
  console.log(`💡 Or serve them in dev mode with: npm run serve (in another terminal)\n`);
});

