"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, Monitor, Server, Palette, Smartphone, Database, Cloud } from "lucide-react"
import { AdminHeader } from "@/components/admin/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { getCourses, addCourse, updateCourse, deleteCourse, generateId, getVideosByCourse } from "@/lib/storage"
import type { Course } from "@/lib/types"

const iconOptions = [
  { value: "Monitor", label: "Frontend", icon: Monitor },
  { value: "Server", label: "Backend", icon: Server },
  { value: "Palette", label: "Design", icon: Palette },
  { value: "Smartphone", label: "Mobile", icon: Smartphone },
  { value: "Database", label: "Database", icon: Database },
  { value: "Cloud", label: "Cloud", icon: Cloud },
]

const colorOptions = [
  { value: "blue", label: "Mavi", class: "bg-blue-500" },
  { value: "green", label: "Yaşıl", class: "bg-green-500" },
  { value: "purple", label: "Bənövşəyi", class: "bg-purple-500" },
  { value: "orange", label: "Narıncı", class: "bg-orange-500" },
  { value: "red", label: "Qırmızı", class: "bg-red-500" },
  { value: "cyan", label: "Cyan", class: "bg-cyan-500" },
]

const getIcon = (iconName: string) => {
  const found = iconOptions.find((i) => i.value === iconName)
  return found ? found.icon : Monitor
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    icon: "Monitor",
    color: "blue",
  })

  useEffect(() => {
    setCourses(getCourses())
  }, [])

  const resetForm = () => {
    setFormData({ name: "", slug: "", description: "", icon: "Monitor", color: "blue" })
    setEditingCourse(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingCourse) {
      const updated: Course = { ...editingCourse, ...formData }
      updateCourse(updated)
      setCourses(getCourses())
    } else {
      const newCourse: Course = {
        id: generateId(),
        ...formData,
        createdAt: new Date().toISOString(),
      }
      addCourse(newCourse)
      setCourses(getCourses())
    }

    setIsOpen(false)
    resetForm()
  }

  const handleEdit = (course: Course) => {
    setEditingCourse(course)
    setFormData({
      name: course.name,
      slug: course.slug,
      description: course.description,
      icon: course.icon,
      color: course.color,
    })
    setIsOpen(true)
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteCourse(deleteId)
      setCourses(getCourses())
      setDeleteId(null)
    }
  }

  return (
    <div>
      <AdminHeader title="Kurslar" subtitle="Təhsil proqramlarını idarə edin" />

      <div className="p-6">
        {/* Add Button */}
        <div className="mb-6 flex justify-end">
          <Dialog
            open={isOpen}
            onOpenChange={(open) => {
              setIsOpen(open)
              if (!open) resetForm()
            }}
          >
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Yeni Kurs
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingCourse ? "Kursu Redaktə Et" : "Yeni Kurs Əlavə Et"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Kurs Adı</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Frontend Development"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="frontend"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Təsvir</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Bu kurs haqqında qısa məlumat..."
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>İkon</Label>
                    <Select value={formData.icon} onValueChange={(v) => setFormData({ ...formData, icon: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {iconOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            <div className="flex items-center gap-2">
                              <opt.icon className="h-4 w-4" />
                              {opt.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Rəng</Label>
                    <Select value={formData.color} onValueChange={(v) => setFormData({ ...formData, color: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {colorOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            <div className="flex items-center gap-2">
                              <div className={`h-4 w-4 rounded ${opt.class}`} />
                              {opt.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsOpen(false)
                      resetForm()
                    }}
                  >
                    Ləğv et
                  </Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    {editingCourse ? "Yenilə" : "Əlavə Et"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Courses Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const Icon = getIcon(course.icon)
            const videoCount = getVideosByCourse(course.id).length

            return (
              <div key={course.id} className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className={`rounded-xl p-3 bg-${course.color}-100`}>
                    <Icon className={`h-6 w-6 text-${course.color}-600`} />
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(course)}>
                      <Pencil className="h-4 w-4 text-slate-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(course.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{course.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{course.description}</p>
                <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
                  <span>{videoCount} video</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs bg-${course.color}-100 text-${course.color}-700`}>
                    {course.slug}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kursu silmək istəyirsiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu əməliyyat geri qaytarıla bilməz. Kurs və ona aid bütün məlumatlar silinəcək.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
