import { describe, it, expect } from "vitest"
import http from "node:http"
import net from "node:net"

describe("probe", () => {
  it("captures express server", async () => {
    const orig = http.createServer
    let captured: any
    ;(http as any).createServer = function (...args: any[]) {
      const s = (orig as any).apply(this, args)
      captured = s
      return s
    }
    const { startHTTPServer } = await import("/local/home/pragatob/tmp/strip/korean-law-mcp/src/server/http-server.ts")
    const { Server } = await import("@modelcontextprotocol/sdk/server/index.js")
    const { registerTools } = await import("/local/home/pragatob/tmp/strip/korean-law-mcp/src/tool-registry.ts")
    const { LawApiClient } = await import("/local/home/pragatob/tmp/strip/korean-law-mcp/src/lib/api-client.ts")
    const api = new LawApiClient({ apiKey: "" })
    await startHTTPServer(() => { const s = new Server({name:"t",version:"0"},{capabilities:{tools:{}}}); registerTools(s, api); return s }, 0)
    ;(http as any).createServer = orig
    expect(captured).toBeTruthy()
    const addr = captured.address()
    console.log("addr", addr)
    const request = (await import("supertest")).default
    const res = await request(captured).get("/health")
    console.log(res.status, res.body)
    const mcp = await request(captured).post("/mcp")
      .set("Accept", "application/json, text/event-stream")
      .set("Content-Type", "application/json")
      .send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } })
    console.log("init", mcp.status, JSON.stringify(mcp.body).slice(0, 400))
    const list = await request(captured).post("/mcp")
      .set("Accept", "application/json, text/event-stream")
      .set("Content-Type", "application/json")
      .send({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} })
    console.log("list", list.status, JSON.stringify(list.body).slice(0, 300))
    const call = await request(captured).post("/mcp")
      .set("Accept", "application/json, text/event-stream")
      .set("Content-Type", "application/json")
      .send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "execute_tool", arguments: { tool_name: "parse_jo_code", params: { joText: "제38조", direction: "to_code" } } } })
    console.log("call", call.status, JSON.stringify(call.body).slice(0, 600))
    captured.close()
  }, 60000)
})
