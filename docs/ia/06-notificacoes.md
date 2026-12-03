# Notificações
- A cada minuto (`AppEffects`), para cada personagem: dispara se notificações ligadas, "Silenciar tudo" desligado, hora dentro de "Das/Até" (pode passar da meia-noite) e o usuário sumiu há mais que "a cada X horas".
- A mensagem entra no chat como fala da personagem e aparece como notificação do aparelho (com foto e nome). 10 namoradas = até 10 notificações.
- Textos com emoção vêm de `notificationText()` em `src/lib/notify.ts` (românticos, amizade, psicólogo). Com o motor ligado, troque por uma geração: peça ao modelo "Escreva uma mensagem curta e carinhosa puxando assunto, usando a memória".
- Limitação atual: só dispara com o app aberto ou instalado em segundo plano recente. Para notificar com o app fechado é preciso um serviço de push (ex.: Firebase) ou o app nativo agendando notificações locais.
