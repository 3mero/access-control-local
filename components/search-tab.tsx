"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, User, Phone, Building, Clock, X } from "lucide-react"
import { searchVisitors, getVisitors, type Visitor } from "@/lib/storage"

export function SearchTab() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Visitor[]>([])
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null)
  const [totalCount, setTotalCount] = useState(0)

  useEffect(() => {
    setTotalCount(getVisitors().length)
  }, [])

  useEffect(() => {
    if (query.trim()) {
      const searchResults = searchVisitors(query)
      setResults(searchResults)
    } else {
      setResults([])
    }
  }, [query])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString("ar-LY", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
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

      {query && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">النتائج ({results.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {results.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">لا توجد نتائج للبحث</p>
            ) : (
              <div className="space-y-3">
                {results.map((visitor) => (
                  <Card
                    key={visitor.id}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => setSelectedVisitor(visitor)}
                  >
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-base">{visitor.name}</h3>
                            <Badge variant="secondary" className="text-xs">
                              {visitor.permitNumber}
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
                            {visitor.weekdayFrom && visitor.weekdayTo && (
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 shrink-0" />
                                <span className="truncate">
                                  {visitor.weekdayFrom} - {visitor.weekdayTo}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          عرض التفاصيل
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Visitor Details Modal */}
      {selectedVisitor && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>تفاصيل الزائر</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setSelectedVisitor(null)}>
                <X className="w-5 h-5" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">الاسم</label>
                  <p className="text-base mt-1">{selectedVisitor.name}</p>
                </div>
                {selectedVisitor.nationalId && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">رقم الهوية</label>
                    <p className="text-base mt-1">{selectedVisitor.nationalId}</p>
                  </div>
                )}
                {selectedVisitor.phone && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">رقم الهاتف</label>
                    <p className="text-base mt-1">{selectedVisitor.phone}</p>
                  </div>
                )}
                {selectedVisitor.company && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">الشركة</label>
                    <p className="text-base mt-1">{selectedVisitor.company}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-muted-foreground">رقم التصريح</label>
                  <p className="text-base mt-1">
                    <Badge variant="secondary">{selectedVisitor.permitNumber}</Badge>
                  </p>
                </div>
                {selectedVisitor.hostName && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">الشخص المضيف</label>
                    <p className="text-base mt-1">{selectedVisitor.hostName}</p>
                  </div>
                )}
                {selectedVisitor.visitPurpose && (
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">الغرض من الزيارة</label>
                    <p className="text-base mt-1">{selectedVisitor.visitPurpose}</p>
                  </div>
                )}
                {selectedVisitor.weekdayFrom && selectedVisitor.weekdayTo && (
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">ساعات التصريح (الأحد-الخميس)</label>
                    <p className="text-base mt-1">
                      من {selectedVisitor.weekdayFrom} إلى {selectedVisitor.weekdayTo}
                    </p>
                  </div>
                )}
                {selectedVisitor.weekendFrom && selectedVisitor.weekendTo && (
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">ساعات التصريح (الجمعة والسبت)</label>
                    <p className="text-base mt-1">
                      من {selectedVisitor.weekendFrom} إلى {selectedVisitor.weekendTo}
                    </p>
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
