# LiDarX Agronomia Demo

Demonstração do conector MCP de agronomia da LiDarX com uma fazenda fictícia. O conector responde a consultas de leitura sobre chuva, solo e manejo de irrigação. A amostra de 15 de janeiro de 2026 é fixa.

## Usar no seu agente

Adicione `https://www.lidarx.com.br/api/public/v1/mcp/demo` como servidor MCP por **Streamable HTTP**. A demonstração é pública e dispensa credenciais.

| Ferramenta | Argumentos | Resposta demonstrativa |
| --- | --- | --- |
| `list_fields` | `{}` | Talhão Demonstrativo 01, soja |
| `get_field_rainfall` | `field_id` obrigatório | 6,4 mm, acumulado no período observado, com cobertura completa |
| `get_field_soil_moisture` | `field_id` obrigatório | 18,2% a 20 cm e 20,6% a 40 cm de profundidade |
| `get_field_irrigation` | `field_id` obrigatório | 9 mm aplicados, 8,4 mm captados na estação e 2,1 mm de ganho no perfil |
| `get_official_irrigation_recommendation` | `field_id` obrigatório | Acompanhar a reserva, com a justificativa da publicação de exemplo |

`field_id` é uma string UUID. Copie o valor em `fields[].field_id` retornado por `list_fields`. Cada resposta inclui `environment: "demo"`. Um percentual de armazenamento `null` indica que a estimativa necessária para calcular o percentual está indisponível.

## Executar localmente

Use Node.js 22 ou superior e execute os comandos abaixo.

```sh
npm ci
npm start
```

O servidor escuta em `http://127.0.0.1:3000/mcp`. O código em `src/` contém os registros fictícios e a definição das ferramentas usadas pela demonstração hospedada. O arquivo `server.ts` é o adaptador HTTP local.

[Portal do desenvolvedor](https://www.lidarx.com.br/developers) · [Aviso de privacidade](https://www.lidarx.com.br/aviso-de-privacidade)
