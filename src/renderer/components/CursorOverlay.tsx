import React from 'react'
import { motion } from 'motion/react'

interface CursorOverlayProps {
  x: number
  y: number
  width: number
  height: number
}

const CursorOverlay: React.FC<CursorOverlayProps> = ({ x, y, width, height }) => {
  return (
    <motion.div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        backgroundColor: '#BD93F9',
        boxShadow: '0 0 8px 0px rgba(189, 147, 249, 0.6)',
        opacity: 0.8,
        pointerEvents: 'none',
        zIndex: 10,
        mixBlendMode: 'difference'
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
    />
  )
}

export default CursorOverlay
