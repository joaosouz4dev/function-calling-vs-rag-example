// Dado VIVO: consultado no momento da pergunta (function calling).
// A "fonte da verdade" e um banco em memoria; em producao seria a API/banco real.

const ORDERS = {
  'PED-10293': {
    status: 'enviado',
    carrier: 'Transportadora Rapida',
    eta: '2 dias uteis',
  },
  'PED-55010': {
    status: 'em_separacao',
    carrier: null,
    eta: '5 dias uteis',
  },
};

// Definicao da tool exposta ao modelo. O modelo NAO executa: so decide chamar.
export const orderStatusTool = {
  name: 'get_order_status',
  description:
    'Consulta o status atual de um pedido pelo numero. Use sempre que o usuario perguntar sobre um pedido especifico; nunca invente o status.',
  input_schema: {
    type: 'object',
    properties: {
      order_id: { type: 'string', description: 'Numero do pedido, ex: PED-10293' },
    },
    required: ['order_id'],
  },
};

// Execucao real da tool: consulta a fonte da verdade e devolve o dado fresco.
export function runTool(name, input) {
  if (name === 'get_order_status') {
    const order = ORDERS[input.order_id];
    if (!order) return { found: false };
    return { found: true, ...order };
  }
  throw new Error('Tool desconhecida: ' + name);
}
