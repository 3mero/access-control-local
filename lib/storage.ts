// مكتبة للتعامل مع localStorage وإدارة البيانات

export interface Visitor {
  id: string
  name: string
  nationalId?: string
  phone?: string
  company?: string
  visitPurpose?: string
  hostName?: string
  entryTime: string
  exitTime?: string
  permitNumber: string
  notes?: string
  weekdayFrom?: string // الأحد-الخميس من
  weekdayTo?: string // الأحد-الخميس إلى
  weekdayMorningFrom?: string // الأحد-الخميس صباحاً من
  weekdayMorningTo?: string // الأحد-الخميس صباحاً إلى
  weekdayEveningFrom?: string // الأحد-الخميس مساءً من
  weekdayEveningTo?: string // الأحد-الخميس مساءً إلى
  weekendFrom?: string // الجمعة والسبت من
  weekendTo?: string // الجمعة والسبت إلى
  weekendMorningFrom?: string // الجمعة-السبت صباحاً من
  weekendMorningTo?: string // الجمعة-السبت صباحاً إلى
  weekendEveningFrom?: string // الجمعة-السبت مساءً من
  weekendEveningTo?: string // الجمعة-السبت مساءً إلى
  expiryDate?: string // تاريخ انتهاء التصريح
  createdAt: string
  updatedAt: string
}

export interface Settings {
  autoBackup: boolean
  backupInterval: number // بالدقائق
  showNotifications: boolean
  permitPrefix: string
  permitStartNumber: number
}

export interface Contact {
  id: string
  name: string
  phone: string
  createdAt: string
  updatedAt: string
}

const STORAGE_KEYS = {
  VISITORS: "access_control_visitors",
  SETTINGS: "access_control_settings",
  AUTH_SESSION: "access_control_auth",
  LAST_PERMIT_NUMBER: "access_control_last_permit",
  ARCHIVED_VISITORS: "access_control_archived",
  CONTACTS: "access_control_contacts",
}

// إدارة الجلسة
export const setAuthSession = () => {
  const expiryTime = Date.now() + 24 * 60 * 60 * 1000 // 24 ساعة
  localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, expiryTime.toString())
}

export const checkAuthSession = (): boolean => {
  const expiryTime = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION)
  if (!expiryTime) return false
  return Date.now() < Number.parseInt(expiryTime)
}

export const clearAuthSession = () => {
  localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION)
}

// إدارة الزوار
export const getVisitors = (): Visitor[] => {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEYS.VISITORS)
  return data ? JSON.parse(data) : []
}

export const saveVisitors = (visitors: Visitor[]) => {
  localStorage.setItem(STORAGE_KEYS.VISITORS, JSON.stringify(visitors))
}

export const addVisitor = (visitor: Omit<Visitor, "id" | "createdAt" | "updatedAt">): Visitor => {
  const visitors = getVisitors()
  const newVisitor: Visitor = {
    ...visitor,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  visitors.push(newVisitor)
  saveVisitors(visitors)
  return newVisitor
}

export const updateVisitor = (id: string, updates: Partial<Visitor>): Visitor | null => {
  const visitors = getVisitors()
  const index = visitors.findIndex((v) => v.id === id)
  if (index === -1) return null

  visitors[index] = {
    ...visitors[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  saveVisitors(visitors)
  return visitors[index]
}

export const deleteVisitor = (id: string): boolean => {
  const visitors = getVisitors()
  const visitorToArchive = visitors.find((v) => v.id === id)

  if (!visitorToArchive) return false

  // نقل الزائر إلى السجلات القديمة
  archiveVisitor(visitorToArchive)

  // حذف من القائمة الرئيسية
  const filtered = visitors.filter((v) => v.id !== id)
  saveVisitors(filtered)
  return true
}

export const normalizeArabicText = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, "ا") // توحيد الألف
    .replace(/[ىي]/g, "ي") // توحيد الياء
    .replace(/ة/g, "ه") // توحيد التاء المربوطة
    .replace(/[\u064B-\u065F]/g, "") // إزالة التشكيل
    .trim()
}

export const searchVisitors = (query: string): Visitor[] => {
  const visitors = getVisitors()
  const normalizedQuery = normalizeArabicText(query)
  return visitors.filter((v) => {
    const normalizedName = normalizeArabicText(v.name)
    const normalizedNationalId = v.nationalId ? normalizeArabicText(v.nationalId) : ""
    const normalizedPhone = v.phone || ""
    const normalizedCompany = v.company ? normalizeArabicText(v.company) : ""
    const normalizedPermit = normalizeArabicText(v.permitNumber)
    const normalizedExpiryDate = v.expiryDate ? normalizeArabicText(v.expiryDate) : ""
    const normalizedWeekdayMorningFrom = v.weekdayMorningFrom ? normalizeArabicText(v.weekdayMorningFrom) : ""
    const normalizedWeekdayMorningTo = v.weekdayMorningTo ? normalizeArabicText(v.weekdayMorningTo) : ""
    const normalizedWeekdayEveningFrom = v.weekdayEveningFrom ? normalizeArabicText(v.weekdayEveningFrom) : ""
    const normalizedWeekdayEveningTo = v.weekdayEveningTo ? normalizeArabicText(v.weekdayEveningTo) : ""
    const normalizedWeekendMorningFrom = v.weekendMorningFrom ? normalizeArabicText(v.weekendMorningFrom) : ""
    const normalizedWeekendMorningTo = v.weekendMorningTo ? normalizeArabicText(v.weekendMorningTo) : ""
    const normalizedWeekendEveningFrom = v.weekendEveningFrom ? normalizeArabicText(v.weekendEveningFrom) : ""
    const normalizedWeekendEveningTo = v.weekendEveningTo ? normalizeArabicText(v.weekendEveningTo) : ""

    return (
      normalizedName.includes(normalizedQuery) ||
      normalizedNationalId.includes(normalizedQuery) ||
      normalizedPhone.includes(normalizedQuery) ||
      normalizedCompany.includes(normalizedQuery) ||
      normalizedPermit.includes(normalizedQuery) ||
      normalizedExpiryDate.includes(normalizedQuery) ||
      normalizedWeekdayMorningFrom.includes(normalizedQuery) ||
      normalizedWeekdayMorningTo.includes(normalizedQuery) ||
      normalizedWeekdayEveningFrom.includes(normalizedQuery) ||
      normalizedWeekdayEveningTo.includes(normalizedQuery) ||
      normalizedWeekendMorningFrom.includes(normalizedQuery) ||
      normalizedWeekendMorningTo.includes(normalizedQuery) ||
      normalizedWeekendEveningFrom.includes(normalizedQuery) ||
      normalizedWeekendEveningTo.includes(normalizedQuery)
    )
  })
}

// إدارة رقم التصريح
export const generatePermitNumber = (): string => {
  const settings = getSettings()
  const lastNumber = localStorage.getItem(STORAGE_KEYS.LAST_PERMIT_NUMBER)
  const nextNumber = lastNumber ? Number.parseInt(lastNumber) + 1 : settings.permitStartNumber
  localStorage.setItem(STORAGE_KEYS.LAST_PERMIT_NUMBER, nextNumber.toString())
  return `${settings.permitPrefix}${nextNumber.toString().padStart(6, "0")}`
}

// إدارة الإعدادات
export const getSettings = (): Settings => {
  if (typeof window === "undefined") {
    return {
      autoBackup: false,
      backupInterval: 60,
      showNotifications: true,
      permitPrefix: "P",
      permitStartNumber: 1,
    }
  }
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS)
  return data
    ? JSON.parse(data)
    : {
        autoBackup: false,
        backupInterval: 60,
        showNotifications: true,
        permitPrefix: "P",
        permitStartNumber: 1,
      }
}

export const saveSettings = (settings: Settings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
}

// التصدير والاستيراد
export const exportData = (): string => {
  const visitors = getVisitors()
  const settings = getSettings()
  const data = {
    visitors,
    settings,
    exportDate: new Date().toISOString(),
  }
  return JSON.stringify(data, null, 2)
}

export const importData = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString)
    if (data.visitors) saveVisitors(data.visitors)
    if (data.settings) saveSettings(data.settings)
    return true
  } catch (error) {
    console.error("خطأ في استيراد البيانات:", error)
    return false
  }
}

// إدارة جهات الاتصال
export const getContacts = (): Contact[] => {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEYS.CONTACTS)
  return data ? JSON.parse(data) : []
}

export const saveContacts = (contacts: Contact[]) => {
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts))
}

export const addContact = (name: string, phone: string): Contact => {
  const contacts = getContacts()
  const newContact: Contact = {
    id: Date.now().toString(),
    name,
    phone,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  contacts.push(newContact)
  saveContacts(contacts)
  return newContact
}

export const updateContact = (id: string, name: string, phone: string): Contact | null => {
  const contacts = getContacts()
  const index = contacts.findIndex((c) => c.id === id)
  if (index === -1) return null

  contacts[index] = {
    ...contacts[index],
    name,
    phone,
    updatedAt: new Date().toISOString(),
  }
  saveContacts(contacts)
  return contacts[index]
}

export const deleteContact = (id: string): boolean => {
  const contacts = getContacts()
  const filtered = contacts.filter((c) => c.id !== id)
  if (filtered.length === contacts.length) return false
  saveContacts(filtered)
  return true
}

export const searchContacts = (query: string): Contact[] => {
  const contacts = getContacts()
  const normalizedQuery = normalizeArabicText(query)
  return contacts.filter((c) => {
    const normalizedName = normalizeArabicText(c.name)
    const normalizedPhone = c.phone || ""
    return normalizedName.includes(normalizedQuery) || normalizedPhone.includes(normalizedQuery)
  })
}

export const exportContacts = (): string => {
  const contacts = getContacts()
  const data = {
    contacts,
    exportDate: new Date().toISOString(),
  }
  return JSON.stringify(data, null, 2)
}

export const importContacts = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString)
    if (data.contacts) saveContacts(data.contacts)
    return true
  } catch (error) {
    console.error("خطأ في استيراد جهات الاتصال:", error)
    return false
  }
}

// إدارة السجلات القديمة (المحذوفات)
export const getArchivedVisitors = (): Visitor[] => {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEYS.ARCHIVED_VISITORS)
  return data ? JSON.parse(data) : []
}

export const saveArchivedVisitors = (visitors: Visitor[]) => {
  // الاحتفاظ بآخر 500 سجل فقط
  const limited = visitors.slice(-500)
  localStorage.setItem(STORAGE_KEYS.ARCHIVED_VISITORS, JSON.stringify(limited))
}

export const archiveVisitor = (visitor: Visitor) => {
  const archived = getArchivedVisitors()
  archived.push({
    ...visitor,
    updatedAt: new Date().toISOString(),
  })
  saveArchivedVisitors(archived)
}

export const permanentlyDeleteArchivedVisitor = (id: string): boolean => {
  const archived = getArchivedVisitors()
  const filtered = archived.filter((v) => v.id !== id)
  if (filtered.length === archived.length) return false
  saveArchivedVisitors(filtered)
  return true
}

export const restoreArchivedVisitor = (id: string): boolean => {
  const archived = getArchivedVisitors()
  const visitorToRestore = archived.find((v) => v.id === id)

  if (!visitorToRestore) return false

  // إضافة إلى القائمة الرئيسية
  const visitors = getVisitors()
  visitors.push({
    ...visitorToRestore,
    updatedAt: new Date().toISOString(),
  })
  saveVisitors(visitors)

  // حذف من السجلات القديمة
  const filtered = archived.filter((v) => v.id !== id)
  saveArchivedVisitors(filtered)

  return true
}
