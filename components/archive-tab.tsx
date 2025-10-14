"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Trash2, RotateCcw, User, Phone, Building, Calendar } from "lucide-react"
import {
  getArchivedVisitors,
  permanentlyDeleteArchivedVisitor,
  restoreArchivedVisitor,
  type Visitor,
} from "@/lib/storage"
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

export function ArchiveTab() {
  const [archivedVisitors, setArchivedVisitors] = useState<Visitor[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null)

  useEffect(() => {
    loadArchivedVisitors()
  }, [])

  const loadArchivedVisitors = () => {
    const data = getArchivedVisitors()
    // ترتيب حسب تاريخ الحذف (الأحدث أولاً)
    const sorted = data.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    setArchivedVisitors(sorted)
  }

  const handlePermanentDelete = (visitor: Visitor) => {
    setSelectedVisitor(visitor)
    setDeleteDialogOpen(true)
  }

  const confirmPermanentDelete = () => {
    if (selectedVisitor) {
      permanentlyDeleteArchivedVisitor(selectedVisitor.id)
      loadArchivedVisitors()
      setDeleteDialogOpen(false)
      setSelectedVisitor(null)
    }
  }

  const handleRestore = (visitor: Visitor) => {
    if (confirm(`هل تريد استعادة ${visitor.name} إلى السجلات الرئيسية؟`)) {
      restoreArchivedVisitor(visitor.id)
      loadArchivedVisitors()
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              السجلات القديمة (المحذوفات)
            </div>
            <Badge variant="secondary" className="text-sm">
              {archivedVisitors.length} سجل
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/50 border border-border rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm text-muted-foreground">
                <p className="font-medium">ملاحظة هامة:</p>
                <p>يتم حفظ آخر 500 اسم فقط في السجلات القديمة.</p>
                <p>سيتم حذف الأسماء الأقدم تلقائياً عند تجاوز هذا العدد.</p>
              </div>
            </div>
          </div>

          {archivedVisitors.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">لا توجد سجلات محذوفة</p>
          ) : (
            <div className="space-y-3">
              {archivedVisitors.map((visitor) => (
                <Card key={visitor.id} className="hover:bg-accent/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-base">{visitor.name}</h3>
                            <Badge variant="secondary" className="text-xs">
                              {visitor.permitNumber}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              محذوف
                            </Badge>
                          </div>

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
                            {visitor.company && (
                              <div className="flex items-center gap-2">
                                <Building className="w-4 h-4 shrink-0" />
                                <span className="truncate">{visitor.company}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 shrink-0" />
                              <span className="truncate text-xs">
                                حُذف: {new Date(visitor.updatedAt).toLocaleDateString("ar-LY")}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRestore(visitor)}
                            className="h-9 text-primary hover:text-primary"
                          >
                            <RotateCcw className="w-4 h-4 ml-1" />
                            استعادة
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePermanentDelete(visitor)}
                            className="h-9 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4 ml-1" />
                            حذف نهائي
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-right">تأكيد الحذف النهائي</AlertDialogTitle>
            <AlertDialogDescription className="text-right">
              هل أنت متأكد من الحذف النهائي لـ <span className="font-bold">{selectedVisitor?.name}</span>؟
              <br />
              <span className="text-destructive font-semibold">لن تتمكن من استعادة هذا السجل مرة أخرى.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction
              onClick={confirmPermanentDelete}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              حذف نهائي
            </AlertDialogAction>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
