import React from 'react'
import { motion } from 'motion/react'

interface CursorOverlayProps {
  x: number
  y: number
  width: number
  height: number
  char?: string
}

const CursorOverlay: React.FC<CursorOverlayProps> = ({ x, y, width, height, char }) => {
  return (
    <motion.div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        backgroundColor: '#BD93F9',
        boxShadow: '0 0 8px 0px rgba(189, 147, 249, 0.6)',
        opacity: 0.9,
        pointerEvents: 'none',
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#282A36', // dark background color of terminal, for high contrast
        fontFamily: '"Comic Mono", monospace',
        fontSize: '14px',
        lineHeight: 1,
        whiteSpace: 'pre'
      }}
      animate={{
        x,
        y,
        width,
        height
      }}
      transition={{
        duration: 0.1,
        ease: 'easeInOut'
      }}
    >
      {char}
    </motion.div>
  )
}

export default CursorOverlay
