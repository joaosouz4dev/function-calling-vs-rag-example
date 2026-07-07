// Demo lado a lado: a MESMA conversa mistura perguntas de dado estatico (RAG)
// e de dado vivo (function calling). O roteador decide, por pergunta, qual
// caminho seguir. Roda sem chave de API: usa um roteador local por intencao.
//
// Em producao voce expoe TANTO a busca semantica QUANTO as tools ao mesmo modelo
// (Anthropic Messages API) e deixa o proprio modelo decidir. Ver README.

import { retrieve } from './knowledge-base.js';
import { orderStatusTool, runTool } from './tools.js';

const STATUS_LABEL = {
  em_separacao: 'em separacao',
  enviado: 'enviado',
  entregue: 'entregue',
};

// Detecta se a pergunta cita um pedido especifico (dado vivo -> function calling).
function extractOrderId(question) {
  const match = question.match(/PED-\d+/i);
  return match ? match[0].toUpperCase() : null;
}

// Roteia por intencao: pedido especifico vai para a tool; o resto vai para RAG.
function answer(question) {
  const orderId = extractOrderId(question);

  if (orderId) {
    // Caminho function calling: consulta a fonte da verdade AO VIVO.
    const result = runTool('get_order_status', { order_id: orderId });
    if (!result.found) {
      return { route: 'function_calling', text: `Nao encontrei o pedido ${orderId}.` };
    }
    const label = STATUS_LABEL[result.status] || result.status;
    const carrier = result.carrier ? ` pela ${result.carrier}` : '';
    return {
      route: 'function_calling',
      text: `Seu pedido ${orderId} esta ${label}${carrier}. Previsao: ${result.eta}.`,
    };
  }

  // Caminho RAG: recupera conhecimento estatico por similaridade.
  const [doc] = retrieve(question, 1);
  if (!doc) {
    return { route: 'rag', text: 'Nao encontrei essa informacao na base de conhecimento.' };
  }
  return { route: 'rag', text: `${doc.text} (fonte: ${doc.title})` };
}

const conversation = [
  'Qual o prazo de troca de um produto?',      // estatico -> RAG
  'Cade meu pedido PED-10293?',                // vivo -> function calling
  'Como funciona a garantia estendida?',       // estatico -> RAG
  'E o pedido PED-55010, ja saiu?',            // vivo -> function calling
];

console.log('=== Function calling vs RAG: roteamento por intencao ===\n');
for (const q of conversation) {
  const { route, text } = answer(q);
  const tag = route === 'function_calling' ? '[TOOL ]' : '[RAG  ]';
  console.log(`${tag} Pergunta: ${q}`);
  console.log(`        Resposta: ${text}\n`);
}

console.log('Observe: perguntas de dado VIVO (status de pedido) foram para a tool,');
console.log('que consulta a fonte da verdade; perguntas de conhecimento ESTATICO');
console.log('foram para o RAG. Nenhum status foi recuperado por similaridade.');

// Exportado para inspecao/tests.
export { answer, orderStatusTool };
