# Meu Canto Character Studio

Quero criar um aplicativo, aonde tô criando o motor por fora, aqui vamos criar o aplicativo, mais a ia em si pesa 1.3 gb e é muito pesado para te mandar aqui... Vamos criar um aplicativo que quando o usuário entrar nele, vai pedir para o usuário adicionar a foto da personagem, o nome da personagem com quem ele vai conversar.. embaixo descrever a personalidade da ia, o que a ia será dele, amiga, amigo, namorada, namorado, esposa, esposo, psicológo ou customizado, aonde o usuário poderá explicar e ia deverá seguir o personagem de acordo com as escolhas, iremos usar uma ia modificada offline. Nessa aba terá a aba da personagem, feminino, masculino ou outro aonde o usuário poderá informar, altura, profissão opcional, educação opcional e também o estilo que a ia vai responder, mais safada, comportada, tímida, amorosa, estressada e etc e lá embaixo ter o botão de salvar quando salvar, vai abrir o chat para o usuário conversar com a ia, não esqueça que quando o usuário por uma frase entre esses dois caracteres a ia vai entender como uma ação *se aproximou dela* tem que ter uma barra lateral quando o usuário deslizar da esquerda para o meio, vai aparecer um menu lateral com a opção de resetar e voltar para criar outro personagem, opção de mudar personalidade, definir se a ia será +18 ou não, essas coisas

Tem que ter tipo um balãozinho em cima para o usuário acessar a memória da ia naquele chat, tudo de importante que acontece a ia vai guadar ali como se fosse uma memória de consulta dela, pode guardar em cache isso por exemplo e o usuário poderá apagar tudo isso, ou editar ou ler o que a ia sabe dele, pensa sobre ele e etc, será um pensamento da ia, para ela sempre consultar isso, e na interface do chat, em cima tem que ter a fotinha da personagem que o usuário definiu, o nome dela

Mais essas várias personagens pode ser alternadas como? Só se quando o usuário entrar no app, aparecer uma tela vazia, e ter um botão de + aí o usuário poderá criar sua primeira ia e etc... Aí esses personagens ficaram nessa tela como cards, com nome e foto, personalidade e o usuário clicar na personagem e abre o chat com ela e etc

Da pra fazer manda notificação para o usuário, tipo se o cara tiver 10 namorada, vai aparecer 10 notificação kkk, mais coloque a opção de pode controlar o horário dessas notificação e opção de desligar kkk

Não só sumiu, mensagens com mais emoção, carinho e etc, aqui faremos o coração, depois vou implementar a ia em outra ia, só crie a interface, sistema, prompt  e coloque os prompt dentro do zip, para outra ia entender o que cada botão faz, como funciona o app, e como implementar a ia, pq a ia tem que poder controlar todo o aplicativo, conversar naturalmente e etc

## Locked
- Tela inicial (wireframes anexados "Primeira vez (vazia)" e "Com personagens", mobile): na primeira vez, tela vazia com texto "Você ainda não criou nenhuma personagem", botão "+ Criar minha primeira IA" e botão flutuante +. Depois, as personagens ficam como cards em grade de 2 colunas com foto, nome, relação e personalidade; tocar no card abre o chat com ela. O usuário disse: "aparecer uma tela vazia, e ter um botão de + ... esses personagens ficaram nessa tela como cards, com nome e foto, personalidade e o usuário clicar na personagem e abre o chat". Cada personagem tem seu próprio chat e sua própria memória.
- Notificações (o usuário aceitou a proposta): app instalável no celular (PWA) com notificações; controle por personagem (ligar/desligar, horário permitido, ex. 9h às 22h, e frequência) e um botão geral "silenciar tudo". As mensagens das notificações devem ter emoção e carinho, não só "sumiu" ("Não só sumiu, mensagens com mais emoção, carinho e etc").
- A IA de verdade será conectada depois pelo usuário ("só crie a interface, sistema, prompt"). Incluir no projeto uma pasta de documentação/prompts (para entregar em zip) explicando para outra IA o que cada botão faz, como o app funciona e como implementar a IA, incluindo como a IA pode controlar todo o aplicativo e conversar naturalmente.

## Open
- O visual (os wireframes são só estrutura, cinza não é o visual): paleta, tipografia e estilo ficam a seu critério, combinando com um app de companhia/chat emocional, mobile-first.
- Como o app se conecta ao motor offline (ex.: tela de configuração com o endereço do servidor local) e uma resposta de teste/simulada enquanto o motor não está ligado, para o app funcionar de ponta a ponta.
- Como a IA "controla" o app (formato de comandos/ferramentas), armazenamento local de personagens, chats e memória, e como as mensagens de notificação são geradas/agendadas com um motor offline.

Build a real working app, not a clickable prototype; the screen files show layout and structure only (wireframes) and are never code to copy. The screens are the moments the user designed, not the whole product. Before building, walk through each flow as its user would and design what the pictures leave out, as a product designer would for this product: the steps a flow needs to finish and how the app responds to what the user does, including the moments its users will actually run into, like waiting on something or finding nothing yet. Add nothing a user of this product would never meet. Never leave a step the product's core flows need as "coming soon". Where such a step needs an outside service, build every part up to it and say in your reply what's left to connect. Look at every screen's picture before writing code. A wireframe gives structure only: build it in the app's own look. Build and check each screen at phone 393×764. After building, screenshot the app, check each wireframe's screen against its structure, never its grey look. End your reply with "Changed from the mockups": each deliberate change and why, and "Added beyond the mockups": each step, state or interaction you built that no screen shows.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c07156d0-165b-4ba9-bb25-76d10e7ab155).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
