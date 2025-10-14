"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Phone, Edit, Trash2, Save, X, Download, Upload, CheckCircle } from "lucide-react"
import {
  getContacts,
  addContact,
  updateContact,
  deleteContact,
  searchContacts,
  exportContacts,
  importContacts,
  type Contact,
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
import { useToast } from "@/hooks/use-toast"

export function ContactsTab() {
  const [query, setQuery] = useState("")
  const [contacts, setContacts] = useState<Contact[]>([])
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null)
  const [formData, setFormData] = useState({ name: "", phone: "" })
  const { toast } = useToast()

  useEffect(() => {
    loadContacts()
  }, [])

  const loadContacts = () => {
    const data = getContacts()
    const sorted = data.sort((a, b) => a.name.localeCompare(b.name, "ar"))
    setContacts(sorted)
    setFilteredContacts(sorted)
  }

  useEffect(() => {
    if (query.trim()) {
      const searchResults = searchContacts(query)
      setFilteredContacts(searchResults)
    } else {
      setFilteredContacts(contacts)
    }
  }, [query, contacts])

  const handleAdd = () => {
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال الاسم ورقم الهاتف",
        variant: "destructive",
      })
      return
    }

    addContact(formData.name, formData.phone)
    setFormData({ name: "", phone: "" })
    setIsAdding(false)
    loadContacts()
    toast({
      title: "تم الإضافة بنجاح",
      description: "تم إضافة جهة الاتصال بنجاح",
    })
  }

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact)
    setFormData({ name: contact.name, phone: contact.phone })
  }

  const handleUpdate = () => {
    if (!editingContact || !formData.name.trim() || !formData.phone.trim()) return

    updateContact(editingContact.id, formData.name, formData.phone)
    setEditingContact(null)
    setFormData({ name: "", phone: "" })
    loadContacts()
    toast({
      title: "تم التحديث بنجاح",
      description: "تم تحديث جهة الاتصال بنجاح",
    })
  }

  const handleDelete = (contact: Contact) => {
    setContactToDelete(contact)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (contactToDelete) {
      deleteContact(contactToDelete.id)
      loadContacts()
      setDeleteDialogOpen(false)
      setContactToDelete(null)
      toast({
        title: "تم الحذف بنجاح",
        description: "تم حذف جهة الاتصال بنجاح",
      })
    }
  }

  const handleExport = () => {
    const data = exportContacts()
    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `contacts_${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast({
      title: "تم التصدير بنجاح",
      description: "تم تصدير قائمة التواصل بنجاح",
    })
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const jsonString = event.target?.result as string
        const success = importContacts(jsonString)
        if (success) {
          loadContacts()
          toast({
            title: "تم الاستيراد بنجاح",
            description: "تم استيراد قائمة التواصل بنجاح",
          })
        } else {
          toast({
            title: "خطأ في الاستيراد",
            description: "فشل استيراد البيانات، تأكد من صحة الملف",
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "خطأ في الاستيراد",
          description: "فشل قراءة الملف",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)
    e.target.value = ""
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Phone className="w-5 h-5" />
              قائمة التواصل
            </div>
            <Badge variant="secondary" className="text-sm">
              {contacts.length} جهة اتصال
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="ابحث بالاسم أو رقم الهاتف..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pr-10 h-11"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setIsAdding(true)} className="h-11 gap-2">
                <Plus className="w-4 h-4" />
                إضافة
              </Button>
              <Button variant="outline" onClick={handleExport} className="h-11 gap-2 bg-transparent">
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">تصدير</span>
              </Button>
              <Button variant="outline" className="h-11 gap-2 relative bg-transparent">
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">استيراد</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isAdding && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="text-base">إضافة جهة اتصال جديدة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-name">الاسم *</Label>
                <Input
                  id="add-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="أدخل الاسم"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-phone">رقم الهاتف *</Label>
                <Input
                  id="add-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="05xxxxxxxx"
                  className="h-11"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAdd} className="flex-1 h-11">
                <CheckCircle className="w-4 h-4 ml-2" />
                حفظ
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAdding(false)
                  setFormData({ name: "", phone: "" })
                }}
                className="flex-1 h-11"
              >
                إلغاء
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">جهات الاتصال ({filteredContacts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredContacts.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {query ? "لا توجد نتائج للبحث" : "لا توجد جهات اتصال حتى الآن"}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredContacts.map((contact) => (
                <Card key={contact.id} className="hover:bg-accent/30 transition-colors">
                  <CardContent className="p-4">
                    {editingContact?.id === contact.id ? (
                      <div className="space-y-3">
                        <Input
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="الاسم"
                          className="h-9"
                        />
                        <Input
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="رقم الهاتف"
                          className="h-9"
                        />
                        <div className="flex gap-2">
                          <Button onClick={handleUpdate} size="sm" className="flex-1 h-9">
                            <Save className="w-3 h-3 ml-1" />
                            حفظ
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingContact(null)
                              setFormData({ name: "", phone: "" })
                            }}
                            className="flex-1 h-9"
                          >
                            <X className="w-3 h-3 ml-1" />
                            إلغاء
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-semibold text-base truncate">{contact.name}</h3>
                          <a
                            href={`https://wa.me/${contact.phone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline flex items-center gap-1 mt-1"
                          >
                            <Phone className="w-3 h-3" />
                            {contact.phone}
                          </a>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(contact)}
                            className="flex-1 h-9"
                          >
                            <Edit className="w-3 h-3 sm:ml-1" />
                            <span className="hidden sm:inline">تعديل</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(contact)}
                            className="flex-1 h-9 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-3 h-3 sm:ml-1" />
                            <span className="hidden sm:inline">حذف</span>
                          </Button>
                        </div>
                      </div>
                    )}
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
            <AlertDialogTitle className="text-right">تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription className="text-right">
              هل أنت متأكد من حذف <span className="font-bold">{contactToDelete?.name}</span>؟
              <br />
              لا يمكن التراجع عن هذا الإجراء.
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
    </div>
  )
}
