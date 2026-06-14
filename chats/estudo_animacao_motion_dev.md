# Estudo de Componente Animado (motion.dev) - Receipt Printer

Este documento detalha o comportamento, estrutura e animações do componente de "Impressão de Recibo" analisado a partir do vídeo. O objetivo é servir como guia definitivo para a implementação utilizando `framer-motion` (motion.dev) em React.

## 1. Visão Geral e Comportamento
O componente simula a impressão de um recibo físico saindo de uma máquina. 
Ele possui uma estrutura de "Card" (a máquina/fundo) e o "Recibo" (o papel impresso que desliza para baixo).

### Estados Principais:
1. **`idle` (Pronto)**: Card pequeno. Exibe título "Order ready", resumo do pedido e botão preto "Print receipt".
2. **`printing` (Imprimindo)**: O botão preto desaparece. O card expande verticalmente de forma suave. O recibo começa a "descer" de dentro do topo do card. Um contador no canto superior direito mostra "printing X/14".
3. **`done` (Concluído)**: O recibo está totalmente exposto mostrando o QR Code. Aparece um botão "Tear off" (Destacar) no topo direito. O texto inferior muda para "Tear off the receipt to reset".

---

## 2. Estrutura de Componentes Sugerida

Para que as animações do `framer-motion` funcionem perfeitamente, a estrutura do DOM precisa ser bem pensada:

```jsx
<motion.div layout className="card-container">
  {/* Header: Fixo no topo */}
  <motion.header layout className="card-header">
    <Title>Receipt #4471</Title>
    <StatusOrActions /> {/* Muda de "Ready" para "Tear off" */}
  </motion.header>

  {/* Máscara do Recibo: Impede que o recibo vaze antes de "sair" */}
  <motion.div layout className="receipt-mask" style={{ overflow: 'hidden' }}>
    <motion.div className="receipt-paper">
      {/* Conteúdo do recibo: bordas serrilhadas e itens do pedido */}
    </motion.div>
  </motion.div>

  {/* Área Inferior (Initial State) */}
  <AnimatePresence>
    {status === 'idle' && (
      <motion.div className="initial-content">
        <Icon />
        <h2>Order ready</h2>
        <Button onClick={startPrinting}>Print receipt</Button>
      </motion.div>
    )}
  </AnimatePresence>
  
  {/* Footer Text */}
  <motion.div layout className="footer-text">
    Tap print to issue the receipt
  </motion.div>
</motion.div>
```

---

## 3. Análise das Animações (`motion.dev`)

### A. Expansão do Card Principal (Morphing)
- **Como funciona**: Quando o conteúdo interno muda (o botão some e a área do recibo cresce), o card inteiro aumenta de altura.
- **Implementação**: Basta usar a prop `layout` no container principal (`<motion.div layout>`). O Framer Motion calculará a diferença de altura e animará suavemente.
- **Easing Estimado**: A expansão é muito fluida, com um leve amortecimento no final. Característico de um `spring`.
  - **Sugestão de transição**: `transition={{ type: "spring", bounce: 0.2, duration: 0.8 }}`

### B. Efeito da Impressora (O Recibo Descendo)
- **Como funciona**: O papel tem bordas serrilhadas (criadas com CSS `mask-image` ou SVG repetido). Ele não apenas desce, mas parece "nascer" de uma fenda.
- **Implementação**: 
  - A `receipt-mask` (container pai do recibo) deve animar sua **altura** de `0` para `auto` ou `100%`.
  - Alternativamente, o recibo dentro da máscara faz um `translateY` de `-100%` para `0`. Como a máscara tem `overflow: hidden`, o recibo vai aparecendo aos poucos.
- **Easing Estimado**: A impressão é linear/constante enquanto o papel desce, mas tem uma aceleração inicial e desaceleração final suave.
  - **Sugestão de transição**: `transition={{ type: "tween", ease: "easeInOut", duration: 2.0 }}` (tempo sincronizado com o contador "printing X/14").

### C. Transições de UI (AnimatePresence)
- **Ocultando o estado inicial**: Quando o usuário clica em "Print", o bloco central (título, botão preto) deve desaparecer.
  - **Entrada**: `initial={{ opacity: 0, scale: 0.9 }}` `animate={{ opacity: 1, scale: 1 }}`
  - **Saída**: `exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}` (Note que há um sutil desfoque ou apenas um fade out rápido).
- **Botão "Tear off"**: Aparece com um *fade-in* assim que a impressão acaba.

---

## 4. Detalhes Visuais (UI/UX)

- **Cores Estimadas**:
  - Background da página: `#FFFFFF`
  - Background do Card: `#F4F4F5` (um cinza bem claro, estilo zinc-100 do Tailwind).
  - Background do Recibo: `#FFFFFF` (cria contraste com o card).
  - Botão Primário: `#18181B` (quase preto).
  - Texto Secundário: `#A1A1AA` (cinza médio).
- **Sombras**: O card possui uma sombra muito difusa, estilo `box-shadow: 0 20px 40px -10px rgba(0,0,0,0.05)`.
- **Bordas**: 
  - Card externo: `border-radius: 24px`.
  - Botões: Totalmente arredondados `border-radius: 9999px`.
- **Borda Serrilhada do Recibo**: Essencial para o visual. Pode ser feita usando `clip-path: polygon(...)` ou um background SVG repetido no `::before` e `::after` do `.receipt-paper`.

---

## 5. Resumo para o Prompt da outra IA

Se você for pedir para outra IA codar isso, envie este resumo a ela:

> "Crie um componente React usando `framer-motion` que simule a impressão de um recibo.
> O wrapper principal deve usar `<motion.div layout>` com um spring (bounce: 0.2) para acomodar a mudança de tamanho.
> Ao clicar no botão 'Print', oculte o conteúdo inicial usando `<AnimatePresence>`.
> O efeito do recibo saindo deve ser feito com uma `div` com `overflow: hidden` cuja altura anima de 0 para 'auto' (ou o conteúdo interno faz translateY de -100% para 0).
> O papel do recibo deve ter bordas superior e inferior serrilhadas (zig-zag).
> Sincronize um contador de progresso (0/14) com a duração da animação do papel (aprox 2 segundos). Quando terminar, exiba um botão 'Tear off'."
