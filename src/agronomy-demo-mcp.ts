import { McpServer } from "@modelcontextprotocol/server"
import { z } from "zod/v4"
import { demoAgronomy, type DemoAgronomyQuery } from "./agronomy-demo-data"
import { toolSchema } from "./agronomy-mcp-schema"

const fieldInput = z.strictObject({
  field_id: z.uuid().describe("UUID do talhão fictício retornado em fields[].field_id pela ferramenta list_fields. Copie o identificador desse retorno."),
})
const emptyToolInput = toolSchema(z.strictObject({}))
const fieldToolInput = toolSchema(fieldInput)
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

const fieldTools = [
  { name: "get_field_rainfall", operation: "rainfall", title: "Chuva observada", description: "Retorna o acumulado de chuva em mm, a janela de observação, a fonte e a cobertura no talhão fictício." },
  { name: "get_official_irrigation_recommendation", operation: "recommendation", title: "Recomendação oficial de irrigação", description: "Mostra uma publicação demonstrativa do Manejo Hídrico da X-IA, com reserva, gatilho, decisão e justificativa." },
  { name: "get_field_soil_moisture", operation: "soil-moisture", title: "Umidade por camada", description: "Mostra a umidade volumétrica fictícia por profundidade em cm, com a fonte e o horário da leitura." },
  { name: "get_field_irrigation", operation: "irrigation", title: "Irrigação e recarga", description: "Mostra a lâmina registrada, a captação no ponto da estação e a variação do armazenamento no perfil. Cada valor tem sua própria unidade e janela." },
  { name: "get_field_microclimate", operation: "microclimate", title: "Microclima do talhão", description: "Consulta as leituras fictícias da estação do talhão, com temperatura e umidade do ar, ponto de orvalho, velocidade, direção do vento e horário." },
  { name: "get_field_foliar_conditions", operation: "foliar", title: "Temperatura e molhamento foliar", description: "Consulta a temperatura foliar, o sinal de molhamento e a duração do episódio. Informa a origem provável e a evidência, com horário de secagem quando observado." },
  { name: "get_field_spraying_window", operation: "spraying", title: "Condições de pulverização", description: "Mostra o semáforo demonstrativo e explica a condição usando molhamento foliar, ΔT de pulverização, vento e previsão de chuva. Indica quando reavaliar." },
  { name: "get_field_irrigation_economics", operation: "irrigation-economics", title: "Custo da irrigação", description: "Apresenta lâmina, área, energia e tarifa, com custo de energia em reais por mm·ha aplicado. O custo por mm·ha infiltrado fica indisponível sem evidência representativa da área." },
  { name: "get_field_agronomic_overview", operation: "management-overview", title: "Diagnóstico agronômico da X-IA", description: "Resume chuva observada, umidade por camada, última irrigação, recarga na estação, estado foliar e recomendação publicada. Explica o que esses sinais indicam para o manejo." },
] as const

function consult(query: DemoAgronomyQuery) {
  const data = demoAgronomy(query)
  const result = data ?? { error: "Talhão demonstrativo não encontrado." }
  return {
    isError: data === null,
    structuredContent: result,
    content: [{ type: "text" as const, text: JSON.stringify(result) }],
  }
}

export function createAgronomyDemoServer() {
  const server = new McpServer({
    name: "LiDarX Agronomia Demo",
    version: "1.2.0",
    icons: [{ src: "https://www.lidarx.com.br/skills/lidarx-agronomia/lidarx-app-icon.png", mimeType: "image/png", sizes: ["1024x1024"] }],
  })
  server.registerTool("list_fields", {
    title: "Talhões da fazenda",
    description: "Lista os talhões da fazenda fictícia. Use o field_id retornado para as demais consultas. Os argumentos são um objeto vazio.",
    inputSchema: emptyToolInput,
    annotations,
  }, () => consult({ operation: "fields" }))
  for (const { name, operation, title, description } of fieldTools) {
    server.registerTool(name, { title, description, inputSchema: fieldToolInput, annotations }, args =>
      consult({ operation, ...fieldInput.parse(args) }))
  }
  return server
}
