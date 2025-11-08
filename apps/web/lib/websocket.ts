"use client"

import { io, Socket } from 'socket.io-client'
import { WebSocketMessage } from '../../../shared/types'

class WebSocketClient {
  private socket: Socket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000

  connect() {
    if (this.socket?.connected) return this.socket

    this.socket = io(process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001', {
      transports: ['websocket'],
      autoConnect: true,
    })

    this.socket.on('connect', () => {
      console.log('WebSocket connected')
      this.reconnectAttempts = 0
    })

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected')
      this.handleReconnect()
    })

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error)
      this.handleReconnect()
    })

    return this.socket
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      setTimeout(() => {
        this.connect()
      }, this.reconnectDelay * this.reconnectAttempts)
    }
  }

  subscribe(symbols: string[]) {
    if (this.socket?.connected) {
      this.socket.emit('subscribe', symbols)
    }
  }

  unsubscribe(symbols: string[]) {
    if (this.socket?.connected) {
      this.socket.emit('unsubscribe', symbols)
    }
  }

  onPriceUpdate(callback: (message: WebSocketMessage) => void) {
    if (this.socket) {
      this.socket.on('priceUpdate', callback)
    }
  }

  offPriceUpdate(callback: (message: WebSocketMessage) => void) {
    if (this.socket) {
      this.socket.off('priceUpdate', callback)
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
  }
}

export const wsClient = new WebSocketClient()