# Coração — guia para a IA que vai implementar o motor

Você (IA) vai conectar um modelo de linguagem offline (~1.3 GB) a este app. O app já está pronto: telas, armazenamento, memória, notificações e o "contrato" de comunicação. Leia nesta ordem:

1. `01-telas-e-botoes.md` — o que cada tela e botão faz.
2. `02-dados.md` — onde e como tudo é guardado.
3. `03-contrato-do-motor.md` — a requisição que o app envia e a resposta esperada.
4. `04-prompt-do-sistema.md` — o prompt que define a personagem.
5. `05-comandos.md` — como a IA controla o app.
6. `06-notificacoes.md` — como e quando a personagem chama o usuário.

Código relevante: `src/lib/engine.ts` (prompt, comandos, chamada ao motor, modo de teste), `src/lib/store.ts` (dados), `src/lib/notify.ts`, `src/components/AppEffects.tsx` (laço de notificações).
