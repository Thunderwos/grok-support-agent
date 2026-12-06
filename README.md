# Grok Support Agent (Apps Script + Sheets)

Protótipo funcional de agente de atendimento que recebe solicitações, consulta uma base de conhecimento fictícia, classifica o caso e gera uma resposta estruturada usando a **API do Grok** (structured outputs).

## Objetivo
Demonstrar integração real com a API do Grok dentro de um fluxo Google (Apps Script + Google Sheets):
- Recebe solicitação
- Consulta base de conhecimento (planilha)
- Chama Grok com saída estruturada (JSON Schema)
- Aplica regras de revisão humana
- Registra tudo em uma fila no Sheets

## O que este protótipo faz
- Interface simples (pode ser executada via função ou Web App)
- Base de conhecimento fictícia (10–20 FAQs)
- Classificação + resposta sugerida + fontes consultadas
- Encaminhamento automático para revisão quando necessário
- Sem envio automático de mensagens ou ações irreversíveis

## O que este protótipo **não** faz
- Não atende clientes reais
- Não envia e-mails ou mensagens
- Não toma decisões financeiras
- Não é um produto em produção

## Como testar
1. Crie um novo projeto no [Google Apps Script](https://script.google.com)
2. Copie o conteúdo de `Code.gs` para o editor
3. Crie uma planilha com a aba `KnowledgeBase` e cole os dados de `sample-knowledge-base.csv`
4. Em **Project Settings → Script Properties**, adicione a chave `XAI_API_KEY` (sua chave da [console.x.ai](https://console.x.ai))
5. Execute a função `processRequest` com um texto de teste
6. Verifique a aba `Tickets` (será criada automaticamente)

## Estrutura
- `Code.gs` — código principal (chamada à API + regras)
- `sample-knowledge-base.csv` — base fictícia de exemplo
- Este README

## Limitações conhecidas
- Base de conhecimento pequena e fictícia
- Requer chave de API válida e limite de gastos configurado
- Resultados devem sempre ser revisados por humano antes de uso real

## Para a candidatura Grok for Builders
Este repositório demonstra uso real da API do Grok com structured outputs em um fluxo prático e reproduzível.