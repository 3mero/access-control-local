"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, CheckCircle } from "lucide-react"
import { addVisitor, generatePermitNumber } from "@/lib/storage"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function AddTab() {
  const [formData, setFormData] = useState({
    name: "",
    nationalId: "",
    phone: "",
    company: "",
    visitPurpose: "",
    hostName: "",
    notes: "",
    weekdayMorningFrom: "",
    weekdayMorningTo: "",
    weekdayEveningFrom: "",
    weekdayEveningTo: "",
    weekendMorningFrom: "",
    weekendMorningTo: "",
    weekendEveningFrom: "",
    weekendEveningTo: "",
    expiryDate: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [lastPermitNumber, setLastPermitNumber] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const permitNumber = generatePermitNumber()
    const entryTime = new Date().toISOString()

    addVisitor({
      name: formData.name,
      nationalId: formData.nationalId || undefined,
      phone: formData.phone || undefined,
      company: formData.company || undefined,
      visitPurpose: formData.visitPurpose || undefined,
      hostName: formData.hostName || undefined,
      notes: formData.notes || undefined,
      weekdayMorningFrom: formData.weekdayMorningFrom || undefined,
      weekdayMorningTo: formData.weekdayMorningTo || undefined,
      weekdayEveningFrom: formData.weekdayEveningFrom || undefined,
      weekdayEveningTo: formData.weekdayEveningTo || undefined,
      weekendMorningFrom: formData.weekendMorningFrom || undefined,
      weekendMorningTo: formData.weekendMorningTo || undefined,
      weekendEveningFrom: formData.weekendEveningFrom || undefined,
      weekendEveningTo: formData.weekendEveningTo || undefined,
      expiryDate: formData.expiryDate || undefined,
      permitNumber,
      entryTime,
    })

    setLastPermitNumber(permitNumber)
    setShowSuccess(true)

    // إعادة تعيين النموذج
    setFormData({
      name: "",
      nationalId: "",
      phone: "",
      company: "",
      visitPurpose: "",
      hostName: "",
      notes: "",
      weekdayMorningFrom: "",
      weekdayMorningTo: "",
      weekdayEveningFrom: "",
      weekdayEveningTo: "",
      weekendMorningFrom: "",
      weekendMorningTo: "",
      weekendEveningFrom: "",
      weekendEveningTo: "",
      expiryDate: "",
    })

    setIsSubmitting(false)

    // إخفاء رسالة النجاح بعد 3 ثواني
    setTimeout(() => {
      setShowSuccess(false)
    }, 3000)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleWeekdayPresetChange = (value: string) => {
    if (value === "preset") {
      setFormData({
        ...formData,
        weekdayEveningFrom: "14:50",
        weekdayEveningTo: "20:00",
      })
    }
  }

  const handleWeekendPresetChange = (value: string) => {
    if (value === "morning") {
      setFormData({
        ...formData,
        weekendMorningFrom: "08:00",
        weekendMorningTo: "12:00",
      })
    } else if (value === "evening") {
      setFormData({
        ...formData,
        weekendEveningFrom: "16:00",
        weekendEveningTo: "20:00",
      })
    } else if (value === "both") {
      setFormData({
        ...formData,
        weekendMorningFrom: "08:00",
        weekendMorningTo: "12:00",
        weekendEveningFrom: "16:00",
        weekendEveningTo: "20:00",
      })
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            إضافة زائر جديد
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="name">الاسم الكامل *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="أدخل الاسم الكامل"
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nationalId">رقم الهوية</Label>
                <Input
                  id="nationalId"
                  name="nationalId"
                  value={formData.nationalId}
                  onChange={handleChange}
                  placeholder="أدخل رقم الهوية (اختياري)"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">رقم الهاتف</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="05xxxxxxxx (اختياري)"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">الشركة</Label>
                <Input
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="أدخل اسم الشركة (اختياري)"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hostName">الشخص المضيف</Label>
                <Input
                  id="hostName"
                  name="hostName"
                  value={formData.hostName}
                  onChange={handleChange}
                  placeholder="اسم الموظف المضيف (اختياري)"
                  className="h-11"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="visitPurpose">الغرض من الزيارة</Label>
                <Input
                  id="visitPurpose"
                  name="visitPurpose"
                  value={formData.visitPurpose}
                  onChange={handleChange}
                  placeholder="مثال: اجتماع عمل (اختياري)"
                  className="h-11"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="expiryDate">تاريخ انتهاء التصريح</Label>
                <Input
                  id="expiryDate"
                  name="expiryDate"
                  type="date"
                  value={formData.expiryDate}
                  onChange={handleChange}
                  className="h-11"
                />
              </div>

              <div className="md:col-span-2 space-y-4 pt-2 border-t">
                <h3 className="font-semibold text-sm">ساعات تصريح الدخول (اختياري)</h3>

                <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
                  <h4 className="text-sm font-medium">الأيام الرسمية (الأحد - الخميس)</h4>

                  <div className="space-y-2">
                    <Label>اختيار سريع</Label>
                    <Select onValueChange={handleWeekdayPresetChange}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="اختر وقتًا محددًا أو خصص يدويًا" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="custom">تخصيص يدوي</SelectItem>
                        <SelectItem value="preset">2:50 م - 8:00 م</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">الفترة المسائية</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="weekdayEveningFrom" className="text-xs">
                          من
                        </Label>
                        <Input
                          id="weekdayEveningFrom"
                          name="weekdayEveningFrom"
                          type="time"
                          value={formData.weekdayEveningFrom}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="weekdayEveningTo" className="text-xs">
                          إلى
                        </Label>
                        <Input
                          id="weekdayEveningTo"
                          name="weekdayEveningTo"
                          type="time"
                          value={formData.weekdayEveningTo}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
                  <h4 className="text-sm font-medium">الجمعة والسبت</h4>

                  <div className="space-y-2">
                    <Label>اختيار سريع</Label>
                    <Select onValueChange={handleWeekendPresetChange}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="اختر وقتًا محددًا أو خصص يدويًا" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="custom">تخصيص يدوي</SelectItem>
                        <SelectItem value="morning">صباحًا: 8:00 ص - 12:00 م</SelectItem>
                        <SelectItem value="evening">مساءً: 4:00 م - 8:00 م</SelectItem>
                        <SelectItem value="both">صباحًا ومساءً</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">الفترة الصباحية</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="weekendMorningFrom" className="text-xs">
                          من
                        </Label>
                        <Input
                          id="weekendMorningFrom"
                          name="weekendMorningFrom"
                          type="time"
                          value={formData.weekendMorningFrom}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="weekendMorningTo" className="text-xs">
                          إلى
                        </Label>
                        <Input
                          id="weekendMorningTo"
                          name="weekendMorningTo"
                          type="time"
                          value={formData.weekendMorningTo}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">الفترة المسائية</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="weekendEveningFrom" className="text-xs">
                          من
                        </Label>
                        <Input
                          id="weekendEveningFrom"
                          name="weekendEveningFrom"
                          type="time"
                          value={formData.weekendEveningFrom}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="weekendEveningTo" className="text-xs">
                          إلى
                        </Label>
                        <Input
                          id="weekendEveningTo"
                          name="weekendEveningTo"
                          type="time"
                          value={formData.weekendEveningTo}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes">ملاحظات</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="أي ملاحظات إضافية (اختياري)..."
                  rows={3}
                  className="resize-none"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-base" disabled={isSubmitting}>
              {isSubmitting ? "جاري الإضافة..." : "إضافة زائر"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Success Message */}
      {showSuccess && (
        <Card className="border-accent bg-accent/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-accent shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium">تمت الإضافة بنجاح!</p>
                <p className="text-sm text-muted-foreground">
                  رقم التصريح: <span className="font-mono font-semibold">{lastPermitNumber}</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
