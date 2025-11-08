"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { Portfolio } from '../../../../shared/types'

interface AddHoldingProps {
  onAdd: (symbol: string, quantity: number, buyPrice: number) => Promise<void>
  onUpdate?: (id: string, quantity: number, buyPrice: number) => Promise<void>
  editingHolding?: Portfolio | null
  onCancelEdit?: () => void
}

export function AddHolding({ onAdd, onUpdate, editingHolding, onCancelEdit }: AddHoldingProps) {
  const [symbol, setSymbol] = useState(editingHolding?.symbol || '')
  const [quantity, setQuantity] = useState(editingHolding?.quantity?.toString() || '')
  const [buyPrice, setBuyPrice] = useState(editingHolding?.buyPrice?.toString() || '')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!symbol || !quantity || !buyPrice) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      })
      return
    }

    const quantityNum = parseFloat(quantity)
    const buyPriceNum = parseFloat(buyPrice)

    if (quantityNum <= 0 || buyPriceNum <= 0) {
      toast({
        title: "Error",
        description: "Quantity and price must be positive numbers",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      if (editingHolding && onUpdate) {
        await onUpdate(editingHolding.id, quantityNum, buyPriceNum)
        toast({
          title: "Success",
          description: "Holding updated successfully",
        })
        onCancelEdit?.()
      } else {
        await onAdd(symbol.toUpperCase(), quantityNum, buyPriceNum)
        toast({
          title: "Success",
          description: "Holding added successfully",
        })
      }
      
      setSymbol('')
      setQuantity('')
      setBuyPrice('')
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save holding",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setSymbol('')
    setQuantity('')
    setBuyPrice('')
    onCancelEdit?.()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{editingHolding ? 'Edit Holding' : 'Add New Holding'}</CardTitle>
        <CardDescription>
          {editingHolding ? 'Update your existing position' : 'Add a new stock or crypto to your portfolio'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="symbol">Symbol</Label>
              <Input
                id="symbol"
                type="text"
                placeholder="AAPL"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                disabled={!!editingHolding}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                min="0"
                placeholder="10"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buyPrice">Buy Price ($)</Label>
              <Input
                id="buyPrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="150.00"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="flex space-x-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (editingHolding ? 'Update Holding' : 'Add Holding')}
            </Button>
            {editingHolding && (
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}