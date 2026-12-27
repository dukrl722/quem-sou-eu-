# Quem sou eu?

Protótipo em Expo (SDK 58). Escolha um tema, ponha o celular na testa e adivinhe a palavra com as dicas dos amigos.

- Inclinar para cima (tela para o teto): acertou
- Inclinar para baixo (tela para o chão): pular
- Arrastar a palavra na tela faz o mesmo: para cima acertou, para baixo pula
- Um toque rápido na tela também conta como acerto
- O jogo não pede permissão: ler a inclinação não exige nenhuma no iPhone nem no Android
- Sem sensor de movimento (simulador, computador): aparecem os botões Acertei e Pular

## Rodar

Requer Node 22.13+ ou 24 (`nvm use`) e [pnpm](https://pnpm.io/installation).

    pnpm install
    pnpm start

Abra o QR code no Expo Go, com celular e computador na mesma rede.

## Onde mexer

- Temas e palavras: `src/game/themes.ts`
- Sensibilidade do gesto: `TRIGGER` e `NEUTRAL` em `src/game/tilt.ts`
- Testes: `pnpm test`; tipos: `pnpm typecheck`
- Nova dependência do Expo: `pnpm exec expo install <pacote>`

## Decisões que o código não explica sozinho

- `useTilt.web.ts` existe porque o `DeviceMotion` do expo-sensors 58 falha no navegador (não tem `addListener`). Safari e outros navegadores usam sinais opostos no eixo Z.
- `LINE` em `fitText.ts` é a altura natural da fonte Bowlby One; com menos, o iOS corta o topo das letras.
- `SHORT_LETTER` dá folga a palavras curtas com letras largas, como "Mamão" e "BMX".
- `TRIGGER` e `NEUTRAL` são o seno do ângulo: cerca de 40° para disparar e 20° para voltar a contar como reto.
- `TAP_MS` ignora toques demorados, que costumam ser a mão segurando o celular.

## Formatação

    pnpm dlx prettier@3 --write "*.{ts,tsx,json}" "src/**/*.{ts,tsx,json}"
