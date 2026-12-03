# Telas e botões

## Início — "Minhas personagens" (`/`)
- Vazio: texto "Você ainda não criou nenhuma personagem", botão "+ Criar minha primeira IA" e botão flutuante "+". Ambos abrem `/nova`.
- Com personagens: grade de cards (foto, nome, relação, personalidade). Bolinha rosa = última mensagem foi da personagem (não lida). Tocar abre `/chat/:id`.
- Engrenagem: abre Configurações.

## Nova personagem (`/nova`) e Mudar personalidade (`/personagem/:id`)
Campos: foto (recortada 480×480), nome (obrigatório), personalidade (texto livre), relação (Amiga, Amigo, Namorada, Namorado, Esposa, Esposo, Psicólogo(a), Customizado + texto explicando), gênero (Feminino, Masculino, Outro + texto), altura, profissão (opcional), educação (opcional), estilos de resposta (vários: Amorosa, Comportada, Tímida, Safada, Estressada, Divertida, Sarcástica, Carente, Protetora, Misteriosa), Conteúdo +18. "Salvar e conversar" abre o chat.

## Chat (`/chat/:id`)
- Topo: voltar, foto + nome (+ "digitando…"), balão de memória (com contador), menu.
- Mensagens: `*texto*` aparece em itálico como ação.
- Botão `*`: insere asteriscos para escrever uma ação.
- Aviso "Modo de teste" quando o motor não respondeu.
- Deslizar da borda esquerda para o meio (ou tocar no nome/menu) abre o menu lateral:
  - Mudar personalidade → `/personagem/:id`
  - Conteúdo +18 (liga/desliga)
  - Notificações: liga/desliga, horário "Das/Até", "Me chamar se eu sumir por" 1–24 h
  - Resetar conversa e memória (com confirmação)
  - Criar outra personagem, Minhas personagens, Apagar personagem
- Balão de memória: lista em 3 grupos — "O que sei de você" (fato), "O que penso de você" (pensamento), "Momentos importantes" (evento). Usuário pode editar, apagar, adicionar e apagar tudo.

## Configurações (`/configuracoes`)
- Aparência: Claro / Escuro / Automático.
- Notificações: Silenciar tudo; permitir notificações no aparelho.
- Motor de IA: endereço, modelo, "Testar conexão" (GET `/v1/models`).
