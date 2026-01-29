"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  BarChart3,
  Eye,
  Clock,
  CheckCircle,
  Users,
  VideoIcon,
  TrendingUp,
  Calendar,
  ChevronDown,
  Play,
  User,
} from "lucide-react"
import { AdminHeader } from "@/components/admin/header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { getStudents, getCourses, getVideos, getVideoViews, recordVideoView } from "@/lib/storage"
import type { Student, Course, Video, VideoView } from "@/lib/types"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours}s ${minutes}d ${secs}sn`
  }
  if (minutes > 0) {
    return `${minutes}d ${secs}sn`
  }
  return `${secs}sn`
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("az-AZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function StatisticsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [videos, setVideos] = useState<Video[]>([])
  const [videoViews, setVideoViews] = useState<VideoView[]>([])
  const [selectedStudent, setSelectedStudent] = useState<string>("all")
  const [selectedCourse, setSelectedCourse] = useState<string>("all")
  const [expandedVideos, setExpandedVideos] = useState<string[]>([])

  useEffect(() => {
    setStudents(getStudents())
    setCourses(getCourses())
    setVideos(getVideos())
    setVideoViews(getVideoViews())

    // Demo data əlavə et (əgər boşdursa)
    const existingViews = getVideoViews()
    if (existingViews.length === 0) {
      const demoStudents = getStudents()
      const demoVideos = getVideos()

      if (demoStudents.length > 0 && demoVideos.length > 0) {
        // Random baxış məlumatları yarat
        demoStudents.forEach((student) => {
          demoVideos.slice(0, Math.floor(Math.random() * demoVideos.length) + 1).forEach((video) => {
            const viewCount = Math.floor(Math.random() * 10) + 1
            for (let i = 0; i < viewCount; i++) {
              recordVideoView(student.id, video.id, Math.floor(Math.random() * 1800) + 60, Math.random() > 0.5)
            }
          })
        })
        setVideoViews(getVideoViews())
      }
    }
  }, [])

  const toggleExpandVideo = (videoId: string) => {
    setExpandedVideos((prev) => (prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [...prev, videoId]))
  }

  // Filtrlənmiş videolar
  const filteredVideos = videos.filter((video) => {
    if (selectedCourse !== "all" && video.courseId !== selectedCourse) return false
    return true
  })

  // Tələbəyə görə filtrlənmiş baxışlar
  const filteredViews = videoViews.filter((view) => {
    if (selectedStudent !== "all" && view.studentId !== selectedStudent) return false
    const video = videos.find((v) => v.id === view.videoId)
    if (selectedCourse !== "all" && video?.courseId !== selectedCourse) return false
    return true
  })

  // Statistikalar
  const totalViews = filteredViews.reduce((sum, v) => sum + v.viewCount, 0)
  const totalWatchTime = filteredViews.reduce((sum, v) => sum + v.totalWatchTime, 0)
  const totalCompleted = filteredViews.reduce((sum, v) => sum + v.completedCount, 0)
  const uniqueStudents = new Set(filteredViews.map((v) => v.studentId)).size

  // Video üzrə baxış sayı
  const getVideoStats = (videoId: string) => {
    const views = videoViews.filter((v) => v.videoId === videoId)
    if (selectedStudent !== "all") {
      const studentView = views.find((v) => v.studentId === selectedStudent)
      return {
        totalViews: studentView?.viewCount || 0,
        totalWatchTime: studentView?.totalWatchTime || 0,
        completedCount: studentView?.completedCount || 0,
        studentCount: studentView ? 1 : 0,
        viewers: studentView ? [studentView] : [],
      }
    }
    return {
      totalViews: views.reduce((sum, v) => sum + v.viewCount, 0),
      totalWatchTime: views.reduce((sum, v) => sum + v.totalWatchTime, 0),
      completedCount: views.reduce((sum, v) => sum + v.completedCount, 0),
      studentCount: views.length,
      viewers: views,
    }
  }

  // Tələbə adını al
  const getStudentName = (studentId: string) => {
    return students.find((s) => s.id === studentId)?.name || "Naməlum"
  }

  // Video adını al
  const getVideoTitle = (videoId: string) => {
    return videos.find((v) => v.id === videoId)?.title || "Naməlum"
  }

  // Kurs adını al
  const getCourseName = (courseId: string) => {
    return courses.find((c) => c.id === courseId)?.name || "Naməlum"
  }

  return (
    <div>
      <AdminHeader title="Baxış Statistikası" subtitle="Tələbələrin video baxış məlumatlarını izləyin" />

      <div className="p-6">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
          {/* Filtrlər */}
          <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
            <div className="w-64">
              <label className="text-sm font-medium text-slate-600 mb-2 block">Tələbə</label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Hamısı" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-slate-500" />
                      Bütün tələbələr
                    </div>
                  </SelectItem>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs">
                          {student.name.charAt(0)}
                        </div>
                        {student.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-64">
              <label className="text-sm font-medium text-slate-600 mb-2 block">Kurs</label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Hamısı" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-slate-500" />
                      Bütün kurslar
                    </div>
                  </SelectItem>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: course.color }} />
                        {course.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </motion.div>

          {/* Statistika kartları */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 text-white shadow-lg shadow-blue-500/20"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Eye className="h-5 w-5" />
                </div>
                <TrendingUp className="h-4 w-4 opacity-70" />
              </div>
              <p className="text-3xl font-bold">{totalViews}</p>
              <p className="text-sm text-blue-100">Ümumi baxış</p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-500/20"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Clock className="h-5 w-5" />
                </div>
                <TrendingUp className="h-4 w-4 opacity-70" />
              </div>
              <p className="text-3xl font-bold">{formatDuration(totalWatchTime)}</p>
              <p className="text-sm text-emerald-100">Baxış müddəti</p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              className="bg-gradient-to-br from-violet-500 to-violet-600 rounded-2xl p-5 text-white shadow-lg shadow-violet-500/20"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <CheckCircle className="h-5 w-5" />
                </div>
                <TrendingUp className="h-4 w-4 opacity-70" />
              </div>
              <p className="text-3xl font-bold">{totalCompleted}</p>
              <p className="text-sm text-violet-100">Tamamlanmış</p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-5 text-white shadow-lg shadow-amber-500/20"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Users className="h-5 w-5" />
                </div>
                <TrendingUp className="h-4 w-4 opacity-70" />
              </div>
              <p className="text-3xl font-bold">{uniqueStudents}</p>
              <p className="text-sm text-amber-100">Aktiv tələbə</p>
            </motion.div>
          </motion.div>

          {/* Video siyahısı */}
          <motion.div variants={itemVariants}>
            <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
              <div className="p-5 border-b bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <VideoIcon className="h-5 w-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Video Baxış Məlumatları</h3>
                    <p className="text-sm text-slate-500">Hər videoya kim neçə dəfə baxıb</p>
                  </div>
                </div>
              </div>

              <div className="divide-y">
                {filteredVideos.length === 0 ? (
                  <div className="p-12 text-center">
                    <VideoIcon className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">Video tapılmadı</p>
                  </div>
                ) : (
                  filteredVideos.map((video, index) => {
                    const stats = getVideoStats(video.id)
                    const isExpanded = expandedVideos.includes(video.id)
                    const course = courses.find((c) => c.id === video.courseId)

                    return (
                      <motion.div
                        key={video.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <div
                          className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                          onClick={() => toggleExpandVideo(video.id)}
                        >
                          <div className="flex items-center gap-4">
                            <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                              <ChevronDown className="h-5 w-5 text-slate-400" />
                            </motion.div>

                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                              <Play className="h-5 w-5 text-slate-500" />
                            </div>

                            <div>
                              <p className="font-medium text-slate-900">{video.title}</p>
                              <div className="flex items-center gap-2 mt-1">
                                {course && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                    style={{
                                      backgroundColor: `${course.color}15`,
                                      color: course.color,
                                    }}
                                  >
                                    {course.name}
                                  </Badge>
                                )}
                                <span className="text-xs text-slate-400">{video.duration}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <p className="text-lg font-bold text-blue-600">{stats.totalViews}</p>
                              <p className="text-xs text-slate-500">baxış</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-emerald-600">
                                {formatDuration(stats.totalWatchTime)}
                              </p>
                              <p className="text-xs text-slate-500">müddət</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-violet-600">{stats.completedCount}</p>
                              <p className="text-xs text-slate-500">tamamlanmış</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-amber-600">{stats.studentCount}</p>
                              <p className="text-xs text-slate-500">tələbə</p>
                            </div>
                          </div>
                        </div>

                        {/* Genişlənmiş görünüş - tələbə siyahısı */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden"
                            >
                              <div className="bg-slate-50 p-4 border-t">
                                <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                  <User className="h-4 w-4" />
                                  Bu videoya baxan tələbələr
                                </h4>

                                {stats.viewers.length === 0 ? (
                                  <p className="text-sm text-slate-500 text-center py-4">Hələ heç kim baxmayıb</p>
                                ) : (
                                  <div className="grid gap-2">
                                    {stats.viewers.map((view, vIndex) => (
                                      <motion.div
                                        key={view.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: vIndex * 0.05 }}
                                        className="flex items-center justify-between p-3 bg-white rounded-xl border"
                                      >
                                        <div className="flex items-center gap-3">
                                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-medium text-sm">
                                            {getStudentName(view.studentId).charAt(0)}
                                          </div>
                                          <div>
                                            <p className="font-medium text-slate-900">
                                              {getStudentName(view.studentId)}
                                            </p>
                                            <p className="text-xs text-slate-500 flex items-center gap-1">
                                              <Calendar className="h-3 w-3" />
                                              Son baxış: {formatDate(view.lastViewedAt)}
                                            </p>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                          <motion.div
                                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg"
                                            whileHover={{ scale: 1.05 }}
                                          >
                                            <Eye className="h-4 w-4 text-blue-600" />
                                            <span className="font-bold text-blue-700">{view.viewCount}</span>
                                            <span className="text-xs text-blue-600">dəfə</span>
                                          </motion.div>

                                          <motion.div
                                            className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-lg"
                                            whileHover={{ scale: 1.05 }}
                                          >
                                            <Clock className="h-4 w-4 text-emerald-600" />
                                            <span className="font-bold text-emerald-700">
                                              {formatDuration(view.totalWatchTime)}
                                            </span>
                                          </motion.div>

                                          <motion.div
                                            className="flex items-center gap-2 px-3 py-1.5 bg-violet-50 rounded-lg"
                                            whileHover={{ scale: 1.05 }}
                                          >
                                            <CheckCircle className="h-4 w-4 text-violet-600" />
                                            <span className="font-bold text-violet-700">{view.completedCount}</span>
                                            <span className="text-xs text-violet-600">tamamlanmış</span>
                                          </motion.div>
                                        </div>
                                      </motion.div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )
                  })
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
