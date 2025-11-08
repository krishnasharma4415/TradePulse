import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Header } from "@/components/layout/Header"
import { TrendingUp, BarChart3, Newspaper, Shield } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-16">
        <div className="text-center space-y-6 mb-16">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
            Real-time Trading Analytics
          </h1>
          <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl dark:text-gray-400">
            Professional-grade trading dashboard with live market data, portfolio management, 
            and AI-powered sentiment analysis.
          </p>
          <div className="space-x-4">
            <Button asChild size="lg">
              <Link href="/dashboard">Get Started</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-primary" />
              <CardTitle>Real-time Data</CardTitle>
              <CardDescription>
                Live market prices with sub-100ms latency
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <BarChart3 className="h-8 w-8 text-primary" />
              <CardTitle>Portfolio Management</CardTitle>
              <CardDescription>
                Track your investments and analyze performance
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <Newspaper className="h-8 w-8 text-primary" />
              <CardTitle>News & Sentiment</CardTitle>
              <CardDescription>
                AI-powered sentiment analysis of financial news
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <Shield className="h-8 w-8 text-primary" />
              <CardTitle>Secure & Fast</CardTitle>
              <CardDescription>
                Enterprise-grade security with optimal performance
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>
    </div>
  )
}