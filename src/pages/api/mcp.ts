import { NextApiRequest, NextApiResponse } from "next";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { withRateLimit } from "@/middlewares/api/withRateLimit";
import { createMcpServer } from "@/lib/mcp/server";
import { getBaseUrl, resolveUserIdFromBearerToken } from "@/lib/mcp/auth";
import { MCP_GUIDE_PATH } from "@/constants/mcp/guide";

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // ブラウザで開いた人は使い方のページへ送る。GET の SSE は使わないので、クライアントには仕様どおり 405 を返す
  if (
    req.method === "GET" &&
    !req.headers.accept?.includes("text/event-stream")
  ) {
    return res.redirect(302, MCP_GUIDE_PATH);
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const userId = await resolveUserIdFromBearerToken(req);
  if (!userId) {
    res.setHeader(
      "WWW-Authenticate",
      `Bearer resource_metadata="${getBaseUrl()}/.well-known/oauth-protected-resource"`,
    );
    return res.status(401).json({ message: "Invalid or missing access token" });
  }

  // ステートレスモード: リクエストごとにサーバー/トランスポートを使い捨てる
  // (Next.jsのサーバーレス実行環境ではプロセスをまたいだセッション状態を持てないため)
  const server = createMcpServer(userId);
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  res.on("close", () => {
    transport.close();
    server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error: unknown) {
    console.error("MCP Server Error:", error);
    if (!res.headersSent) {
      const errorMessage = "Internal Server Error";
      res.status(500).json({ message: errorMessage });
    }
  }
}

export default withRateLimit(handler, { windowMs: 60_000, max: 60, name: "mcp" });
