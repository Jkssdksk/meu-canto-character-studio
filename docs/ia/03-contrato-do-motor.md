# Contrato do motor
O app chama um servidor **compatível com OpenAI** (llama.cpp `llama-server`, Ollama, LM Studio, KoboldCpp, vLLM…):

`POST {endereço}/v1/chat/completions`
```json
{ "model": "local", "messages": [ {"role":"system","content":"<prompt do sistema>"}, ...últimas 40 mensagens ] }
```
Resposta esperada: `choices[0].message.content` (texto). Pode conter blocos de comando (ver 05).

Teste de conexão: `GET {endereço}/v1/models` deve responder 200.

O servidor precisa liberar CORS para a origem do app (ex.: `llama-server --host 0.0.0.0` e cabeçalho `Access-Control-Allow-Origin: *`; no Ollama `OLLAMA_ORIGINS=*`).
No celular, use o IP da máquina na rede (ex.: `http://192.168.0.10:8000`). Num site https, o navegador pode bloquear `http://` — rode o motor com https ou use o app localmente.

Se o motor falhar ou não existir, `getReply` usa `simulateReply` (modo de teste) para o app funcionar de ponta a ponta.
Para embutir o modelo no próprio aparelho no futuro, basta trocar o corpo de `getReply` em `src/lib/engine.ts` mantendo a mesma entrada/saída.
