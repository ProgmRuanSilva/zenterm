import React, { useEffect, useRef, useState } from "react";
import { init, Terminal as GhosttyTerminal, FitAddon } from "ghostty-web";
import CursorOverlay from "./CursorOverlay";

const draculaTheme = {
  background: "#282A36",
  foreground: "#F8F8F2",
  cursor: "#00000000",
  cursorAccent: "#00000000",
  selectionBackground: "#44475A",
  black: "#21222C",
  red: "#FF5555",
  green: "#50FA7B",
  yellow: "#F1FA8C",
  blue: "#BD93F9",
  magenta: "#FF79C6",
  cyan: "#8BE9FD",
  white: "#F8F8F2",
  brightBlack: "#6272A4",
  brightRed: "#FF6E6E",
  brightGreen: "#69FF94",
  brightYellow: "#FFFFA5",
  brightBlue: "#D6ACFF",
  brightMagenta: "#FF92DF",
  brightCyan: "#A4FFFF",
  brightWhite: "#FFFFFF",
};

declare global {
  interface Window {
    electronAPI: {
      onData: (callback: (data: string) => void) => () => void;
      sendInput: (data: string) => void;
      resize: (cols: number, rows: number) => void;
    };
  }
}

const Terminal: React.FC = () => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<GhosttyTerminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);

  const [cursorPos, setCursorPos] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    show: false,
  });

  useEffect(() => {
    if (!terminalRef.current) return;

    let isMounted = true;
    let term: GhosttyTerminal;
    let fitAddon: FitAddon;
    let unsubscribe: (() => void) | undefined;

    const handleResize = () => {
      if (fitAddon) {
        fitAddon.fit();
      }
      if (term && term.cols && term.rows) {
        window.electronAPI.resize(term.cols, term.rows);
      }
      updateCursor();
    };

    const updateCursor = () => {
      if (!term || !term.buffer || !term.buffer.active) return;

      const buffer = term.buffer.active;
      const renderer = (term as any).renderer;

      if (!renderer || typeof renderer.charWidth !== "number") return;

      const cellWidth = renderer.charWidth;
      const cellHeight = renderer.charHeight;

      // Calculate cursor absolute position
      const x = buffer.cursorX * cellWidth;
      const y = buffer.cursorY * cellHeight;

      setCursorPos({
        x,
        y,
        width: cellWidth,
        height: cellHeight,
        show: true,
      });
    };

    const initTerminal = async () => {
      await init();

      if (!isMounted || !terminalRef.current) return;

      term = new GhosttyTerminal({
        fontFamily:
          '"Comic Mono", "Symbols Nerd Font", "FiraCode Nerd Font", "MesloLGS NF", monospace',
        fontSize: 14,
        theme: draculaTheme,
        cursorStyle: "block",
        cursorBlink: false,
      });

      fitAddon = new FitAddon();
      term.loadAddon(fitAddon);

      term.open(terminalRef.current);
      fitAddon.fit();

      termRef.current = term;
      fitAddonRef.current = fitAddon;

      // Monkey-patch renderer to hide the native cursor so the animated overlay is the only one visible
      const renderer = (term as any).renderer;
      if (renderer) {
        renderer.renderCursor = () => {};
      }

      // IPC -> Terminal
      unsubscribe = window.electronAPI.onData((data) => {
        term.write(data, () => {
          updateCursor();
        });
      });

      // Terminal -> IPC
      term.onData((data) => {
        window.electronAPI.sendInput(data);
      });

      term.attachCustomKeyEventHandler((event: KeyboardEvent) => {
        if (
          event.ctrlKey &&
          event.key === "Backspace" &&
          event.type === "keydown"
        ) {
          window.electronAPI.sendInput("\x17");
          return true; // Prevent default ghostty-web handling
        }
        return false; // Allow ghostty-web to handle the key
      });

      window.addEventListener("resize", handleResize);
      if (term.cols && term.rows) {
        window.electronAPI.resize(term.cols, term.rows);
      }

      term.onCursorMove(updateCursor);
      term.onScroll(updateCursor);
      term.onRender(updateCursor);

      // Initial cursor update
      setTimeout(updateCursor, 50);
    };

    initTerminal();

    return () => {
      isMounted = false;
      window.removeEventListener("resize", handleResize);
      if (unsubscribe) {
        unsubscribe();
      }
      if (term) {
        term.dispose();
      }
    };
  }, []);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <div ref={terminalRef} style={{ width: "100%", height: "100%" }} />
      {cursorPos.show && (
        <CursorOverlay
          x={cursorPos.x}
          y={cursorPos.y}
          width={cursorPos.width}
          height={cursorPos.height}
        />
      )}
    </div>
  );
};

export default Terminal;
