# Dados
Tudo fica no aparelho (localStorage, chave `ai-companion:v1`), nada vai para a nuvem:
```ts
{ characters: Character[], messages: { [charId]: Message[] }, memory: { [charId]: MemoryItem[] }, settings }
```
Tipos completos em `src/lib/types.ts`. Cada personagem tem chat e memória próprios.
