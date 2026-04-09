/**
 * 流式文本组件 — 模拟 AI 流式输出效果，逐字显示文本
 */
import React, { useState, useEffect, useRef } from 'react'
import { Box, Text } from 'ink'

interface StreamingTextProps {
  text: string
  speed?: number // ms per character
  onComplete?: () => void
  color?: string
}

export function StreamingText({ text, speed = 20, onComplete, color }: StreamingTextProps) {
  const [displayed, setDisplayed] = useState('')
  const indexRef = useRef(0)
  const completedRef = useRef(false)

  useEffect(() => {
    // Reset when text changes
    setDisplayed('')
    indexRef.current = 0
    completedRef.current = false

    if (!text) return

    const timer = setInterval(() => {
      indexRef.current += 1
      if (indexRef.current >= text.length) {
        setDisplayed(text)
        clearInterval(timer)
        if (!completedRef.current) {
          completedRef.current = true
          onComplete?.()
        }
        return
      }
      setDisplayed(text.slice(0, indexRef.current))
    }, speed)

    return () => clearInterval(timer)
  }, [text, speed])

  return (
    <Box>
      <Text color={color}>{displayed}</Text>
      {displayed.length < text.length && <Text color="gray">▌</Text>}
    </Box>
  )
}
