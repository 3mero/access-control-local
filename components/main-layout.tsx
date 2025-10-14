"use client"

import { type ReactNode, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Home, Plus, Download, Settings, LogOut, Menu, X, Calendar, Info, Archive, Phone } from "lucide-react"
import { clearAuthSession } from "@/lib/storage"
import { ThemeToggle } from "@/components/theme-toggle"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface MainLayoutProps {
  children: ReactNode
  activeTab: string
  onTabChange: (tab: string) => void
  onLogout: () => void
}

export function MainLayout({ children, activeTab, onTabChange, onLogout }: MainLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [currentDate, setCurrentDate] = useState("")
  const [currentDay, setCurrentDay] = useState("")

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date()
      const dayName = now.toLocaleDateString("ar-LY", { weekday: "long" })
      const dateStr = now.toLocaleDateString("ar-LY", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      setCurrentDay(dayName)
      setCurrentDate(dateStr)
    }

    updateDateTime()
    const interval = setInterval(updateDateTime, 60000)

    return () => clearInterval(interval)
  }, [])

  const tabs = [
    { id: "home", label: "الرئيسية", icon: Home },
    { id: "add", label: "إضافة", icon: Plus },
    { id: "export", label: "تصدير/استيراد", icon: Download },
    { id: "contacts", label: "قائمة التواصل", icon: Phone },
    { id: "archive", label: "سجلات قديمة", icon: Archive },
    { id: "settings", label: "الإعدادات", icon: Settings },
  ]

  const handleLogout = () => {
    clearAuthSession()
    onLogout()
  }

  const handleTabClick = (tabId: string) => {
    onTabChange(tabId)
    setIsMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl md:text-2xl font-bold text-primary">نظام إدارة التصاريح</h1>

            <div className="flex items-center gap-2">
              <ThemeToggle />

              {/* About Dialog */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Info className="w-4 h-4" />
                    <span className="hidden sm:inline">حول</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-center">حول النظام</DialogTitle>
                  </DialogHeader>
                  <div className="text-muted-foreground text-sm text-center space-y-4 py-4">
                    <p className="text-base leading-relaxed">
                      تم بفضل الله وتوفيقه بناء الموقع بالذكاء الاصطناعي ويعتبر عمل تجريبي
                    </p>
                    <div className="pt-4 border-t">
                      <p className="font-semibold mb-2">للمراجعة والتواصل:</p>
                      <p className="font-medium">عمر الوهيبي</p>
                      <a
                        href="https://wa.me/96892670679"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 text-primary hover:underline font-medium text-lg"
                      >
                        +96892670679
                      </a>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>

              {/* Desktop Logout */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="hidden md:flex gap-2 bg-transparent"
              >
                <LogOut className="w-4 h-4" />
                تسجيل خروج
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2 pb-3 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span className="font-medium">{currentDay}</span>
            <span>•</span>
            <span>{currentDate}</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-4 md:py-6">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden md:block w-64 shrink-0">
            <nav className="sticky top-24 space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    className="w-full justify-start gap-3 h-12"
                    onClick={() => onTabChange(tab.id)}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-base">{tab.label}</span>
                  </Button>
                )
              })}
            </nav>
          </aside>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden fixed inset-0 top-16 bg-background/95 backdrop-blur-sm z-40">
              <nav className="container mx-auto px-4 py-4 space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <Button
                      key={tab.id}
                      variant={activeTab === tab.id ? "default" : "ghost"}
                      className="w-full justify-start gap-3 h-12"
                      onClick={() => handleTabClick(tab.id)}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-base">{tab.label}</span>
                    </Button>
                  )
                })}
              </nav>
            </div>
          )}

          {/* Main Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  )
}
