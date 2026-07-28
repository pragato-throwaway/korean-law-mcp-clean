import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts", "tests/**/*.spec.ts"],
    environment: "node",
    // tests/ 는 실제 HTTP 서버를 띄우고 MCP 핸드셰이크를 왕복하므로 여유 필요
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
})
