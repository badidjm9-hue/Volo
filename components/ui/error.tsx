'use client'

import { Button } from '@/components/ui/button'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorPageProps {
  title?: string
  message?: string
  showHomeButton?: boolean
}

export function ErrorPage({ 
  title = 'حدث خطأ', 
  message = 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
  showHomeButton = true 
}: ErrorPageProps) {
  const handleReload = () => {
    window.location.reload()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md mx-auto px-4">
        <div className="mb-6">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>
          <p className="text-gray-600">{message}</p>
        </div>
        
        <div className="space-x-4">
          <Button onClick={handleReload} className="inline-flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            إعادة المحاولة
          </Button>
          
          {showHomeButton && (
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/'}
            >
              العودة للرئيسية
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<ErrorPageProps>
}

export function ErrorBoundary({ children, fallback: Fallback }: ErrorBoundaryProps) {
  return (
    <div>
      {children}
      {/* This would be implemented with React Error Boundary */}
    </div>
  )
}

interface NotFoundPageProps {
  title?: string
  message?: string
}

export function NotFoundPage({ 
  title = 'الصفحة غير موجودة', 
  message = 'عذراً، الصفحة التي تبحث عنها غير موجودة.' 
}: NotFoundPageProps) {
  return (
    <ErrorPage 
      title={title}
      message={message}
      showHomeButton={true}
    />
  )
}