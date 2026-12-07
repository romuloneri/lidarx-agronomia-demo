import { createServer } from "node:http"
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server"
import { createAgronomyDemoServer } from "./src/agronomy-demo-mcp"

const address = "127.0.0.1"
const port = 3000
const endpoint = "http://" + address + ":" + port + "/mcp"
const maxBytes = 48 * 1024

createServer(async (incoming, outgoing) => {
  if (incoming.url !== "/mcp") {
    outgoing.writeHead(404).end()
    return
  }
  if (incoming.method !== "POST") {
    outgoing.writeHead(405, { Allow: "POST" }).end()
    return
  }
  if (incoming.headers.origin && incoming.headers.origin !== new URL(endpoint).origin) {
    outgoing.writeHead(403).end()
    return
  }

  const chunks: Buffer[] = []
  let bytes = 0
  try {
    for await (const chunk of incoming) {
      bytes += chunk.length
      if (bytes > maxBytes) {
        outgoing.writeHead(413).end()
        return
      }
      chunks.push(chunk)
    }

    const headers = new Headers()
    for (const [name, value] of Object.entries(incoming.headers)) {
      if (Array.isArray(value)) value.forEach(entry => headers.append(name, entry))
      else if (value != null) headers.set(name, value)
    }
    const server = createAgronomyDemoServer()
    const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true })
    await server.connect(transport)
    try {
      const response = await transport.handleRequest(new Request(endpoint, {
        method: "POST", headers, body: new Uint8Array(Buffer.concat(chunks)),
      }))
      const body = Buffer.from(await response.arrayBuffer())
      outgoing.writeHead(response.status, Object.fromEntries(response.headers.entries())).end(body)
    } finally {
      await server.close()
    }
  } catch {
    if (!outgoing.headersSent) outgoing.writeHead(500).end()
    else outgoing.destroy()
  }
}).listen(port, address, () => console.log("LiDarX Agronomia Demo · " + endpoint))
