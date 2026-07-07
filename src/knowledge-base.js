// Base de conhecimento ESTATICA: texto ja escrito, recuperado por similaridade (RAG).
// Aqui o "vector store" e simulado com uma busca por palavras-chave, so para a demo
// rodar sem dependencias externas. Em producao voce usaria embeddings + vector store.

export const documents = [
  {
    id: 'politica-troca',
    title: 'Politica de troca e devolucao',
    text: 'Voce pode trocar ou devolver um produto em ate 30 dias a partir do recebimento. Produtos com defeito de fabrica tem prazo estendido de 90 dias. O reembolso e feito na mesma forma de pagamento em ate 10 dias uteis.',
  },
  {
    id: 'garantia',
    title: 'Garantia estendida',
    text: 'A garantia estendida cobre defeitos por 12 meses alem da garantia legal. Ela nao cobre mau uso, quedas ou contato com liquidos. O acionamento e feito pelo mesmo canal de compra.',
  },
  {
    id: 'entrega',
    title: 'Prazos e regioes de entrega',
    text: 'Entregamos para todo o pais. O prazo padrao e de 3 a 7 dias uteis nas capitais e de 7 a 15 dias uteis no interior. Regioes remotas podem ter prazo adicional informado no checkout.',
  },
];

// Busca lexical simples: conta quantos termos da pergunta aparecem em cada documento.
// Substitui o retrieval por embeddings apenas para manter a demo autocontida.
export function retrieve(question, topK = 1) {
  const terms = question
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/\W+/)
    .filter((t) => t.length > 3);

  const scored = documents.map((doc) => {
    const haystack = (doc.title + ' ' + doc.text)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
    const score = terms.reduce((acc, t) => acc + (haystack.includes(t) ? 1 : 0), 0);
    return { doc, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.doc);
}
