"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, Play } from "lucide-react"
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
import { getVideos, addVideo, updateVideo, deleteVideo, generateId, getCourses } from "@/lib/storage"
import type { Video, Course } from "@/lib/types"

function getYouTubeThumbnail(url: string): string {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/)
  if (match) {
    return `https://img.youtube.com/vi/${match[1]}/mqdefault.jpg`
  }
  return "/video-thumbnail.png"
}

export default function VideosPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingVideo, setEditingVideo] = useState<Video | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [filterCourse, setFilterCourse] = useState<string>("all")
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    url: "",
    courseId: "",
    duration: "",
    order: 1,
  })

  useEffect(() => {
    setVideos(getVideos())
    setCourses(getCourses())
  }, [])

  const resetForm = () => {
    setFormData({ title: "", description: "", url: "", courseId: "", duration: "", order: 1 })
    setEditingVideo(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingVideo) {
      const updated: Video = { ...editingVideo, ...formData }
      updateVideo(updated)
      setVideos(getVideos())
    } else {
      const newVideo: Video = {
        id: generateId(),
        ...formData,
        createdAt: new Date().toISOString(),
      }
      addVideo(newVideo)
      setVideos(getVideos())
    }

    setIsOpen(false)
    resetForm()
  }

  const handleEdit = (video: Video) => {
    setEditingVideo(video)
    setFormData({
      title: video.title,
      description: video.description,
      url: video.url,
      courseId: video.courseId,
      duration: video.duration,
      order: video.order,
    })
    setIsOpen(true)
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteVideo(deleteId)
      setVideos(getVideos())
      setDeleteId(null)
    }
  }

  const filteredVideos = filterCourse === "all" ? videos : videos.filter((v) => v.courseId === filterCourse)

  const getCourseName = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId)
    return course ? course.name : "Naməlum"
  }

  return (
    <div>
      <AdminHeader title="Videolar" subtitle="Video dərslərini idarə edin" />

      <div className="p-6">
        {/* Toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Select value={filterCourse} onValueChange={setFilterCourse}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Kursa görə filtr" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Bütün Kurslar</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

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
                Yeni Video
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editingVideo ? "Videonu Redaktə Et" : "Yeni Video Əlavə Et"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Video Adı</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="HTML Əsasları - Giriş"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="url">YouTube/Vimeo Linki</Label>
                  <Input
                    id="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Təsvir</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Bu video haqqında qısa məlumat..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Kurs</Label>
                    <Select value={formData.courseId} onValueChange={(v) => setFormData({ ...formData, courseId: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Kurs seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        {courses.map((course) => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="duration">Müddət</Label>
                    <Input
                      id="duration"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="12:30"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="order">Sıra</Label>
                  <Input
                    id="order"
                    type="number"
                    min={1}
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: Number.parseInt(e.target.value) || 1 })}
                  />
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
                    {editingVideo ? "Yenilə" : "Əlavə Et"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Videos Grid */}
        {filteredVideos.length === 0 ? (
          <div className="text-center py-12">
            <Play className="mx-auto h-12 w-12 text-slate-300" />
            <p className="mt-4 text-slate-500">Hələ video yoxdur</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((video) => (
              <div key={video.id} className="rounded-xl border bg-white overflow-hidden shadow-sm">
                <div className="relative aspect-video bg-slate-100">
                  <img
                    src={getYouTubeThumbnail(video.url) || "/placeholder.svg"}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
                    <a href={video.url} target="_blank" rel="noopener noreferrer">
                      <Button size="icon" className="rounded-full bg-white/90 text-slate-900 hover:bg-white">
                        <Play className="h-5 w-5" />
                      </Button>
                    </a>
                  </div>
                  {video.duration && (
                    <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                      {video.duration}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{video.title}</h3>
                      <p className="text-sm text-slate-500 mt-1">{getCourseName(video.courseId)}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(video)}>
                        <Pencil className="h-4 w-4 text-slate-500" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(video.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                  {video.description && <p className="mt-2 text-sm text-slate-500 line-clamp-2">{video.description}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Videonu silmək istəyirsiniz?</AlertDialogTitle>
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
