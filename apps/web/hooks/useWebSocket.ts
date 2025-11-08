"use client"

import { useState, useEffect, useCallback } from 'react'
import { WebSocketMessage } from '../../../shared/types'
import { wsClient } from '@/lib/websocket'

interface UseWebSocketOptions {
  symbols: string[]
  onPriceUpdate?: (message: WebSocketMessage) => void
}

interface UseWebSocketReturn {
  connected: boolean
  subscribe: (symbols: string[]) => void
  unsubscribe: (symbols: string[]) => void
}

export function useWebSocket({ symbols, onPriceUpdate }: UseWebSocketOptions): UseWebSocketReturn {
  const [connected, setConnected] = useState(false)

  const handlePriceUpdate = useCallback((message: WebSocketMessage) => {
    onPriceUpdate?.(message)
  }, [onPriceUpdate])

  useEffect(() => {
    const socket = wsClient.connect()
    
    const handleConnect = () => setConnected(true)
    const handleDisconnect = () => setConnected(false)

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)

    if (symbols.length > 0) {
      wsClient.subscribe(symbols)
    }

    if (onPriceUpdate) {
      wsClient.onPriceUpdate(handlePriceUpdate)
    }

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      
      if (onPriceUpdate) {
        wsClient.offPriceUpdate(handlePriceUpdate)
      }
      
      if (symbols.length > 0) {
        wsClient.unsubscribe(symbols)
      }
    }
  }, [symbols.join(','), handlePriceUpdate])

  const subscribe = useCallback((newSymbols: string[]) => {
    wsClient.subscribe(newSymbols)
  }, [])

  const unsubscribe = useCallback((symbolsToRemove: string[]) => {
    wsClient.unsubscribe(symbolsToRemove)
  }, [])

  return {
    connected,
    subscribe,
    unsubscribe
  }
}