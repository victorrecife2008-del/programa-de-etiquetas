# Pendências guardadas (para fazer depois)

Esta branch guarda trabalho pronto, mas **ainda não publicado**. O app no ar continua sendo o da branch `main`.

## 1. Transferências com leitura de código (pronto e testado, falta publicar)
- Nova aba **Transferir**: separação lendo o QR das etiquetas (toda etiqueta, inclusive 40×30 e 50×30, passa a ter QR com o código do lançamento) e o código de barras dos insumos (câmera ou leitor USB/Bluetooth).
- Destinos cadastrados em Ajustes › Lojas e unidades.
- Código de barras novo: o administrador escolhe a qual produto pertence e o código fica guardado no produto.
- Finalizar e enviar; no destino, **Conferir recebimento** lendo de novo: mostra faltando, a mais e fora da lista.
- Histórico de 60 dias e **planilha** (CSV que abre no Excel).
- App Android ganha permissão de câmera.
- **Antes de publicar:** atualizar as regras do Firestore no console do Firebase com o arquivo `firestore.rules` desta branch (inclui a coleção `transferencias`).
- Código-fonte em `fonte/` (src, testes e scripts de build). Teste principal: `fonte/test/transf_test.py`.

## 2. Envio para grupo de WhatsApp (só ideia)
1. **Botão de compartilhar** (recomendado): o app gera o PDF/planilha e abre o WhatsApp; a pessoa escolhe o grupo. Grátis.
2. **API oficial (Cloud API, Groups API)**: exige Conta Comercial Oficial (selo), grupo criado pela API com no máximo 8 pessoas, cobrança por mensagem entregue.
3. **Serviços não oficiais** (Z-API, Evolution API): risco de bloqueio do número. Não recomendado.

## 3. Requisição de estoque pela API da Saipos (só plano)
- API de Dados da Saipos (saipos-data-api.readme.io): R$ 59,90/mês por token por loja; token pedido por formulário, chega em até 24h.
- Campos do ingrediente: `id_store`, `id_store_ingredient`, `desc_store_ingredient`, `desc_store_group_ingredient`, `short_desc_unit_measure`, `current_inventory`, `minimium_stock`.
- Limites: intervalo de datas de até 15 dias por consulta; 500 requisições a cada 5 minutos por IP.
- Plano: o robô do Google Apps Script (o mesmo do e-mail) guarda o token, busca o estoque de hora em hora e grava no Firebase; o app mostra por loja os itens abaixo do mínimo (sugestão = mínimo − atual), a pessoa ajusta e a requisição vira uma Transferência.
- Falta: quantas lojas e qual é a cozinha central; pedir o token; definir se completa só até o mínimo ou até um estoque ideal.
- Atenção: na documentação, a movimentação de estoque aparece "em manutenção".
