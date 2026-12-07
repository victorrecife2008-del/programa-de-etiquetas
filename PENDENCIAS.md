# Pendências

## Feito (3/12/2026)
- Transferências com leitura de código: publicado. Regras do Firebase atualizadas (`firestore.rules`).
- Botão **Enviar pelo WhatsApp** no relatório do dia, nas transferências e nas requisições.
- Tela de **Requisição de estoque** (Transferir › Requisição de estoque) e leitura do estoque da Saipos no robô do Google.

## Falta
- **Token da API de Dados da Saipos**: pedir à Saipos (R$ 59,90/mês por loja) e colocar em script.google.com › projeto do relatório › Configurações do projeto › Propriedades do script › `SAIPOS_TOKEN`. O robô lê o estoque de hora em hora.
- Depois do token: em Ajustes › Saipos, dar o nome de cada loja.
- Atenção: na documentação da Saipos, a movimentação de estoque aparece "em manutenção". A posição vem do último registro de cada ingrediente nos últimos 90 dias; itens sem movimento nesse período não aparecem.
- WhatsApp automático (sem tocar): só pela API oficial (Conta Comercial Oficial, grupos de até 8 pessoas, pago) — não feito.

## NF-e de transferência (Focus NFe) — pronto no app, falta ligar
- App: Ajustes › Nota fiscal (ambiente teste/produção, códigos fiscais, dados fiscais das lojas); na transferência, botão "Emitir NF-e e DANFE" → tela de conferência → pedido gravado em `transferencias/<id>.nfe`.
- Robô: `apps-script/NotaFiscal.gs` (novo arquivo no mesmo projeto do Apps Script). Rodar `configurarFocus('homologacao','TOKEN')` e `instalarNotas()` (gatilho a cada 1 min).
- Falta: conta na Focus NFe + empresa cadastrada + certificado A1 no painel deles; token de homologação; códigos fiscais confirmados pelo contador; NCM dos produtos.

## Pedidos da semana — falta publicar no Google/Firebase
- Regras do Firestore: publicar `firestore.rules` (novas coleções `pedidos` e `anexos`). Sem isso, o site/app não salva pedidos.
- Robô do Google: adicionar os arquivos `Pedidos.gs` e `NotaFiscal.gs` e atualizar `Codigo.gs` (chama `verificarPedidos_`). O aviso semanal sai no gatilho de 15 min que já existe.
