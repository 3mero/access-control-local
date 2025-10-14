"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Settings, CheckCircle } from "lucide-react"
import { getSettings, saveSettings, type Settings as SettingsType } from "@/lib/storage"

export function SettingsTab() {
  const [settings, setSettings] = useState<SettingsType>({
    autoBackup: false,
    backupInterval: 60,
    showNotifications: true,
    permitPrefix: "P",
    permitStartNumber: 1,
  })
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    const currentSettings = getSettings()
    setSettings(currentSettings)
  }, [])

  const handleSave = () => {
    saveSettings(settings)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            إعدادات النظام
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="space-y-1 flex-1">
                <Label htmlFor="auto-backup" className="text-base font-medium">
                  النسخ الاحتياطي التلقائي
                </Label>
                <p className="text-sm text-muted-foreground">تفعيل النسخ الاحتياطي التلقائي للبيانات</p>
              </div>
              <Switch
                id="auto-backup"
                checked={settings.autoBackup}
                onCheckedChange={(checked) => setSettings({ ...settings, autoBackup: checked })}
              />
            </div>

            <div className="flex items-center justify-between gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="space-y-1 flex-1">
                <Label htmlFor="notifications" className="text-base font-medium">
                  الإشعارات
                </Label>
                <p className="text-sm text-muted-foreground">إظهار الإشعارات عند إضافة أو تعديل السجلات</p>
              </div>
              <Switch
                id="notifications"
                checked={settings.showNotifications}
                onCheckedChange={(checked) => setSettings({ ...settings, showNotifications: checked })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="backup-interval">فترة النسخ الاحتياطي (بالدقائق)</Label>
              <Input
                id="backup-interval"
                type="number"
                min="1"
                value={settings.backupInterval}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    backupInterval: Number.parseInt(e.target.value) || 60,
                  })
                }
                className="h-11"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="permit-prefix">بادئة رقم التصريح</Label>
                <Input
                  id="permit-prefix"
                  value={settings.permitPrefix}
                  onChange={(e) => setSettings({ ...settings, permitPrefix: e.target.value })}
                  placeholder="P"
                  maxLength={3}
                  className="h-11"
                />
                <p className="text-xs text-muted-foreground">مثال: P000001</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="permit-start">رقم البداية للتصاريح</Label>
                <Input
                  id="permit-start"
                  type="number"
                  min="1"
                  value={settings.permitStartNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      permitStartNumber: Number.parseInt(e.target.value) || 1,
                    })
                  }
                  className="h-11"
                />
              </div>
            </div>
          </div>

          <Button onClick={handleSave} className="w-full h-11">
            حفظ الإعدادات
          </Button>
        </CardContent>
      </Card>

      {showSuccess && (
        <Card className="border-accent bg-accent/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-accent" />
              <p className="font-medium">تم حفظ الإعدادات بنجاح!</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base">معلومات النظام</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">الإصدار:</span>
            <span className="font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">نوع التخزين:</span>
            <span className="font-medium">محلي (localStorage)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">مدة الجلسة:</span>
            <span className="font-medium">24 ساعة</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
