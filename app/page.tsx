"use client"

import { useState, useEffect } from "react"
import { LoginForm } from "@/components/login-form"
import { MainLayout } from "@/components/main-layout"
import { HomeTab } from "@/components/home-tab"
import { AddTab } from "@/components/add-tab"
import { ExportTab } from "@/components/export-tab"
import { SettingsTab } from "@/components/settings-tab"
import { ArchiveTab } from "@/components/archive-tab"
import { checkAuthSession } from "@/lib/storage"
import { ContactsTab } from "@/components/contacts-tab"

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState("home")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const hasValidSession = checkAuthSession()
    setIsAuthenticated(hasValidSession)
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginForm onSuccess={() => setIsAuthenticated(true)} />
  }

  return (
    <MainLayout activeTab={activeTab} onTabChange={setActiveTab} onLogout={() => setIsAuthenticated(false)}>
      {activeTab === "home" && <HomeTab />}
      {activeTab === "add" && <AddTab />}
      {activeTab === "export" && <ExportTab />}
      {activeTab === "contacts" && <ContactsTab />}
      {activeTab === "archive" && <ArchiveTab />}
      {activeTab === "settings" && <SettingsTab />}
    </MainLayout>
  )
}
