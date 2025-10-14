"use client"

import type React from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Search, User, Phone, Clock, Edit, Trash2, Save, X, AlertCircle, Eye } from "lucide-react"
import { searchVisitors, getVisitors, updateVisitor, deleteVisitor, type Visitor } from "@/lib/storage"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export function HomeTab() {
  const [query, setQuery] = useState("")
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [filteredVisitors, setFilteredVisitors] = useState<Visitor[]>([])
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null)
  const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null)
  const [editData, setEditData] = useState<Partial<Visitor>>({})
  const [totalCount, setTotalCount] = useState(0)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [visitorToDelete, setVisitorToDelete] = useState<Visitor | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewingVisitor, setViewingVisitor] = useState<Visitor | null>(null)

  useEffect(() => {
    loadVisitors()
  }, [])

  const loadVisitors = () => {
    const data = getVisitors()
    const sorted = data.sort((a, b) => a.name.localeCompare(b.name, "ar"))
    setVisitors(sorted)
    setFilteredVisitors(sorted)
    setTotalCount(data.length)
  }

  useEffect(() => {
    if (query.trim()) {
      const searchResults = searchVisitors(query)
      setFilteredVisitors(searchResults)
    } else {
      setFilteredVisitors(visitors)
    }
  }, [query, visitors])

  const isPermitExpired = (expiryDate?: string): boolean => {
    if (!expiryDate) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const expiry = new Date(expiryDate)
    expiry.setHours(0, 0, 0, 0)
    return expiry < today
  }

  const handleView = (visitor: Visitor) => {
    setViewingVisitor(visitor)
    setViewDialogOpen(true)
  }

  const handleEdit = (visitor: Visitor) => {
    setEditingVisitor(visitor)
    setEditData(visitor)
  }

  const handleDelete = (visitor: Visitor) => {
    setVisitorToDelete(visitor)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (visitorToDelete) {
      deleteVisitor(visitorToDelete.id)
      loadVisitors()
      setDeleteDialogOpen(false)
      setVisitorToDelete(null)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSave = () => {
    if (!editingVisitor) return
    updateVisitor(editingVisitor.id, editData)
    loadVisitors()
    setEditingVisitor(null)
    setEditData({})
  }

  const handleCancelEdit = () => {
    setEditingVisitor(null)
    setEditData({})
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              بحث
            </div>
            <Badge variant="secondary" className="text-sm">
              {totalCount} اسم
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="ابحث بالاسم، رقم الهوية، الهاتف، الشركة، أو رقم التصريح..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pr-10 h-12 text-base"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">السجلات ({filteredVisitors.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredVisitors.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {query ? "لا توجد نتائج للبحث" : "لا توجد سجلات حتى الآن"}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredVisitors.map((visitor) => {
                const expired = isPermitExpired(visitor.expiryDate)
                return (
                  <Card
                    key={visitor.id}
                    className={`hover:bg-accent/30 transition-colors ${expired ? "border-destructive border-2" : ""}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-2 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className={`font-semibold text-base ${expired ? "text-destructive" : ""}`}>
                                {visitor.name}
                              </h3>
                              <Badge variant="secondary" className="text-xs">
                                {visitor.permitNumber}
                              </Badge>
                            </div>

                            {expired && (
                              <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive rounded-md">
                                <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-destructive">التصريح منتهي</p>
                                  <p className="text-xs text-destructive/80 mt-1">
                                    يرجى مراجعة التصريح الورقي أو الاتصال بالمسؤول
                                  </p>
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                              {visitor.nationalId && (
                                <div className="flex items-center gap-2">
                                  <User className="w-4 h-4 shrink-0" />
                                  <span className="truncate">{visitor.nationalId}</span>
                                </div>
                              )}
                              {visitor.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="w-4 h-4 shrink-0" />
                                  <span className="truncate">{visitor.phone}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                            <Button variant="outline" size="sm" onClick={() => handleView(visitor)} className="h-9">
                              <Eye className="w-4 h-4 sm:ml-1" />
                              <span className="hidden sm:inline">عرض</span>
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleEdit(visitor)} className="h-9">
                              <Edit className="w-4 h-4 sm:ml-1" />
                              <span className="hidden sm:inline">تعديل</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(visitor)}
                              className="h-9 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4 sm:ml-1" />
                              <span className="hidden sm:inline">حذف</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-right">تفاصيل الزائر</DialogTitle>
          </DialogHeader>
          {viewingVisitor && (
            <div className="space-y-4 text-right">
              {/* معلومات أساسية */}
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                <h3 className="font-semibold text-base border-b pb-2">المعلومات الأساسية</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">الاسم الكامل</p>
                    <p className="font-medium">{viewingVisitor.name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">رقم التصريح</p>
                    <p className="font-medium">{viewingVisitor.permitNumber}</p>
                  </div>
                  {viewingVisitor.nationalId && (
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">رقم الهوية</p>
                      <p className="font-medium">{viewingVisitor.nationalId}</p>
                    </div>
                  )}
                  {viewingVisitor.phone && (
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">رقم الهاتف</p>
                      <p className="font-medium">{viewingVisitor.phone}</p>
                    </div>
                  )}
                  {viewingVisitor.company && (
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">الشركة</p>
                      <p className="font-medium">{viewingVisitor.company}</p>
                    </div>
                  )}
                  {viewingVisitor.hostName && (
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">الشخص المضيف</p>
                      <p className="font-medium">{viewingVisitor.hostName}</p>
                    </div>
                  )}
                  {viewingVisitor.visitPurpose && (
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">الغرض من الزيارة</p>
                      <p className="font-medium">{viewingVisitor.visitPurpose}</p>
                    </div>
                  )}
                  {viewingVisitor.expiryDate && (
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">تاريخ انتهاء التصريح</p>
                      <p
                        className={`font-medium ${isPermitExpired(viewingVisitor.expiryDate) ? "text-destructive" : ""}`}
                      >
                        {new Date(viewingVisitor.expiryDate).toLocaleDateString("ar-LY")}
                        {isPermitExpired(viewingVisitor.expiryDate) && " (منتهي)"}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* ساعات التصريح */}
              {(viewingVisitor.weekdayMorningFrom ||
                viewingVisitor.weekdayEveningFrom ||
                viewingVisitor.weekendMorningFrom ||
                viewingVisitor.weekendEveningFrom) && (
                <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                  <h3 className="font-semibold text-base border-b pb-2">ساعات التصريح</h3>

                  {(viewingVisitor.weekdayMorningFrom || viewingVisitor.weekdayEveningFrom) && (
                    <div className="space-y-2">
                      <p className="font-medium text-sm">الأيام الرسمية (الأحد - الخميس)</p>
                      <div className="mr-4 space-y-1.5 text-sm">
                        {viewingVisitor.weekdayMorningFrom && viewingVisitor.weekdayMorningTo && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">الفترة الصباحية:</span>
                            <span className="font-medium">
                              {viewingVisitor.weekdayMorningFrom} - {viewingVisitor.weekdayMorningTo}
                            </span>
                          </div>
                        )}
                        {viewingVisitor.weekdayEveningFrom && viewingVisitor.weekdayEveningTo && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">الفترة المسائية:</span>
                            <span className="font-medium">
                              {viewingVisitor.weekdayEveningFrom} - {viewingVisitor.weekdayEveningTo}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(viewingVisitor.weekendMorningFrom || viewingVisitor.weekendEveningFrom) && (
                    <div className="space-y-2">
                      <p className="font-medium text-sm">الجمعة والسبت</p>
                      <div className="mr-4 space-y-1.5 text-sm">
                        {viewingVisitor.weekendMorningFrom && viewingVisitor.weekendMorningTo && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">الفترة الصباحية:</span>
                            <span className="font-medium">
                              {viewingVisitor.weekendMorningFrom} - {viewingVisitor.weekendMorningTo}
                            </span>
                          </div>
                        )}
                        {viewingVisitor.weekendEveningFrom && viewingVisitor.weekendEveningTo && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">الفترة المسائية:</span>
                            <span className="font-medium">
                              {viewingVisitor.weekendEveningFrom} - {viewingVisitor.weekendEveningTo}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* الملاحظات */}
              {viewingVisitor.notes && (
                <div className="space-y-2 p-4 bg-muted/30 rounded-lg">
                  <h3 className="font-semibold text-base border-b pb-2">الملاحظات</h3>
                  <p className="text-sm whitespace-pre-wrap">{viewingVisitor.notes}</p>
                </div>
              )}

              {/* تحذير التصريح المنتهي */}
              {isPermitExpired(viewingVisitor.expiryDate) && (
                <div className="flex items-start gap-2 p-4 bg-destructive/10 border border-destructive rounded-lg">
                  <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-destructive">التصريح منتهي</p>
                    <p className="text-xs text-destructive/80 mt-1">يرجى مراجعة التصريح الورقي أو الاتصال بالمسؤول</p>
                  </div>
                </div>
              )}

              <Button onClick={() => setViewDialogOpen(false)} className="w-full">
                إغلاق
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-right">تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription className="text-right">
              هل أنت متأكد من حذف <span className="font-bold">{visitorToDelete?.name}</span>؟
              <br />
              سيتم نقل السجل إلى السجلات القديمة ويمكنك استعادته لاحقاً.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              حذف
            </AlertDialogAction>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editingVisitor && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>تعديل بيانات {editingVisitor.name}</CardTitle>
              <Button variant="ghost" size="icon" onClick={handleCancelEdit}>
                <X className="w-5 h-5" />
              </Button>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name">الاسم الكامل *</Label>
                    <Input
                      id="edit-name"
                      name="name"
                      value={editData.name || ""}
                      onChange={handleChange}
                      className="h-11"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-nationalId">رقم الهوية</Label>
                    <Input
                      id="edit-nationalId"
                      name="nationalId"
                      value={editData.nationalId || ""}
                      onChange={handleChange}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-phone">رقم الهاتف</Label>
                    <Input
                      id="edit-phone"
                      name="phone"
                      value={editData.phone || ""}
                      onChange={handleChange}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-company">الشركة</Label>
                    <Input
                      id="edit-company"
                      name="company"
                      value={editData.company || ""}
                      onChange={handleChange}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-hostName">الشخص المضيف</Label>
                    <Input
                      id="edit-hostName"
                      name="hostName"
                      value={editData.hostName || ""}
                      onChange={handleChange}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-visitPurpose">الغرض من الزيارة</Label>
                    <Input
                      id="edit-visitPurpose"
                      name="visitPurpose"
                      value={editData.visitPurpose || ""}
                      onChange={handleChange}
                      className="h-11"
                    />
                  </div>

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

                  <div className="space-y-4 md:col-span-2 pt-2 border-t">
                    <h3 className="font-semibold text-sm">ساعات تصريح الدخول</h3>

                    <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
                      <h4 className="text-sm font-medium">الأيام الرسمية (الأحد - الخميس)</h4>

                      <div className="space-y-2">
                        <Label>اختيار سريع</Label>
                        <Select
                          onValueChange={(value) => {
                            if (value === "preset") {
                              setEditData({
                                ...editData,
                                weekdayEveningFrom: "14:50",
                                weekdayEveningTo: "20:00",
                              })
                            }
                          }}
                        >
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
                            <Label htmlFor="edit-weekdayEveningFrom" className="text-xs">
                              من
                            </Label>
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
                            <Label htmlFor="edit-weekdayEveningTo" className="text-xs">
                              إلى
                            </Label>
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
                    </div>

                    <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
                      <h4 className="text-sm font-medium">الجمعة والسبت</h4>

                      <div className="space-y-2">
                        <Label>اختيار سريع</Label>
                        <Select
                          onValueChange={(value) => {
                            if (value === "morning") {
                              setEditData({
                                ...editData,
                                weekendMorningFrom: "08:00",
                                weekendMorningTo: "12:00",
                              })
                            } else if (value === "evening") {
                              setEditData({
                                ...editData,
                                weekendEveningFrom: "16:00",
                                weekendEveningTo: "20:00",
                              })
                            } else if (value === "both") {
                              setEditData({
                                ...editData,
                                weekendMorningFrom: "08:00",
                                weekendMorningTo: "12:00",
                                weekendEveningFrom: "16:00",
                                weekendEveningTo: "20:00",
                              })
                            }
                          }}
                        >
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
                            <Label htmlFor="edit-weekendMorningFrom" className="text-xs">
                              من
                            </Label>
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
                            <Label htmlFor="edit-weekendMorningTo" className="text-xs">
                              إلى
                            </Label>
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
                            <Label htmlFor="edit-weekendEveningFrom" className="text-xs">
                              من
                            </Label>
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
                            <Label htmlFor="edit-weekendEveningTo" className="text-xs">
                              إلى
                            </Label>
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

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="edit-notes">ملاحظات</Label>
                    <Textarea
                      id="edit-notes"
                      name="notes"
                      value={editData.notes || ""}
                      onChange={handleChange}
                      rows={3}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button type="button" onClick={handleSave} className="flex-1 h-11">
                    <Save className="w-4 h-4 ml-2" />
                    حفظ التعديلات
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancelEdit}
                    className="flex-1 h-11 bg-transparent"
                  >
                    إلغاء
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
