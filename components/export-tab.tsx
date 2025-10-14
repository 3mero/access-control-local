"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Download, Upload, CheckCircle, AlertCircle } from "lucide-react"
import { exportData, getVisitors, saveVisitors, type Visitor } from "@/lib/storage"

export function ExportTab() {
  const [importText, setImportText] = useState("")
  const [showSuccess, setShowSuccess] = useState(false)
  const [showError, setShowError] = useState(false)
  const [message, setMessage] = useState("")

  const handleExport = () => {
    const data = exportData()
    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `access-control-backup-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setMessage("تم تصدير البيانات بنجاح!")
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  const handleImport = () => {
    if (!importText.trim()) {
      setMessage("الرجاء إدخال البيانات للاستيراد")
      setShowError(true)
      setTimeout(() => setShowError(false), 3000)
      return
    }

    try {
      const data = JSON.parse(importText)
      if (!data.visitors || !Array.isArray(data.visitors)) {
        throw new Error("البيانات غير صحيحة")
      }

      const existingVisitors = getVisitors()
      const existingIds = new Set(existingVisitors.map((v) => v.id))
      const existingPermits = new Set(existingVisitors.map((v) => v.permitNumber))

      // تصفية الزوار الجدد فقط
      const newVisitors = data.visitors.filter(
        (v: Visitor) => !existingIds.has(v.id) && !existingPermits.has(v.permitNumber),
      )

      if (newVisitors.length === 0) {
        setMessage("لا توجد أسماء جديدة للإضافة. جميع الأسماء موجودة مسبقاً.")
        setShowError(true)
        setTimeout(() => setShowError(false), 5000)
        return
      }

      // دمج الزوار الجدد مع القدامى
      const mergedVisitors = [...existingVisitors, ...newVisitors]
      saveVisitors(mergedVisitors)

      setMessage(`تم إضافة ${newVisitors.length} اسم جديد بنجاح! الأسماء القديمة تم الاحتفاظ بها.`)
      setShowSuccess(true)
      setImportText("")
      setTimeout(() => setShowSuccess(false), 5000)
    } catch (error) {
      setMessage("خطأ في استيراد البيانات. تأكد من صحة البيانات.")
      setShowError(true)
      setTimeout(() => setShowError(false), 3000)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setImportText(text)
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            تصدير البيانات
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            قم بتصدير جميع البيانات (السجلات والإعدادات) إلى ملف JSON للنسخ الاحتياطي
          </p>
          <Button onClick={handleExport} className="w-full h-11">
            <Download className="w-4 h-4 ml-2" />
            تصدير البيانات
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            استيراد البيانات
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            قم باستيراد البيانات من ملف نسخة احتياطية. سيتم دمج الأسماء الجديدة فقط والاحتفاظ بالأسماء القديمة.
          </p>

          <div className="space-y-2">
            <Label htmlFor="file-upload">اختر ملف JSON</Label>
            <Input
              id="file-upload"
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="h-11 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="import-text">أو الصق البيانات هنا</Label>
            <Textarea
              id="import-text"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"visitors": [...], "settings": {...}}'
              rows={8}
              className="font-mono text-sm"
            />
          </div>

          <Button onClick={handleImport} className="w-full h-11" disabled={!importText.trim()}>
            <Upload className="w-4 h-4 ml-2" />
            استيراد البيانات
          </Button>

          <div className="p-3 bg-muted rounded-lg">
            <p className="text-xs text-muted-foreground">
              <strong>ملاحظة:</strong> سيتم إضافة الأسماء الجديدة فقط. الأسماء الموجودة مسبقاً لن تتأثر.
            </p>
          </div>
        </CardContent>
      </Card>

      {showSuccess && (
        <Card className="border-accent bg-accent/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-accent" />
              <p className="font-medium">{message}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {showError && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-destructive" />
              <p className="font-medium">{message}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm ${props.className || ""}`}
    />
  )
}
