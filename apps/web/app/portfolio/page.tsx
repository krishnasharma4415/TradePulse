"use client"

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Header } from '@/components/layout/Header'
import { PortfolioSummary } from '@/components/portfolio/PortfolioSummary'
import { HoldingsList } from '@/components/portfolio/HoldingsList'
import { AddHolding } from '@/components/portfolio/AddHolding'
import { PerformanceChart } from '@/components/portfolio/PerformanceChart'
import { AllocationChart } from '@/components/portfolio/AllocationChart'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { ErrorState } from '@/components/shared/ErrorState'
import { Portfolio } from '../../../../shared/types'
import { usePortfolio } from '@/hooks/usePortfolio'
import { useToast } from '@/hooks/use-toast'

export default function PortfolioPage() {
  const { data: session } = useSession()
  const [editingHolding, setEditingHolding] = useState<Portfolio | null>(null)
  const { toast } = useToast()
  
  const {
    portfolio,
    loading,
    error,
    refetch,
    addHolding,
    updateHolding,
    deleteHolding
  } = usePortfolio()

  const handleAddHolding = async (symbol: string, quantity: number, buyPrice: number) => {
    try {
      await addHolding(symbol, quantity, buyPrice)
    } catch (error) {
      throw error
    }
  }

  const handleUpdateHolding = async (id: string, quantity: number, buyPrice: number) => {
    try {
      await updateHolding(id, quantity, buyPrice)
      setEditingHolding(null)
    } catch (error) {
      throw error
    }
  }

  const handleDeleteHolding = async (id: string) => {
    try {
      await deleteHolding(id)
      toast({
        title: "Success",
        description: "Holding deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete holding",
        variant: "destructive",
      })
    }
  }

  const handleEditHolding = (holding: Portfolio) => {
    setEditingHolding(holding)
  }

  const handleCancelEdit = () => {
    setEditingHolding(null)
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-muted-foreground">Please sign in to view your portfolio.</p>
          </div>
        </main>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <ErrorState
            title="Failed to load portfolio"
            description={error}
            onRetry={refetch}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Portfolio</h1>
            <p className="text-muted-foreground">
              Manage your investments and track performance
            </p>
          </div>

          {portfolio && (
            <>
              <PortfolioSummary summary={portfolio} />
              
              <div className="grid gap-6 md:grid-cols-2">
                <PerformanceChart holdings={portfolio.holdings} />
                <AllocationChart holdings={portfolio.holdings} />
              </div>
              
              <AddHolding
                onAdd={handleAddHolding}
                onUpdate={handleUpdateHolding}
                editingHolding={editingHolding}
                onCancelEdit={handleCancelEdit}
              />

              <HoldingsList
                holdings={portfolio.holdings}
                onEdit={handleEditHolding}
                onDelete={handleDeleteHolding}
              />
            </>
          )}
        </div>
      </main>
    </div>
  )
}