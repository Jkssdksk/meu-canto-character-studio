# Como a IA controla o app
A IA escreve comandos no fim da resposta; o app executa e os esconde do usuário (`parseReply` + `applyCommands`):

```
<<comando>>{"tool":"memoria_adicionar","tipo":"fato","texto":"Faz aniversário dia 12/03"}<</comando>>
```

| tool | campos | efeito |
|---|---|---|
| memoria_adicionar | tipo: fato \| pensamento \| evento, texto | guarda na memória |
| memoria_editar | id, texto | corrige uma memória (ids aparecem no prompt) |
| memoria_apagar | id | esquece |
| definir_estilo | estilos: string[] | muda o jeito de responder |
| definir_personalidade | texto | reescreve a personalidade |
| notificacoes | ligado?, inicio? "HH:MM", fim?, a_cada_horas? | ajusta notificações ("me chama só de noite") |

Para adicionar uma ferramenta: inclua no tipo `Command`, trate em `applyCommands` e descreva no `buildSystemPrompt`.
Se o motor suportar *tool calling* nativo, converta as `tool_calls` para esse mesmo formato antes de `applyCommands`.
