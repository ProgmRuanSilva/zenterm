# Agent Guidelines (`AGENTS.md`)

Este arquivo contém o contexto do projeto, stack tecnológica e diretrizes arquiteturais para assistentes de inteligência artificial trabalharem no **ZenTerm**, um emulador de terminal moderno focado em design minimalista e animações fluidas.

## 🎯 Visão Geral do Projeto (ZenTerm)

O **ZenTerm** é um emulador de terminal baseado em tecnologias web, projetado para ter alta performance e uma interface de usuário de altíssima qualidade (rica em micro-interações e animações usando `motion`). 

- O backend de terminal é gerenciado localmente usando `node-pty`.
- A renderização no frontend baseia-se em tecnologias modernas e de alta performance como o `ghostty-web` (um terminal renderer altamente otimizado).
- Integrações suaves, UI rica com "glassmorphism" e animações de estado são prioridade.

## 💻 Stack Tecnológica

- **Core:** Electron, Node.js
- **Frontend:** React 19, TypeScript
- **Build Tool:** Vite (através do `electron-vite`)
- **Terminal Backend:** `node-pty`
- **Terminal Rendering:** `ghostty-web`
- **Animações:** `motion` (Framer Motion v12+)

## 📁 Estrutura de Diretórios

O projeto utiliza o padrão comum de aplicações Electron empacotadas via `electron-vite`:
- `/src/main/`: Processo principal (Main Process) do Electron. Gerenciamento de janelas, ciclo de vida do SO e comunicação primária com o terminal via `node-pty`.
- `/src/preload/`: Scripts de Preload. Responsáveis por criar uma ponte segura (IPC) expondo APIs estritas ao Frontend (Renderer), sem expor o módulo Node.js diretamente.
- `/src/renderer/`: Interface de usuário. Todo o código React, estilos, componentes animados (`motion`) e a instanciação do canvas/frontend do terminal com `ghostty-web`.
- `/chats/`: Diretório contendo documentação da concepção do design, estudo de referências e guias sobre como componentes visuais específicos devem se comportar (ex: estudos de animações com framer-motion).
- `/out/`: Diretório gerado contendo o código compilado final da aplicação.

## 🧠 Regras e Diretrizes para Agentes de IA

Ao escrever, modificar ou analisar código neste projeto, **siga estritamente as regras abaixo**:

1. **Separação de Preocupações (IPC Seguro):**
   - **NUNCA** importe módulos de Node.js (como `fs`, `path`, `child_process` ou `node-pty`) diretamente dentro da pasta `/src/renderer/`.
   - O Renderer deve se comunicar com o Main Process exclusivamente via contexto seguro injetado pelo preload (comumente `window.api` ou `window.electron`).
   - O `node-pty` deve rodar **sempre no processo Principal (main)**, enviando e recebendo os dados de stdout/stdin do Renderer via IPC.

2. **Design UI/UX e Animações (`motion`):**
   - O projeto dá **extrema importância a micro-interações e UI de alto nível**. Não construa componentes simplistas ou crus.
   - Use o `motion` (novo framer-motion) para animações de layout (com a prop `layout`), transições de entrada/saída, hovers e estados de carregamento.
   - Consulte e utilize os padrões descritos em arquivos dentro de `/chats/` para entender referências de design exigidas pelo desenvolvedor.
   - Privilegie interfaces minimalistas, com espaçamentos harmoniosos (design system) e paletas de cores modernas (dark mode sofisticado, uso inteligente de opacidade).

3. **Gerenciamento do Terminal (`ghostty-web`):**
   - Para garantir performance, evite re-renderizações desnecessárias em qualquer componente React que envelopa a instância do terminal.
   - Trate o evento de resize (redimensionamento de janelas) corretamente calculando os novos tamanhos e enviando cols/rows para o backend (pty) no Main Process.
   - Instâncias do terminal geralmente interagem com o DOM via React refs. Tenha atenção ao ciclo de vida e limpezas em hooks (`useEffect` cleanup function) para evitar memory leaks do WebGL/Canvas/WASM.

4. **Tratamento de Tipos (TypeScript):**
   - O uso de TypeScript estrito é mandatório. Evite o uso de `any`.
   - Garanta que as interfaces de comunicação do IPC (definidas entre `main`, `preload` e `renderer`) estejam estritamente tipadas globalmente, para não perder o autocomplete.

5. **Sintaxe Moderna (React 19 & ECMAScript):**
   - O projeto está equipado com React 19. Sinta-se encorajado a usar padrões atualizados do React.
   - Escreva funções e métodos claros, pequenos, imutáveis e bem documentados quando a lógica se tornar complexa.

6. **Build e Empacotamento (Manjaro/Arch Linux):**
   - Para compilar um pacote nativo `.pacman`, certifique-se de que o target `pacman` está listado no `electron-builder.yml`.
   - **Problema comum do `fpm`:** O `electron-builder` utiliza o `fpm` (baseado em Ruby) que falha em distribuições Arch modernas por falta da `libcrypt.so.1`. Instale a dependência de sistema necessária rodando: `sudo pacman -S --noconfirm libxcrypt-compat`.
   - **Geração:** Faça o build rodando `npm run build` seguido de `npx electron-builder --linux`.
   - **Instalação:** Como os pacotes gerados podem exigir uma versão antiga do pacote `http-parser` (inexistente nos repositórios atuais), instale o pacote gerado ignorando dependências rígidas: `sudo pacman -Udd --noconfirm dist/nome-do-pacote.pacman`.


---

> **Nota Final para os Agentes:** Caso sinta que está desviando da premissa arquitetural principal do Electron ou do design visual minimalista do ZenTerm, pare e solicite feedback ao usuário (USER) antes de prosseguir.
