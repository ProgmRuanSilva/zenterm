# Funcionamento da Animação do Cursor no Monkeytype

Este documento detalha o funcionamento da animação, movimentação e estilização do cursor (caret) no Monkeytype.

---

## 1. Estrutura de Arquivos Principal
* **Lógica (TypeScript):** [caret.ts](file:///home/desktop/projects/monkeytype/frontend/src/ts/elements/caret.ts) - Define a classe `Caret` e seus métodos de movimentação/animação.
* **Estilização (SASS):** [caret.scss](file:///home/desktop/projects/monkeytype/frontend/src/styles/caret.scss) - Define as classes e aparências físicas do cursor.
* **Animações (SASS):** [animations.scss](file:///home/desktop/projects/monkeytype/frontend/src/styles/animations.scss) - Contém os keyframes das animações de piscar (blinking).

---

## 2. Movimentação e Posicionamento (`goTo`)
O posicionamento do cursor na tela é calculado dinamicamente à medida que o usuário digita:
1. O método `goTo` recebe o `wordIndex` e o `letterIndex` atuais.
2. Ele obtém o elemento da letra correspondente no DOM e delega para o método `getTargetPositionAndWidth` para obter as coordenadas `{ left, top, width }`.
3. O cálculo do posicionamento trata especificidades como:
   * **RTL (Right-To-Left):** Caso a palavra ou idioma seja escrito da direita para a esquerda.
   * **Zen Mode / Blind Mode:** Ajustes para quando as letras extras ou o layout são ocultados.
   * **Tape Mode (Fita):** Quando as palavras rolam em uma única linha horizontal contínua.
   * **Scroll e Line Jump (Quebra de Linha):** Sincronização de margens verticais durante a quebra de linha.

---

## 3. Animação de Transição (`smoothCaret`)
O Monkeytype possui uma configuração de cursor suave (smooth caret) que suaviza a transição física entre as letras:
* **Com Smooth Caret Ativo:** 
  O método `animatePosition` utiliza a API do anime.js para animar as propriedades CSS `left`, `top` e `width` do elemento com o easing `inOut(1.25)`.
  As velocidades de transição são mapeadas conforme a configuração do usuário:
  * `slow`: 150ms
  * `medium`: 100ms
  * `fast`: 85ms
* **Com Smooth Caret Inativo:**
  O método `setPosition` é chamado diretamente, definindo as propriedades CSS de forma imediata (sem transição gradual).

---

## 4. Animação de Piscar (Blinking)
A animação de pulsação (piscar) possui dois modos principais controlados por CSS keyframes:
* **Smooth (Suave):** Utiliza `@keyframes caretFlashSmooth`, que faz a opacidade do elemento oscilar de forma senoidal entre `0` e `1` (fade-in / fade-out).
* **Hard (Rígido):** Utiliza `@keyframes caretFlashHard`, que alterna a opacidade diretamente entre `1` (visível de 0% a 50%) e `0` (invisível de 51% a 100%).

---

## 5. Aparência e Estilos Visuais
As aparências do cursor são definidas aplicando classes CSS dinâmicas ao elemento `#caret` ou `#paceCaret`:
* `default`: Linha vertical fina (`width: 0.1em`).
* `block`: Bloco retangular (`width: 0.5em`).
* `outline`: Contorno de bloco (sem preenchimento).
* `underline`: Linha horizontal abaixo da letra (`height: 0.1em`).
* **Customizados:** Temas visuais que utilizam imagens como `carrot` (cenoura), `banana` ou `monkey` (macaco).
