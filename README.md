# function-calling-vs-rag-example

Exemplo lado a lado de **function calling** e **RAG** para a mesma conversa: dado vivo consultado por uma tool versus conhecimento estatico recuperado por similaridade, com roteamento por intencao.

A ideia central: RAG e para dado **estatico** (texto ja escrito, recuperado por similaridade); function calling e para dado **vivo** (consultado ou calculado no momento da pergunta) e para acoes com efeito colateral. Um bot serio usa os dois e roteia por intencao.

Artigo completo com a comparacao, os fluxos lado a lado e a arquitetura combinada: https://joaovictorsouza.dev/blog/function-calling-vs-rag-dados-tempo-real

## O que a demo mostra

Uma unica conversa mistura os dois tipos de pergunta:

- "Qual o prazo de troca de um produto?" -> **RAG** (conhecimento estatico, recuperado da base)
- "Cade meu pedido PED-10293?" -> **function calling** (dado vivo, consultado na fonte da verdade)

O roteador decide, por pergunta, qual caminho seguir. Nenhum status de pedido e recuperado por similaridade: ele e sempre consultado ao vivo.

## Estrutura

```
src/
  knowledge-base.js  base estatica + retrieve() por similaridade (RAG)
  tools.js           tool get_order_status + fonte da verdade (function calling)
  index.js           roteador por intencao + demo executavel
```

## Rodar

Nao precisa de chave de API: a demo usa um roteador local por intencao.

```bash
npm install
npm run demo
```

Saida esperada: perguntas de conhecimento caem no RAG, perguntas sobre um pedido especifico caem na tool que consulta o status fresco.

## Como fica com um modelo de verdade

Em producao voce expoe **tanto** a busca semantica **quanto** as tools ao mesmo modelo e deixa ele decidir. Com a Anthropic Messages API, a tool de status vai no array `tools` e o modelo emite um bloco `tool_use`; seu backend executa `runTool`, devolve um `tool_result` e o modelo redige a resposta final com o dado fresco.

```js
import Anthropic from '@anthropic-ai/sdk';
import { orderStatusTool, runTool } from './src/tools.js';

const client = new Anthropic();
const res = await client.messages.create({
  model: 'claude-sonnet-4-5',
  max_tokens: 512,
  tools: [orderStatusTool],
  messages: [{ role: 'user', content: 'Cade meu pedido PED-10293?' }],
});
// res.stop_reason === 'tool_use' -> execute runTool e devolva o tool_result.
```

Regra de ouro: o modelo **propoe** a chamada e os argumentos; o seu backend **valida** (tipo, formato, permissao) e **executa**.

## Licenca

MIT. Veja [LICENSE](LICENSE).
