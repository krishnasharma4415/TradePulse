"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Portfolio } from '../../../../shared/types'
import { Pencil, Trash2 } from 'lucide-react'

interface HoldingsListProps {
  holdings: Portfolio[]
  onEdit: (holding: Portfolio) => void
  onDelete: (id: string) => void
}

export function HoldingsList({ holdings, onEdit, onDelete }: HoldingsListProps) {
  if (holdings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">No holdings found. Add your first investment to get started.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Holdings</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead className="text-right">Quantity</TableHead>
              <TableHead className="text-right">Buy Price</TableHead>
              <TableHead className="text-right">Current Price</TableHead>
              <TableHead className="text-right">Market Value</TableHead>
              <TableHead className="text-right">Gain/Loss</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {holdings.map((holding) => {
              const currentPrice = holding.currentPrice || holding.buyPrice
              const marketValue = currentPrice * holding.quantity
              const costBasis = holding.buyPrice * holding.quantity
              const gainLoss = marketValue - costBasis
              const gainLossPercent = (gainLoss / costBasis) * 100
              const isPositive = gainLoss >= 0

              return (
                <TableRow key={holding.id}>
                  <TableCell className="font-medium">{holding.symbol}</TableCell>
                  <TableCell className="text-right">{holding.quantity}</TableCell>
                  <TableCell className="text-right font-mono">
                    ${holding.buyPrice.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    ${currentPrice.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    ${marketValue.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="space-y-1">
                      <div className={`font-mono ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {isPositive ? '+' : ''}${gainLoss.toFixed(2)}
                      </div>
                      <Badge variant={isPositive ? 'success' : 'destructive'} className="text-xs">
                        {isPositive ? '+' : ''}{gainLossPercent.toFixed(2)}%
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(holding)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(holding.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}