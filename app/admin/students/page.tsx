"use client"

import type React from "react"
import { Suspense, useEffect, useState } from "react"
import { Plus, Pencil, Trash2, Mail, Phone, Users, Search } from "lucide-react"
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
import { getStudents, addStudent, updateStudent, deleteStudent, generateId, getCourses } from "@/lib/storage"
import type { Student, Course } from "@/lib/types"

function StudentsContent() {
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    enrolledCourseIds: [] as string[],
    allowedVideoIds: [] as string[],
  })

  useEffect(() => {
    setStudents(getStudents())
    setCourses(getCourses())
  }, [])

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", enrolledCourseIds: [], allowedVideoIds: [] })
    setEditingStudent(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingStudent) {
      const updated: Student = { ...editingStudent, ...formData }
      updateStudent(updated)
      setStudents(getStudents())
    } else {
      const newStudent: Student = {
        id: generateId(),
        ...formData,
        createdAt: new Date().toISOString(),
      }
      addStudent(newStudent)
      setStudents(getStudents())
    }

    setIsOpen(false)
    resetForm()
  }

  const handleEdit = (student: Student) => {
    setEditingStudent(student)
    setFormData({
      name: student.name,
      email: student.email,
      phone: student.phone,
      enrolledCourseIds: student.enrolledCourseIds,
      allowedVideoIds: student.allowedVideoIds,
    })
    setIsOpen(true)
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteStudent(deleteId)
      setStudents(getStudents())
      setDeleteId(null)
    }
  }

  const toggleCourse = (courseId: string) => {
    setFormData((prev) => ({
      ...prev,
      enrolledCourseIds: prev.enrolledCourseIds.includes(courseId)
        ? prev.enrolledCourseIds.filter((id) => id !== courseId)
        : [...prev.enrolledCourseIds, courseId],
    }))
  }

  const getCourseNames = (courseIds: string[]) => {
    return courseIds
      .map((id) => courses.find((c) => c.id === id)?.name)
      .filter(Boolean)
      .join(", ")
  }

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <>
      <div className="p-6">
        {/* Toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Tələbə axtar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 pl-9"
            />
          </div>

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
                Yeni Tələbə
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingStudent ? "Tələbəni Redaktə Et" : "Yeni Tələbə Əlavə Et"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Ad Soyad</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nicat Həsənov"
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
                    placeholder="nicat@gmail.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Telefon</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+994 55 123 45 67"
                  />
                </div>
                <div>
                  <Label>Qeydiyyatlı kurslar</Label>
                  <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                    {courses.map((course) => (
                      <div key={course.id} className="flex items-center gap-2">
                        <Checkbox
                          id={`enroll-${course.id}`}
                          checked={formData.enrolledCourseIds.includes(course.id)}
                          onCheckedChange={() => toggleCourse(course.id)}
                        />
                        <label htmlFor={`enroll-${course.id}`} className="text-sm text-slate-700 cursor-pointer">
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
                    {editingStudent ? "Yenilə" : "Əlavə Et"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Students Table */}
        {filteredStudents.length === 0 ? (
          <div className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-slate-300" />
            <p className="mt-4 text-slate-500">{searchQuery ? "Tələbə tapılmadı" : "Hələ tələbə yoxdur"}</p>
          </div>
        ) : (
          <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Tələbə</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Əlaqə</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Kurslar</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-900">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-semibold">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{student.name}</p>
                          <p className="text-sm text-slate-500">ID: {student.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail className="h-3.5 w-3.5" />
                          {student.email}
                        </div>
                        {student.phone && (
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Phone className="h-3.5 w-3.5" />
                            {student.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {student.enrolledCourseIds.length > 0 ? (
                        <span className="text-sm text-slate-600">{getCourseNames(student.enrolledCourseIds)}</span>
                      ) : (
                        <span className="text-sm text-slate-400">Kurs yoxdur</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(student)}>
                          <Pencil className="h-4 w-4 text-slate-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(student.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tələbəni silmək istəyirsiniz?</AlertDialogTitle>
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
    </>
  )
}

export default function StudentsPage() {
  return (
    <div>
      <AdminHeader title="Tələbələr" subtitle="Tələbələri idarə edin" />
      <Suspense fallback={null}>
        <StudentsContent />
      </Suspense>
    </div>
  )
}
