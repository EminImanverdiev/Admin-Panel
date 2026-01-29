"use client"

import { useEffect, useState } from "react"
import { GraduationCap, Video, Users, UserCheck } from "lucide-react"
import { AdminHeader } from "@/components/admin/header"
import { StatsCard } from "@/components/admin/stats-card"
import { getCourses, getVideos, getTeachers, getStudents } from "@/lib/storage"
import type { Course, Student } from "@/lib/types"

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    courses: 0,
    videos: 0,
    teachers: 0,
    students: 0,
  })
  const [recentStudents, setRecentStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])

  useEffect(() => {
    const coursesData = getCourses()
    const videosData = getVideos()
    const teachersData = getTeachers()
    const studentsData = getStudents()

    setStats({
      courses: coursesData.length,
      videos: videosData.length,
      teachers: teachersData.length,
      students: studentsData.length,
    })

    setRecentStudents(studentsData.slice(-5).reverse())
    setCourses(coursesData)
  }, [])

  return (
    <div>
      <AdminHeader title="Dashboard" subtitle="SkillUPIT Academy Admin Paneli" />

      <div className="p-6">
        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Kurslar"
            value={stats.courses}
            icon={GraduationCap}
            color="blue"
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard
            title="Videolar"
            value={stats.videos}
            icon={Video}
            color="green"
            trend={{ value: 8, isPositive: true }}
          />
          <StatsCard title="Müəllimlər" value={stats.teachers} icon={UserCheck} color="purple" />
          <StatsCard
            title="Tələbələr"
            value={stats.students}
            icon={Users}
            color="orange"
            trend={{ value: 24, isPositive: true }}
          />
        </div>

        {/* Content Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Courses Overview */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Kurslar</h2>
            <p className="text-sm text-slate-500">Mövcud təhsil proqramları</p>

            <div className="mt-4 space-y-3">
              {courses.map((course) => (
                <div key={course.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-lg p-2 bg-${course.color}-100`}>
                      <GraduationCap className={`h-5 w-5 text-${course.color}-600`} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{course.name}</p>
                      <p className="text-sm text-slate-500">{course.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Students */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Son Tələbələr</h2>
            <p className="text-sm text-slate-500">Yeni qeydiyyatdan keçənlər</p>

            <div className="mt-4 space-y-3">
              {recentStudents.length === 0 ? (
                <p className="text-center text-slate-500 py-8">Hələ tələbə yoxdur</p>
              ) : (
                recentStudents.map((student) => (
                  <div key={student.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="font-medium text-blue-600">{student.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{student.name}</p>
                        <p className="text-sm text-slate-500">{student.email}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
