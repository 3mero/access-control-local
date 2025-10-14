"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Edit, Search, Save, Trash2, CheckCircle } from "lucide-react"
import { getVisitors, updateVisitor, deleteVisitor, type Visitor } from "@/lib/storage"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function EditTab() {
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null)
  const [editData, setEditData] = useState<Partial<Visitor>>({})
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    loadVisitors()
  }, [])

  const loadVisitors = () => {
    const data = getVisitors()
    setVisitors(data)
  }

  const filteredVisitors = visitors.filter(
    (v) =>
      v.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.nationalId?.includes(searchQuery) ||
      v.permitNumber?.includes(searchQuery),
  )

  const handleSelectVisitor = (visitor: Visitor) => {
    setSelectedVisitor(visitor)
    setEditData({
      ...visitor,
      expiryDate: visitor.expiryDate ? visitor.expiryDate.split("T")[0] : "",
    })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value,
    })
  }

  const handleTimePresetChange = (value: string) => {
    let newTimes = {}
    switch (value) {
      case "weekday":
        newTimes = {
          weekdayMorningFrom: "",
          weekdayMorningTo: "",
          weekdayEveningFrom: "14:50",
          weekdayEveningTo: "20:00",
          weekendMorningFrom: "",
          weekendMorningTo: "",
          weekendEveningFrom: "",
          weekendEveningTo: "",
        }
        break
      case "weekend-morning":
        newTimes = {
          weekdayMorningFrom: "",
          weekdayMorningTo: "",
          weekdayEveningFrom: "",
          weekdayEveningTo: "",
          weekendMorningFrom: "08:00",
          weekendMorningTo: "12:00",
          weekendEveningFrom: "",
          weekendEveningTo: "",
        }
        break
      case "weekend-evening":
        newTimes = {
          weekdayMorningFrom: "",
          weekdayMorningTo: "",
          weekdayEveningFrom: "",
          weekdayEveningTo: "",
          weekendMorningFrom: "",
          weekendMorningTo: "",
          weekendEveningFrom: "16:00",
          weekendEveningTo: "20:00",
        }
        break
      case "custom":
      default:
        newTimes = {
          weekdayMorningFrom: editData.weekdayMorningFrom || "",
          weekdayMorningTo: editData.weekdayMorningTo || "",
          weekdayEveningFrom: editData.weekdayEveningFrom || "",
          weekdayEveningTo: editData.weekdayEveningTo || "",
          weekendMorningFrom: editData.weekendMorningFrom || "",
          weekendMorningTo: editData.weekendMorningTo || "",
          weekendEveningFrom: editData.weekendEveningFrom || "",
          weekendEveningTo: editData.weekendEveningTo || "",
        }
        break
    }
    setEditData({ ...editData, ...newTimes })
  }

  const handleSave = () => {
    if (!selectedVisitor) return

    updateVisitor(selectedVisitor.id, editData)
    setShowSuccess(true)
    loadVisitors()
    setSelectedVisitor(null)
    setEditData({})

    setTimeout(() => {
      setShowSuccess(false)
    }, 3000)
  }

  const handleDelete = () => {
    if (!selectedVisitor) return

    if (confirm("هل أنت متأكد من حذف هذا السجل؟")) {
      deleteVisitor(selectedVisitor.id)
      loadVisitors()
      setSelectedVisitor(null)
      setEditData({})
    }
  }

  const handleAddExitTime = () => {
    setEditData({
      ...editData,
      exitTime: new Date().toISOString(),
    })
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5" />
            تعديل أو حذف سجل
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="ابحث عن زائر للتعديل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 h-11"
            />
          </div>

          {searchQuery && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {filteredVisitors.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">لا توجد نتائج</p>
              ) : (
                filteredVisitors.map((visitor) => (
                  <Card
                    key={visitor.id}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => handleSelectVisitor(visitor)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{visitor.name}</p>
                          <p className="text-sm text-muted-foreground truncate">{visitor.company}</p>
                        </div>
                        <Badge variant="outline">{visitor.permitNumber}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedVisitor && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">تعديل بيانات الزائر</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* --- Basic Info --- */}
                <div className="space-y-2">
                  <Label htmlFor="edit-name">الاسم الكامل</Label>
                  <Input id="edit-name" name="name" value={editData.name || ""} onChange={handleChange} className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-nationalId">رقم الهوية</Label>
                  <Input id="edit-nationalId" name="nationalId" value={editData.nationalId || ""} onChange={handleChange} className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-phone">رقم الهاتف</Label>
                  <Input id="edit-phone" name="phone" value={editData.phone || ""} onChange={handleChange} className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-company">الشركة</Label>
                  <Input id="edit-company" name="company" value={editData.company || ""} onChange={handleChange} className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-hostName">الشخص المضيف</Label>
                  <Input id="edit-hostName" name="hostName" value={editData.hostName || ""} onChange={handleChange} className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-visitPurpose">الغرض من الزيارة</Label>
                  <Input id="edit-visitPurpose" name="visitPurpose" value={editData.visitPurpose || ""} onChange={handleChange} className="h-11" />
                </div>

                {/* --- Expiry Date --- */}
                <div className="space-y-2">
                  <Label htmlFor="edit-expiryDate">تاريخ انتهاء التصريح</Label>
                  <Input
                    id="edit-expiryDate"
                    name="expiryDate"
                    type="date"
                    value={editData.expiryDate || ""}
                    onChange={handleChange}
                    className="h-11"
                  />
                </div>

                {/* --- Exit Time --- */}
                <div className="space-y-2">
                  <Label>وقت الخروج</Label>
                  {editData.exitTime ? (
                    <Input value={new Date(editData.exitTime).toLocaleString("ar-SA")} disabled className="h-11" />
                  ) : (
                    <Button type="button" variant="outline" onClick={handleAddExitTime} className="w-full h-11 bg-transparent">
                      تسجيل وقت الخروج الآن
                    </Button>
                  )}
                </div>
              </div>

              {/* --- Time Slots --- */}
              <div className="md:col-span-2 space-y-4 pt-4 mt-4 border-t">
                <h3 className="font-semibold text-sm">تعديل ساعات تصريح الدخول (اختياري)</h3>

                <div className="space-y-2">
                  <Label>اختيار سريع للأوقات</Label>
                  <Select onValueChange={handleTimePresetChange}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="اختر وقتًا محددًا مسبقًا" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">تخصيص يدوي</SelectItem>
                      <SelectItem value="weekday">الأيام الرسمية (2:50م - 8:00م)</SelectItem>
                      <SelectItem value="weekend-morning">الجمعة والسبت (8:00ص - 12:00م)</SelectItem>
                      <SelectItem value="weekend-evening">الجمعة والسبت (4:00م - 8:00م)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Weekday Times */}
                <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
                  <h4 className="text-sm font-medium">الأيام الرسمية (الأحد - الخميس)</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor="edit-weekdayEveningFrom" className="text-xs">من</Label>
                      <Input
                        id="edit-weekdayEveningFrom"
                        name="weekdayEveningFrom"
                        type="time"
                        value={editData.weekdayEveningFrom || ""}
                        onChange={handleChange}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="edit-weekdayEveningTo" className="text-xs">إلى</Label>
                      <Input
                        id="edit-weekdayEveningTo"
                        name="weekdayEveningTo"
                        type="time"
                        value={editData.weekdayEveningTo || ""}
                        onChange={handleChange}
                        className="h-9 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Weekend Times */}
                <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
                  <h4 className="text-sm font-medium">الجمعة والسبت</h4>
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">الفترة الصباحية</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="edit-weekendMorningFrom" className="text-xs">من</Label>
                        <Input
                          id="edit-weekendMorningFrom"
                          name="weekendMorningFrom"
                          type="time"
                          value={editData.weekendMorningFrom || ""}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="edit-weekendMorningTo" className="text-xs">إلى</Label>
                        <Input
                          id="edit-weekendMorningTo"
                          name="weekendMorningTo"
                          type="time"
                          value={editData.weekendMorningTo || ""}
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
                        <Label htmlFor="edit-weekendEveningFrom" className="text-xs">من</Label>
                        <Input
                          id="edit-weekendEveningFrom"
                          name="weekendEveningFrom"
                          type="time"
                          value={editData.weekendEveningFrom || ""}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="edit-weekendEveningTo" className="text-xs">إلى</Label>
                        <Input
                          id="edit-weekendEveningTo"
                          name="weekendEveningTo"
                          type="time"
                          value={editData.weekendEveningTo || ""}
                          onChange={handleChange}
                          className="h-9 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* --- Notes --- */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-notes">ملاحظات</Label>
                <Textarea id="edit-notes" name="notes" value={editData.notes || ""} onChange={handleChange} rows={3} />
              </div>

              {/* --- Actions --- */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 md:col-span-2">
                <Button type="button" onClick={handleSave} className="flex-1 h-11">
                  <Save className="w-4 h-4 ml-2" />
                  حفظ التعديلات
                </Button>
                <Button type="button" variant="destructive" onClick={handleDelete} className="flex-1 h-11">
                  <Trash2 className="w-4 h-4 ml-2" />
                  حذف السجل
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showSuccess && (
        <Card className="border-accent bg-accent/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-accent" />
              <p className="font-medium">تم حفظ التعديلات بنجاح!</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
