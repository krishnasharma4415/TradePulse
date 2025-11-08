import { clientCache } from '@/lib/cache'

describe('ClientCache', () => {
  beforeEach(() => {
    clientCache.clear()
  })

  it('stores and retrieves data', () => {
    clientCache.set('test-key', { value: 'test' }, 1000)
    const result = clientCache.get('test-key')
    expect(result).toEqual({ value: 'test' })
  })

  it('returns null for non-existent keys', () => {
    const result = clientCache.get('non-existent')
    expect(result).toBeNull()
  })

  it('expires data after TTL', async () => {
    clientCache.set('test-key', { value: 'test' }, 100)
    
    await new Promise(resolve => setTimeout(resolve, 150))
    
    const result = clientCache.get('test-key')
    expect(result).toBeNull()
  })

  it('deletes data', () => {
    clientCache.set('test-key', { value: 'test' }, 1000)
    clientCache.delete('test-key')
    const result = clientCache.get('test-key')
    expect(result).toBeNull()
  })

  it('checks if key exists', () => {
    clientCache.set('test-key', { value: 'test' }, 1000)
    expect(clientCache.has('test-key')).toBe(true)
    expect(clientCache.has('non-existent')).toBe(false)
  })
})