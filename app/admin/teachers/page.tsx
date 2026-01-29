"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, Mail, Phone, UserCheck } from "lucide-react"
import { AdminHeader } from "@/components/admin/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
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
import { Checkbox } from "@/components/ui/checkbox"
import { getTeachers, addTeacher, updateTeacher, deleteTeacher, generateId, getCourses } from "@/lib/storage"
import type { Teacher, Course } from "@/lib/types"

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    specialty: "",
    courseIds: [] as string[],
  })

  useEffect(() => {
    setTeachers(getTeachers())
    setCourses(getCourses())
  }, [])

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", specialty: "", courseIds: [] })
    setEditingTeacher(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingTeacher) {
      const updated: Teacher = { ...editingTeacher, ...formData }
      updateTeacher(updated)
      setTeachers(getTeachers())
    } else {
      const newTeacher: Teacher = {
        id: generateId(),
        ...formData,
        createdAt: new Date().toISOString(),
      }
      addTeacher(newTeacher)
      setTeachers(getTeachers())
    }

    setIsOpen(false)
    resetForm()
  }

  const handleEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher)
    setFormData({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      specialty: teacher.specialty,
      courseIds: teacher.courseIds,
    })
    setIsOpen(true)
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteTeacher(deleteId)
      setTeachers(getTeachers())
      setDeleteId(null)
    }
  }

  const toggleCourse = (courseId: string) => {
    setFormData((prev) => ({
      ...prev,
      courseIds: prev.courseIds.includes(courseId)
        ? prev.courseIds.filter((id) => id !== courseId)
        : [...prev.courseIds, courseId],
    }))
  }

  const getCourseNames = (courseIds: string[]) => {
    return courseIds
      .map((id) => courses.find((c) => c.id === id)?.name)
      .filter(Boolean)
      .join(", ")
  }

  return (
    <div>
      <AdminHeader title="Müəllimlər" subtitle="Müəllimləri idarə edin" />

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
                Yeni Müəllim
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTeacher ? "Müəllimi Redaktə Et" : "Yeni Müəllim Əlavə Et"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Ad Soyad</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Əli Məmmədov"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ali@skillupit.az"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Telefon</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+994 50 123 45 67"
                  />
                </div>
                <div>
                  <Label htmlFor="specialty">İxtisas</Label>
                  <Input
                    id="specialty"
                    value={formData.specialty}
                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    placeholder="Frontend Developer"
                  />
                </div>
                <div>
                  <Label>Dərs keçdiyi kurslar</Label>
                  <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                    {courses.map((course) => (
                      <div key={course.id} className="flex items-center gap-2">
                        <Checkbox
                          id={`course-${course.id}`}
                          checked={formData.courseIds.includes(course.id)}
                          onCheckedChange={() => toggleCourse(course.id)}
                        />
                        <label htmlFor={`course-${course.id}`} className="text-sm text-slate-700 cursor-pointer">
                          {course.name}
                        </label>
                      </div>
                    ))}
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
                    {editingTeacher ? "Yenilə" : "Əlavə Et"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Teachers Grid */}
        {teachers.length === 0 ? (
          <div className="text-center py-12">
            <UserCheck className="mx-auto h-12 w-12 text-slate-300" />
            <p className="mt-4 text-slate-500">Hələ müəllim yoxdur</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teachers.map((teacher) => (
              <div key={teacher.id} className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-semibold">
                      {teacher.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{teacher.name}</h3>
                      <p className="text-sm text-blue-600">{teacher.specialty}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(teacher)}>
                      <Pencil className="h-4 w-4 text-slate-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(teacher.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Mail className="h-4 w-4" />
                    {teacher.email}
                  </div>
                  {teacher.phone && (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Phone className="h-4 w-4" />
                      {teacher.phone}
                    </div>
                  )}
                </div>

                {teacher.courseIds.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs text-slate-400 mb-2">Kurslar:</p>
                    <p className="text-sm text-slate-600">{getCourseNames(teacher.courseIds)}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Müəllimi silmək istəyirsiniz?</AlertDialogTitle>
            <AlertDialogDescription>Bu əməliyyat geri qaytarıla bilməz.</AlertDialogDescription>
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
