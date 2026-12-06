/**
 * Grok Support Agent - Skeleton
 * Google Apps Script + Grok API (structured outputs)
 */

function processRequest(userMessage) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('XAI_API_KEY');
  if (!apiKey) {
    throw new Error('Defina XAI_API_KEY nas Script Properties');
  }

  // 1. Busca simples na base de conhecimento (aba KnowledgeBase)
  const knowledge = searchKnowledgeBase(userMessage);

  // 2. Monta o prompt
  const systemPrompt = `Você é um assistente de atendimento. Use apenas as informações da base de conhecimento fornecida.
Responda em JSON com os campos: categoria, prioridade, resumo, resposta_sugerida, fontes_consultadas, encaminhar_para_revisao, motivo_da_revisao.
Categorias permitidas: suporte, cobranca, tecnico, outro.
Prioridades: baixa, media, alta.
Se não houver informação suficiente, defina encaminhar_para_revisao = true.`;

  const userPrompt = `Solicitação do usuário:\n${userMessage}\n\nBase de conhecimento relevante:\n${knowledge}`;

  // 3. Chamada à API do Grok com structured output
  const response = callGrokStructured(apiKey, systemPrompt, userPrompt);

  // 4. Aplica regras de segurança (exemplo simples)
  if (!response.fontes_consultadas || response.fontes_consultadas.length === 0) {
    response.encaminhar_para_revisao = true;
    response.motivo_da_revisao = 'Nenhuma fonte da base de conhecimento foi utilizada';
  }

  // 5. Registra no Sheets
  logTicket(userMessage, response);

  return response;
}

function callGrokStructured(apiKey, systemPrompt, userPrompt) {
  const url = 'https://api.x.ai/v1/chat/completions';
  const payload = {
    model: 'grok-4',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'ticket_response',
        strict: true,
        schema: {
          type: 'object',
          properties: {
            categoria: { type: 'string', enum: ['suporte', 'cobranca', 'tecnico', 'outro'] },
            prioridade: { type: 'string', enum: ['baixa', 'media', 'alta'] },
            resumo: { type: 'string' },
            resposta_sugerida: { type: 'string' },
            fontes_consultadas: { type: 'array', items: { type: 'string' } },
            encaminhar_para_revisao: { type: 'boolean' },
            motivo_da_revisao: { type: 'string' }
          },
          required: ['categoria', 'prioridade', 'resumo', 'resposta_sugerida', 'fontes_consultadas', 'encaminhar_para_revisao', 'motivo_da_revisao'],
          additionalProperties: false
        }
      }
    }
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + apiKey },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const json = JSON.parse(res.getContentText());

  if (json.choices && json.choices[0] && json.choices[0].message) {
    return JSON.parse(json.choices[0].message.content);
  }
  throw new Error('Erro na chamada ao Grok: ' + res.getContentText());
}

function searchKnowledgeBase(query) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('KnowledgeBase');
  if (!sheet) return 'Nenhuma base de conhecimento encontrada.';

  const data = sheet.getDataRange().getValues();
  // Retorna as primeiras linhas como exemplo (implemente busca melhor se quiser)
  return data.slice(0, 6).map(row => row.join(' | ')).join('\n');
}

function logTicket(message, response) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('Tickets');
  if (!sheet) {
    sheet = ss.insertSheet('Tickets');
    sheet.appendRow(['Data', 'Mensagem', 'Categoria', 'Prioridade', 'Resposta', 'Revisão', 'Motivo']);
  }
  sheet.appendRow([
    new Date(),
    message,
    response.categoria,
    response.prioridade,
    response.resposta_sugerida,
    response.encaminhar_para_revisao,
    response.motivo_da_revisao
  ]);
}

// Função de teste rápido
function test() {
  const result = processRequest('Como faço para cancelar minha assinatura?');
  Logger.log(JSON.stringify(result, null, 2));
}
