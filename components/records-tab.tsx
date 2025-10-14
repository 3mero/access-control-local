"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileText, Eye, Calendar } from "lucide-react"
import { getVisitors, type Visitor } from "@/lib/storage"

export function RecordsTab() {
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null)

  useEffect(() => {
    loadVisitors()
  }, [])

  const loadVisitors = () => {
    const data = getVisitors()
    const sorted = data.sort((a, b) => a.name.localeCompare(b.name, "ar"))
    setVisitors(sorted)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString("ar-LY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              سجل الزوار
            </CardTitle>
            <Badge variant="secondary" className="w-fit">
              إجمالي السجلات: {visitors.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {visitors.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">لا توجد سجلات حتى الآن</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">رقم التصريح</TableHead>
                      <TableHead className="text-right">الاسم</TableHead>
                      <TableHead className="text-right">الشركة</TableHead>
                      <TableHead className="text-right">الهاتف</TableHead>
                      <TableHead className="text-right">وقت الدخول</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visitors.map((visitor) => (
                      <TableRow key={visitor.id}>
                        <TableCell>
                          <Badge variant="outline">{visitor.permitNumber}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{visitor.name}</TableCell>
                        <TableCell>{visitor.company}</TableCell>
                        <TableCell>{visitor.phone}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(visitor.entryTime)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => setSelectedVisitor(visitor)}>
                            <Eye className="w-4 h-4 ml-2" />
                            عرض
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {visitors.map((visitor) => (
                  <Card key={visitor.id} className="cursor-pointer hover:bg-accent/50 transition-colors">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 flex-1 min-w-0">
                          <h3 className="font-semibold text-base">{visitor.name}</h3>
                          <p className="text-sm text-muted-foreground truncate">{visitor.company}</p>
                        </div>
                        <Badge variant="outline" className="shrink-0">
                          {visitor.permitNumber}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-muted-foreground">{visitor.phone}</p>
                        <Button variant="ghost" size="sm" onClick={() => setSelectedVisitor(visitor)}>
                          <Eye className="w-4 h-4 ml-1" />
                          عرض
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Visitor Details Modal */}
      {selectedVisitor && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>تفاصيل السجل</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setSelectedVisitor(null)}>
                ✕
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">الاسم</label>
                  <p className="text-base mt-1">{selectedVisitor.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">رقم الهوية</label>
                  <p className="text-base mt-1">{selectedVisitor.nationalId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">رقم الهاتف</label>
                  <p className="text-base mt-1">{selectedVisitor.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">الشركة</label>
                  <p className="text-base mt-1">{selectedVisitor.company}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">رقم التصريح</label>
                  <p className="text-base mt-1">
                    <Badge variant="secondary">{selectedVisitor.permitNumber}</Badge>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">الشخص المضيف</label>
                  <p className="text-base mt-1">{selectedVisitor.hostName}</p>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">الغرض من الزيارة</label>
                  <p className="text-base mt-1">{selectedVisitor.visitPurpose}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">وقت الدخول</label>
                  <p className="text-base mt-1">{formatDate(selectedVisitor.entryTime)}</p>
                </div>
                {selectedVisitor.exitTime && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">وقت الخروج</label>
                    <p className="text-base mt-1">{formatDate(selectedVisitor.exitTime)}</p>
                  </div>
                )}
                {selectedVisitor.notes && (
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">ملاحظات</label>
                    <p className="text-base mt-1">{selectedVisitor.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
