"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Settings,
  Globe,
  Palette,
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  ChevronDown,
  Home,
  Info,
  Calendar,
  MessageSquare,
  Save,
  Check,
  Eye,
  EyeOff,
  FileText,
  ImageIcon,
  Type,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { getSiteSettings, setSiteSettings, getSitePages, updateSitePage } from "@/lib/storage"
import type { SiteSettings, SitePageContent } from "@/lib/types"

const pageIcons: Record<string, any> = {
  home: Home,
  about: Info,
  contact: MessageSquare,
  events: Calendar,
}

const pageLabels: Record<string, string> = {
  home: "Ana Səhifə",
  about: "Haqqımızda",
  contact: "Əlaqə",
  events: "Tədbirlər",
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [pages, setPages] = useState<SitePageContent[]>([])
  const [expandedPages, setExpandedPages] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState("general")

  useEffect(() => {
    setSettings(getSiteSettings())
    setPages(getSitePages())
  }, [])

  const handleSettingsChange = (field: string, value: string) => {
    if (!settings) return
    setSettings({ ...settings, [field]: value })
  }

  const handleSocialChange = (platform: string, value: string) => {
    if (!settings) return
    setSettings({
      ...settings,
      socialLinks: { ...settings.socialLinks, [platform]: value },
    })
  }

  const handlePageChange = (pageId: string, field: string, value: string | boolean) => {
    setPages(pages.map((p) => (p.id === pageId ? { ...p, [field]: value, updatedAt: new Date().toISOString() } : p)))
  }

  const togglePageExpand = (pageId: string) => {
    setExpandedPages((prev) => (prev.includes(pageId) ? prev.filter((id) => id !== pageId) : [...prev, pageId]))
  }

  const handleSave = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 800))

    if (settings) {
      setSiteSettings(settings)
    }
    pages.forEach((page) => updateSitePage(page))

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
          className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.5 }}
            className="p-2 bg-blue-100 rounded-lg"
          >
            <Settings className="h-6 w-6 text-blue-600" />
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Ayarlar</h1>
            <p className="text-slate-500">Sayt parametrlərini idarə edin</p>
          </div>
        </div>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 gap-2">
            <AnimatePresence mode="wait">
              {saving ? (
                <motion.div
                  key="saving"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
                />
              ) : saved ? (
                <motion.div
                  key="saved"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                >
                  <Check className="h-4 w-4" />
                </motion.div>
              ) : (
                <motion.div
                  key="save"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                >
                  <Save className="h-4 w-4" />
                </motion.div>
              )}
            </AnimatePresence>
            {saving ? "Saxlanılır..." : saved ? "Saxlanıldı!" : "Yadda Saxla"}
          </Button>
        </motion.div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
          <TabsTrigger value="general" className="gap-2">
            <Globe className="h-4 w-4" />
            Ümumi
          </TabsTrigger>
          <TabsTrigger value="pages" className="gap-2">
            <FileText className="h-4 w-4" />
            Səhifələr
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="h-4 w-4" />
            Görünüş
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="grid gap-6 md:grid-cols-2"
          >
            {/* Site Info Card */}
            <Card className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-sky-50">
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-blue-600" />
                  Sayt Məlumatları
                </CardTitle>
                <CardDescription>Saytın əsas məlumatları</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="siteName">Sayt Adı</Label>
                  <Input
                    id="siteName"
                    value={settings.siteName}
                    onChange={(e) => handleSettingsChange("siteName", e.target.value)}
                    className="transition-all focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="siteDescription">Sayt Təsviri</Label>
                  <Textarea
                    id="siteDescription"
                    value={settings.siteDescription}
                    onChange={(e) => handleSettingsChange("siteDescription", e.target.value)}
                    className="transition-all focus:ring-2 focus:ring-blue-500"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Contact Info Card */}
            <Card className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-green-600" />
                  Əlaqə Məlumatları
                </CardTitle>
                <CardDescription>Müştərilərin sizə çatması üçün</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="contactEmail" className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-500" />
                    E-poçt
                  </Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => handleSettingsChange("contactEmail", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-slate-500" />
                    Telefon
                  </Label>
                  <Input
                    id="contactPhone"
                    value={settings.contactPhone}
                    onChange={(e) => handleSettingsChange("contactPhone", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-500" />
                    Ünvan
                  </Label>
                  <Input
                    id="address"
                    value={settings.address}
                    onChange={(e) => handleSettingsChange("address", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Social Links Card */}
            <Card className="md:col-span-2 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center gap-2">
                  <Instagram className="h-5 w-5 text-purple-600" />
                  Sosial Şəbəkələr
                </CardTitle>
                <CardDescription>Sosial media hesablarınız</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Facebook className="h-4 w-4 text-blue-600" />
                      Facebook
                    </Label>
                    <Input
                      value={settings.socialLinks.facebook || ""}
                      onChange={(e) => handleSocialChange("facebook", e.target.value)}
                      placeholder="https://facebook.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Instagram className="h-4 w-4 text-pink-600" />
                      Instagram
                    </Label>
                    <Input
                      value={settings.socialLinks.instagram || ""}
                      onChange={(e) => handleSocialChange("instagram", e.target.value)}
                      placeholder="https://instagram.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Linkedin className="h-4 w-4 text-blue-700" />
                      LinkedIn
                    </Label>
                    <Input
                      value={settings.socialLinks.linkedin || ""}
                      onChange={(e) => handleSocialChange("linkedin", e.target.value)}
                      placeholder="https://linkedin.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Youtube className="h-4 w-4 text-red-600" />
                      YouTube
                    </Label>
                    <Input
                      value={settings.socialLinks.youtube || ""}
                      onChange={(e) => handleSocialChange("youtube", e.target.value)}
                      placeholder="https://youtube.com/..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Pages Settings with Dropdown */}
        <TabsContent value="pages">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <Card>
              <CardHeader>
                <CardTitle>Sayt Səhifələri</CardTitle>
                <CardDescription>Hər səhifənin məzmununu və ayarlarını idarə edin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {pages.map((page, index) => {
                  const PageIcon = pageIcons[page.pageSlug] || FileText
                  const isExpanded = expandedPages.includes(page.id)

                  return (
                    <motion.div
                      key={page.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <Collapsible open={isExpanded} onOpenChange={() => togglePageExpand(page.id)}>
                        <Card className="border-2 transition-all hover:border-blue-200">
                          <CollapsibleTrigger asChild>
                            <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors">
                              <div className="flex items-center gap-3">
                                <motion.div
                                  whileHover={{ scale: 1.1, rotate: 5 }}
                                  className={`p-2 rounded-lg ${
                                    page.pageSlug === "home"
                                      ? "bg-blue-100 text-blue-600"
                                      : page.pageSlug === "about"
                                        ? "bg-green-100 text-green-600"
                                        : page.pageSlug === "contact"
                                          ? "bg-purple-100 text-purple-600"
                                          : "bg-orange-100 text-orange-600"
                                  }`}
                                >
                                  <PageIcon className="h-5 w-5" />
                                </motion.div>
                                <div>
                                  <h3 className="font-semibold text-slate-800">{pageLabels[page.pageSlug]}</h3>
                                  <p className="text-sm text-slate-500">{page.subtitle}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                  {page.isPublished ? (
                                    <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                      <Eye className="h-3 w-3" />
                                      Yayımda
                                    </span>
                                  ) : (
                                    <span className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                                      <EyeOff className="h-3 w-3" />
                                      Qaralama
                                    </span>
                                  )}
                                </div>
                                <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                  <ChevronDown className="h-5 w-5 text-slate-400" />
                                </motion.div>
                              </div>
                            </div>
                          </CollapsibleTrigger>

                          <CollapsibleContent>
                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="border-t"
                                >
                                  <div className="p-4 space-y-4 bg-slate-50">
                                    <div className="grid gap-4 md:grid-cols-2">
                                      <div className="space-y-2">
                                        <Label className="flex items-center gap-2">
                                          <Type className="h-4 w-4" />
                                          Başlıq
                                        </Label>
                                        <Input
                                          value={page.title}
                                          onChange={(e) => handlePageChange(page.id, "title", e.target.value)}
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label className="flex items-center gap-2">
                                          <Type className="h-4 w-4" />
                                          Alt Başlıq
                                        </Label>
                                        <Input
                                          value={page.subtitle || ""}
                                          onChange={(e) => handlePageChange(page.id, "subtitle", e.target.value)}
                                        />
                                      </div>
                                    </div>

                                    <div className="space-y-2">
                                      <Label className="flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        Təsvir
                                      </Label>
                                      <Textarea
                                        value={page.description || ""}
                                        onChange={(e) => handlePageChange(page.id, "description", e.target.value)}
                                        rows={3}
                                      />
                                    </div>

                                    <div className="space-y-2">
                                      <Label className="flex items-center gap-2">
                                        <ImageIcon className="h-4 w-4" />
                                        Hero Şəkil URL
                                      </Label>
                                      <Input
                                        value={page.heroImage || ""}
                                        onChange={(e) => handlePageChange(page.id, "heroImage", e.target.value)}
                                        placeholder="https://example.com/image.jpg"
                                      />
                                    </div>

                                    <div className="flex items-center justify-between pt-2">
                                      <div className="flex items-center gap-2">
                                        <Switch
                                          checked={page.isPublished}
                                          onCheckedChange={(checked) =>
                                            handlePageChange(page.id, "isPublished", checked)
                                          }
                                        />
                                        <Label>Səhifəni Yayımla</Label>
                                      </div>
                                      <p className="text-xs text-slate-400">
                                        Son yenilənmə: {new Date(page.updatedAt).toLocaleDateString("az-AZ")}
                                      </p>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </CollapsibleContent>
                        </Card>
                      </Collapsible>
                    </motion.div>
                  )
                })}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
            <Card>
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-orange-600" />
                  Rəng Sxemi
                </CardTitle>
                <CardDescription>Saytın rəng palitrasını tənzimləyin</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-3">
                    <Label>Əsas Rəng</Label>
                    <div className="flex items-center gap-3">
                      <motion.div whileHover={{ scale: 1.1 }} className="relative">
                        <input
                          type="color"
                          value={settings.primaryColor}
                          onChange={(e) => handleSettingsChange("primaryColor", e.target.value)}
                          className="w-12 h-12 rounded-lg cursor-pointer border-2 border-slate-200"
                        />
                      </motion.div>
                      <Input
                        value={settings.primaryColor}
                        onChange={(e) => handleSettingsChange("primaryColor", e.target.value)}
                        className="font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>İkinci Rəng</Label>
                    <div className="flex items-center gap-3">
                      <motion.div whileHover={{ scale: 1.1 }} className="relative">
                        <input
                          type="color"
                          value={settings.secondaryColor}
                          onChange={(e) => handleSettingsChange("secondaryColor", e.target.value)}
                          className="w-12 h-12 rounded-lg cursor-pointer border-2 border-slate-200"
                        />
                      </motion.div>
                      <Input
                        value={settings.secondaryColor}
                        onChange={(e) => handleSettingsChange("secondaryColor", e.target.value)}
                        className="font-mono"
                      />
                    </div>
                  </div>

                  {/* Color Preview */}
                  <div className="md:col-span-2">
                    <Label className="mb-3 block">Önizləmə</Label>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-6 rounded-xl border-2 border-dashed border-slate-200"
                    >
                      <div className="flex items-center gap-4">
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          style={{ backgroundColor: settings.primaryColor }}
                          className="px-6 py-3 rounded-lg text-white font-medium shadow-lg"
                        >
                          Əsas Düymə
                        </motion.div>
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          style={{ backgroundColor: settings.secondaryColor }}
                          className="px-6 py-3 rounded-lg text-white font-medium shadow-lg"
                        >
                          İkinci Düymə
                        </motion.div>
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          style={{
                            background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.secondaryColor})`,
                          }}
                          className="px-6 py-3 rounded-lg text-white font-medium shadow-lg"
                        >
                          Gradient
                        </motion.div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
