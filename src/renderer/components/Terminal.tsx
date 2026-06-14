import React, { useEffect, useRef, useState } from 'react'
import { Terminal as XTerm } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import CursorOverlay from './CursorOverlay'

const draculaTheme = {
  background: 'transparent',
  foreground: '#F8F8F2',
  cursor: '#00000000',
  cursorAccent: '#00000000',
  selectionBackground: '#44475A',
  black: '#21222C',
  red: '#FF5555',
  green: '#50FA7B',
  yellow: '#F1FA8C',
  blue: '#BD93F9',
  magenta: '#FF79C6',
  cyan: '#8BE9FD',
  white: '#F8F8F2',
  brightBlack: '#6272A4',
  brightRed: '#FF6E6E',
  brightGreen: '#69FF94',
  brightYellow: '#FFFFA5',
  brightBlue: '#D6ACFF',
  brightMagenta: '#FF92DF',
  brightCyan: '#A4FFFF',
  brightWhite: '#FFFFFF'
}

declare global {
  interface Window {
    electronAPI: {
      onData: (callback: (data: string) => void) => void
      sendInput: (data: string) => void
      resize: (cols: number, rows: number) => void
    }
  }
}

const Terminal: React.FC = () => {
  const terminalRef = useRef<HTMLDivElement>(null)
  const xtermRef = useRef<XTerm | null>(null)
  const fitAddonRef = useRef<FitAddon | null>(null)
  
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0, width: 0, height: 0, show: false })

  useEffect(() => {
    if (!terminalRef.current) return

    const term = new XTerm({
      fontFamily: '"JetBrainsMono Nerd Font", "JetBrainsMono NF", "FiraCode Nerd Font", "Symbols Nerd Font", "JetBrains Mono", "Fira Code", monospace',
      fontSize: 14,
      theme: draculaTheme,
      cursorStyle: 'block',
      cursorBlink: false,
      allowProposedApi: true,
      customGlyphs: true,
      allowTransparency: true
    })
    
    const fitAddon = new FitAddon()
    term.loadAddon(fitAddon)
    
    term.open(terminalRef.current)
    fitAddon.fit()

    xtermRef.current = term
    fitAddonRef.current = fitAddon

    // IPC -> Terminal
    let outputBuffer = ''
    let isWriting = false

    const processBuffer = () => {
      if (outputBuffer.length === 0) {
        isWriting = false
        return
      }
      isWriting = true

      // Dynamically calculate chunk size: at least 10 chars, but more if buffer is large
      const chunkSize = Math.max(10, Math.floor(outputBuffer.length / 15))
      
      const chunk = outputBuffer.slice(0, chunkSize)
      outputBuffer = outputBuffer.slice(chunkSize)

      term.write(chunk, () => {
        updateCursor()
        requestAnimationFrame(processBuffer)
      })
    }

    window.electronAPI.onData((data) => {
      outputBuffer += data
      if (!isWriting) {
        processBuffer()
      }
    })

    // Terminal -> IPC
    term.onData((data) => {
      window.electronAPI.sendInput(data)
    })

    // Handle Resize
    const handleResize = () => {
      fitAddon.fit()
      window.electronAPI.resize(term.cols, term.rows)
      updateCursor()
    }
    
    window.addEventListener('resize', handleResize)
    window.electronAPI.resize(term.cols, term.rows)

    const updateCursor = () => {
      const buffer = term.buffer.active
      // Hack to get dimensions from internal render service if needed,
      // but we can also calculate cell size by inspecting the DOM or using dimensions API
      const renderService = (term as any)._core._renderService
      if (!renderService) return
      
      const dimensions = renderService.dimensions
      if (!dimensions || !dimensions.css) return
      
      const cellWidth = dimensions.css.cell.width
      const cellHeight = dimensions.css.cell.height
      
      // Calculate cursor absolute position
      const x = buffer.cursorX * cellWidth
      const y = buffer.cursorY * cellHeight
      
      setCursorPos({
        x,
        y,
        width: cellWidth,
        height: cellHeight,
        show: true
      })
    }

    term.onCursorMove(updateCursor)
    term.onScroll(updateCursor)
    
    // Initial cursor update
    setTimeout(updateCursor, 50)

    return () => {
      window.removeEventListener('resize', handleResize)
      term.dispose()
    }
  }, [])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div ref={terminalRef} style={{ width: '100%', height: '100%' }} />
      {cursorPos.show && (
        <CursorOverlay 
          x={cursorPos.x} 
          y={cursorPos.y} 
          width={cursorPos.width} 
          height={cursorPos.height} 
        />
      )}
    </div>
  )
}

export default Terminal
