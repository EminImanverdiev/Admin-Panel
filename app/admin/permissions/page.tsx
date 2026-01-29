"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, X, VideoIcon, Users, UserCheck, Shield, ChevronDown, Lock, Unlock } from "lucide-react"
import { AdminHeader } from "@/components/admin/header"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  getStudents,
  getTeachers,
  getCourses,
  getVideos,
  updateStudent,
  updateTeacher,
  getVideosByCourse,
} from "@/lib/storage"
import type { Student, Teacher, Course, VideoType } from "@/lib/types"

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

export default function PermissionsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [videos, setVideos] = useState<VideoType[]>([])
  const [selectedUser, setSelectedUser] = useState<string>("")
  const [userType, setUserType] = useState<"student" | "teacher">("student")
  const [selectedCourse, setSelectedCourse] = useState<string>("")
  const [expandedCourses, setExpandedCourses] = useState<string[]>([])
  const [saveAnimation, setSaveAnimation] = useState<string | null>(null)

  useEffect(() => {
    setStudents(getStudents())
    setTeachers(getTeachers())
    setCourses(getCourses())
    setVideos(getVideos())
  }, [])

  const currentUser =
    userType === "student" ? students.find((s) => s.id === selectedUser) : teachers.find((t) => t.id === selectedUser)

  const courseVideos = selectedCourse ? getVideosByCourse(selectedCourse) : []

  const hasVideoAccess = (videoId: string) => {
    if (!currentUser) return false
    if (userType === "student") {
      return (currentUser as Student).allowedVideoIds.includes(videoId)
    }
    const video = videos.find((v) => v.id === videoId)
    if (!video) return false
    return (currentUser as Teacher).courseIds.includes(video.courseId)
  }

  const toggleVideoAccess = (videoId: string) => {
    if (!currentUser || userType !== "student") return

    setSaveAnimation(videoId)
    setTimeout(() => setSaveAnimation(null), 500)

    const student = currentUser as Student
    const newAllowedIds = student.allowedVideoIds.includes(videoId)
      ? student.allowedVideoIds.filter((id) => id !== videoId)
      : [...student.allowedVideoIds, videoId]

    const updated = { ...student, allowedVideoIds: newAllowedIds }
    updateStudent(updated)
    setStudents(getStudents())
  }

  const toggleAllVideosInCourse = (courseId: string, grant: boolean) => {
    if (!currentUser || userType !== "student") return

    const student = currentUser as Student
    const courseVideoIds = getVideosByCourse(courseId).map((v) => v.id)

    let newAllowedIds: string[]
    if (grant) {
      newAllowedIds = [...new Set([...student.allowedVideoIds, ...courseVideoIds])]
    } else {
      newAllowedIds = student.allowedVideoIds.filter((id) => !courseVideoIds.includes(id))
    }

    const updated = { ...student, allowedVideoIds: newAllowedIds }
    updateStudent(updated)
    setStudents(getStudents())
  }

  const toggleCourseForTeacher = (courseId: string) => {
    if (!currentUser || userType !== "teacher") return

    setSaveAnimation(courseId)
    setTimeout(() => setSaveAnimation(null), 500)

    const teacher = currentUser as Teacher
    const newCourseIds = teacher.courseIds.includes(courseId)
      ? teacher.courseIds.filter((id) => id !== courseId)
      : [...teacher.courseIds, courseId]

    const updated = { ...teacher, courseIds: newCourseIds }
    updateTeacher(updated)
    setTeachers(getTeachers())
  }

  const toggleExpandCourse = (courseId: string) => {
    setExpandedCourses((prev) => (prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]))
  }

  const getVideosCountForCourse = (courseId: string) => {
    return videos.filter((v) => v.courseId === courseId).length
  }

  const getAccessibleVideosCount = (courseId: string) => {
    if (!currentUser || userType !== "student") return 0
    const student = currentUser as Student
    const courseVideoIds = getVideosByCourse(courseId).map((v) => v.id)
    return courseVideoIds.filter((id) => student.allowedVideoIds.includes(id)).length
  }

  return (
    <div>
      <AdminHeader title="İcazələr" subtitle="İstifadəçilərin video icazələrini idarə edin" />

      <div className="p-6">
        <Tabs
          defaultValue="students"
          onValueChange={(v) => {
            setUserType(v as "student" | "teacher")
            setSelectedUser("")
            setSelectedCourse("")
          }}
        >
          <TabsList className="mb-6 p-1 bg-slate-100 rounded-xl">
            <TabsTrigger
              value="students"
              className="gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
            >
              <Users className="h-4 w-4" />
              Tələbələr
            </TabsTrigger>
            <TabsTrigger
              value="teachers"
              className="gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
            >
              <UserCheck className="h-4 w-4" />
              Müəllimlər
            </TabsTrigger>
          </TabsList>

          <TabsContent value="students">
            <motion.div
              className="grid gap-6 lg:grid-cols-12"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* User Selection - Sol Panel */}
              <motion.div variants={itemVariants} className="lg:col-span-3">
                <div className="rounded-2xl border bg-white p-6 shadow-sm sticky top-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 rounded-lg bg-blue-50">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-slate-900">Tələbə Seçin</h3>
                  </div>

                  <Select value={selectedUser} onValueChange={setSelectedUser}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Tələbə seçin..." />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-medium">
                              {student.name.charAt(0)}
                            </div>
                            {student.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <AnimatePresence mode="wait">
                    {currentUser && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4"
                      >
                        <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold">
                              {currentUser.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{currentUser.name}</p>
                              <p className="text-sm text-slate-500">{currentUser.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pt-3 border-t border-blue-100">
                            <Shield className="h-4 w-4 text-blue-600" />
                            <span className="text-sm font-medium text-blue-700">
                              {(currentUser as Student).allowedVideoIds.length} video icazəsi
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Course & Video Permissions - Sağ Panel */}
              <motion.div variants={itemVariants} className="lg:col-span-9">
                <div className="rounded-2xl border bg-white shadow-sm overflow-hidden">
                  <div className="p-6 border-b bg-gradient-to-r from-slate-50 to-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-indigo-50">
                          <VideoIcon className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">Video İcazələri</h3>
                          <p className="text-sm text-slate-500">Kursu genişləndirərək videoları görün</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {!selectedUser ? (
                    <div className="p-12 text-center">
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4"
                      >
                        <Users className="h-8 w-8 text-slate-400" />
                      </motion.div>
                      <p className="text-slate-500 font-medium">Əvvəlcə sol tərəfdən tələbə seçin</p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {courses.map((course, index) => {
                        const isExpanded = expandedCourses.includes(course.id)
                        const courseVideosList = getVideosByCourse(course.id)
                        const accessCount = getAccessibleVideosCount(course.id)
                        const totalCount = courseVideosList.length

                        return (
                          <motion.div
                            key={course.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            {/* Course Header */}
                            <div
                              className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                              onClick={() => toggleExpandCourse(course.id)}
                            >
                              <div className="flex items-center gap-3">
                                <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                  <ChevronDown className="h-5 w-5 text-slate-400" />
                                </motion.div>
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: course.color }} />
                                <span className="font-medium text-slate-900">{course.name}</span>
                                <Badge variant="secondary" className="ml-2">
                                  {totalCount} video
                                </Badge>
                              </div>

                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 text-sm">
                                  <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <motion.div
                                      className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                                      initial={{ width: 0 }}
                                      animate={{ width: totalCount > 0 ? `${(accessCount / totalCount) * 100}%` : 0 }}
                                      transition={{ duration: 0.5, delay: 0.2 }}
                                    />
                                  </div>
                                  <span className="text-slate-500 min-w-[60px]">
                                    {accessCount}/{totalCount}
                                  </span>
                                </div>

                                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => toggleAllVideosInCourse(course.id, true)}
                                    className="h-8 px-2 text-green-600 hover:text-green-700 hover:bg-green-50"
                                  >
                                    <Unlock className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => toggleAllVideosInCourse(course.id, false)}
                                    className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                                  >
                                    <Lock className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>

                            {/* Videos List */}
                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="overflow-hidden"
                                >
                                  <div className="bg-slate-50 p-4 space-y-2">
                                    {courseVideosList.length === 0 ? (
                                      <p className="text-sm text-slate-500 text-center py-4">Bu kursda video yoxdur</p>
                                    ) : (
                                      courseVideosList.map((video, vIndex) => {
                                        const hasAccess = hasVideoAccess(video.id)
                                        return (
                                          <motion.div
                                            key={video.id}
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: vIndex * 0.05 }}
                                            className={`flex items-center gap-3 p-3 rounded-xl bg-white border transition-all cursor-pointer ${
                                              hasAccess
                                                ? "border-green-200 shadow-sm"
                                                : "border-slate-200 hover:border-slate-300"
                                            } ${saveAnimation === video.id ? "ring-2 ring-green-400 ring-opacity-50" : ""}`}
                                            onClick={() => toggleVideoAccess(video.id)}
                                          >
                                            <Checkbox
                                              checked={hasAccess}
                                              onCheckedChange={() => toggleVideoAccess(video.id)}
                                              className="data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                                            />
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                                              <VideoIcon className="h-4 w-4 text-slate-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                              <p className="text-sm font-medium text-slate-900 truncate">
                                                {video.title}
                                              </p>
                                              <p className="text-xs text-slate-500">{video.duration}</p>
                                            </div>
                                            <AnimatePresence mode="wait">
                                              {hasAccess ? (
                                                <motion.div
                                                  key="unlocked"
                                                  initial={{ scale: 0 }}
                                                  animate={{ scale: 1 }}
                                                  exit={{ scale: 0 }}
                                                  className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700"
                                                >
                                                  <Unlock className="h-3 w-3" />
                                                  <span className="text-xs font-medium">Açıq</span>
                                                </motion.div>
                                              ) : (
                                                <motion.div
                                                  key="locked"
                                                  initial={{ scale: 0 }}
                                                  animate={{ scale: 1 }}
                                                  exit={{ scale: 0 }}
                                                  className="flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 text-slate-500"
                                                >
                                                  <Lock className="h-3 w-3" />
                                                  <span className="text-xs font-medium">Bağlı</span>
                                                </motion.div>
                                              )}
                                            </AnimatePresence>
                                          </motion.div>
                                        )
                                      })
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </TabsContent>

          <TabsContent value="teachers">
            <motion.div
              className="grid gap-6 lg:grid-cols-2"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Teacher Selection */}
              <motion.div variants={itemVariants}>
                <div className="rounded-2xl border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 rounded-lg bg-emerald-50">
                      <UserCheck className="h-5 w-5 text-emerald-600" />
                    </div>
                    <h3 className="font-semibold text-slate-900">Müəllim Seçin</h3>
                  </div>

                  <Select value={selectedUser} onValueChange={setSelectedUser}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Müəllim seçin..." />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers.map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-xs font-medium">
                              {teacher.name.charAt(0)}
                            </div>
                            {teacher.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <AnimatePresence mode="wait">
                    {currentUser && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4"
                      >
                        <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-semibold text-lg">
                              {currentUser.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{currentUser.name}</p>
                              <p className="text-sm text-slate-500">{currentUser.email}</p>
                              <Badge className="mt-1 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                {(currentUser as Teacher).specialty}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Course Access */}
              <motion.div variants={itemVariants}>
                <div className="rounded-2xl border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-2 rounded-lg bg-amber-50">
                      <Shield className="h-5 w-5 text-amber-600" />
                    </div>
                    <h3 className="font-semibold text-slate-900">Kurs İcazələri</h3>
                  </div>
                  <p className="text-sm text-slate-500 mb-4 ml-11">
                    Müəllim təyin olunduğu kursların{" "}
                    <span className="font-medium text-amber-600">bütün videolarına</span> icazə alır.
                  </p>

                  {!selectedUser ? (
                    <div className="p-8 text-center">
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-slate-100 mb-3"
                      >
                        <UserCheck className="h-7 w-7 text-slate-400" />
                      </motion.div>
                      <p className="text-slate-500">Əvvəlcə müəllim seçin</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {courses.map((course, index) => {
                        const isAssigned = (currentUser as Teacher).courseIds.includes(course.id)
                        const videoCount = getVideosCountForCourse(course.id)

                        return (
                          <motion.div
                            key={course.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                              isAssigned
                                ? "border-emerald-200 bg-emerald-50/50 shadow-sm"
                                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                            } ${saveAnimation === course.id ? "ring-2 ring-emerald-400 ring-opacity-50" : ""}`}
                            onClick={() => toggleCourseForTeacher(course.id)}
                          >
                            <Checkbox
                              checked={isAssigned}
                              onCheckedChange={() => toggleCourseForTeacher(course.id)}
                              className="data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                            />
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: course.color }} />
                            <div className="flex-1">
                              <p className="font-medium text-slate-900">{course.name}</p>
                              <p className="text-xs text-slate-500">{videoCount} video</p>
                            </div>
                            <AnimatePresence mode="wait">
                              {isAssigned ? (
                                <motion.div
                                  key="assigned"
                                  initial={{ scale: 0, rotate: -180 }}
                                  animate={{ scale: 1, rotate: 0 }}
                                  exit={{ scale: 0, rotate: 180 }}
                                  className="p-1.5 rounded-full bg-emerald-100"
                                >
                                  <Check className="h-4 w-4 text-emerald-600" />
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="not-assigned"
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  exit={{ scale: 0 }}
                                  className="p-1.5 rounded-full bg-slate-100"
                                >
                                  <X className="h-4 w-4 text-slate-400" />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
