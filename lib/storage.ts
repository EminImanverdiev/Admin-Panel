// localStorage helpers for data persistence

import type { Course, Video, Teacher, Student, SiteSettings, SitePageContent, VideoView } from "./types"

const STORAGE_KEYS = {
  courses: "skillup_courses",
  videos: "skillup_videos",
  teachers: "skillup_teachers",
  students: "skillup_students",
  videoViews: "skillup_video_views", // yeni key
}

const SITE_STORAGE_KEYS = {
  settings: "skillup_site_settings",
  pages: "skillup_site_pages",
}

// Default courses
const defaultCourses: Course[] = [
  {
    id: "1",
    name: "Frontend Development",
    slug: "frontend",
    description: "HTML, CSS, JavaScript, React, Next.js",
    icon: "Monitor",
    color: "blue",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Backend Development",
    slug: "backend",
    description: "Node.js, Python, Database, API",
    icon: "Server",
    color: "green",
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    name: "UX/UI Design",
    slug: "ux-ui",
    description: "Figma, Adobe XD, User Research",
    icon: "Palette",
    color: "purple",
    createdAt: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Mobile Development",
    slug: "mobile",
    description: "React Native, Flutter, iOS, Android",
    icon: "Smartphone",
    color: "orange",
    createdAt: new Date().toISOString(),
  },
]

const defaultSiteSettings: SiteSettings = {
  siteName: "SkillUPIT Academy",
  siteDescription: "IT sahəsində karyeranızı bizimlə qurun",
  contactEmail: "info@skillupit.az",
  contactPhone: "+994 50 123 45 67",
  address: "Bakı, Azərbaycan",
  socialLinks: {
    facebook: "https://facebook.com/skillupit",
    instagram: "https://instagram.com/skillupit",
    linkedin: "https://linkedin.com/company/skillupit",
    youtube: "https://youtube.com/@skillupit",
  },
  primaryColor: "#0284c7",
  secondaryColor: "#1d4ed8",
}

const defaultPages: SitePageContent[] = [
  {
    id: "1",
    pageSlug: "home",
    title: "Ana Səhifə",
    subtitle: "IT sahəsində karyeranızı bizimlə qurun",
    description: "Peşəkar müəllimlərdən öyrənin",
    sections: [],
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    pageSlug: "about",
    title: "Haqqımızda",
    subtitle: "Biz kimik?",
    description: "SkillUPIT Academy haqqında məlumat",
    sections: [],
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    pageSlug: "contact",
    title: "Əlaqə",
    subtitle: "Bizimlə əlaqə saxlayın",
    description: "Suallarınız üçün bizimlə əlaqə saxlayın",
    sections: [],
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "4",
    pageSlug: "events",
    title: "Tədbirlər",
    subtitle: "Gələcək tədbirlər",
    description: "Seminarlar, workshoplar və digər tədbirlər",
    sections: [],
    isPublished: true,
    updatedAt: new Date().toISOString(),
  },
]

// Generic CRUD operations
function getData<T>(key: string, defaultData: T[] = []): T[] {
  if (typeof window === "undefined") return defaultData
  const data = localStorage.getItem(key)
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultData))
    return defaultData
  }
  return JSON.parse(data)
}

function setData<T>(key: string, data: T[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(data))
}

// Courses
export const getCourses = (): Course[] => getData(STORAGE_KEYS.courses, defaultCourses)
export const setCourses = (courses: Course[]): void => setData(STORAGE_KEYS.courses, courses)
export const addCourse = (course: Course): void => {
  const courses = getCourses()
  setCourses([...courses, course])
}
export const updateCourse = (course: Course): void => {
  const courses = getCourses()
  setCourses(courses.map((c) => (c.id === course.id ? course : c)))
}
export const deleteCourse = (id: string): void => {
  const courses = getCourses()
  setCourses(courses.filter((c) => c.id !== id))
}

// Videos
export const getVideos = (): Video[] => getData(STORAGE_KEYS.videos, [])
export const setVideos = (videos: Video[]): void => setData(STORAGE_KEYS.videos, videos)
export const addVideo = (video: Video): void => {
  const videos = getVideos()
  setVideos([...videos, video])
}
export const updateVideo = (video: Video): void => {
  const videos = getVideos()
  setVideos(videos.map((v) => (v.id === video.id ? video : v)))
}
export const deleteVideo = (id: string): void => {
  const videos = getVideos()
  setVideos(videos.filter((v) => v.id !== id))
}
export const getVideosByCourse = (courseId: string): Video[] => {
  return getVideos().filter((v) => v.courseId === courseId)
}

// Teachers
export const getTeachers = (): Teacher[] => getData(STORAGE_KEYS.teachers, [])
export const setTeachers = (teachers: Teacher[]): void => setData(STORAGE_KEYS.teachers, teachers)
export const addTeacher = (teacher: Teacher): void => {
  const teachers = getTeachers()
  setTeachers([...teachers, teacher])
}
export const updateTeacher = (teacher: Teacher): void => {
  const teachers = getTeachers()
  setTeachers(teachers.map((t) => (t.id === teacher.id ? teacher : t)))
}
export const deleteTeacher = (id: string): void => {
  const teachers = getTeachers()
  setTeachers(teachers.filter((t) => t.id !== id))
}

// Students
export const getStudents = (): Student[] => getData(STORAGE_KEYS.students, [])
export const setStudents = (students: Student[]): void => setData(STORAGE_KEYS.students, students)
export const addStudent = (student: Student): void => {
  const students = getStudents()
  setStudents([...students, student])
}
export const updateStudent = (student: Student): void => {
  const students = getStudents()
  setStudents(students.map((s) => (s.id === student.id ? student : s)))
}
export const deleteStudent = (id: string): void => {
  const students = getStudents()
  setStudents(students.filter((s) => s.id !== id))
}

// Site Settings
export const getSiteSettings = (): SiteSettings => {
  if (typeof window === "undefined") return defaultSiteSettings
  const data = localStorage.getItem(SITE_STORAGE_KEYS.settings)
  if (!data) {
    localStorage.setItem(SITE_STORAGE_KEYS.settings, JSON.stringify(defaultSiteSettings))
    return defaultSiteSettings
  }
  return JSON.parse(data)
}

export const setSiteSettings = (settings: SiteSettings): void => {
  if (typeof window === "undefined") return
  localStorage.setItem(SITE_STORAGE_KEYS.settings, JSON.stringify(settings))
}

// Site Pages
export const getSitePages = (): SitePageContent[] => {
  if (typeof window === "undefined") return defaultPages
  const data = localStorage.getItem(SITE_STORAGE_KEYS.pages)
  if (!data) {
    localStorage.setItem(SITE_STORAGE_KEYS.pages, JSON.stringify(defaultPages))
    return defaultPages
  }
  return JSON.parse(data)
}

export const setSitePages = (pages: SitePageContent[]): void => {
  if (typeof window === "undefined") return
  localStorage.setItem(SITE_STORAGE_KEYS.pages, JSON.stringify(pages))
}

export const updateSitePage = (page: SitePageContent): void => {
  const pages = getSitePages()
  setSitePages(pages.map((p) => (p.id === page.id ? { ...page, updatedAt: new Date().toISOString() } : p)))
}

export const getVideoViews = (): VideoView[] => getData(STORAGE_KEYS.videoViews, [])
export const setVideoViews = (views: VideoView[]): void => setData(STORAGE_KEYS.videoViews, views)

export const getVideoViewsByStudent = (studentId: string): VideoView[] => {
  return getVideoViews().filter((v) => v.studentId === studentId)
}

export const getVideoViewsByVideo = (videoId: string): VideoView[] => {
  return getVideoViews().filter((v) => v.videoId === videoId)
}

export const getVideoView = (studentId: string, videoId: string): VideoView | undefined => {
  return getVideoViews().find((v) => v.studentId === studentId && v.videoId === videoId)
}

export const recordVideoView = (studentId: string, videoId: string, watchTime = 0, completed = false): void => {
  const views = getVideoViews()
  const existingIndex = views.findIndex((v) => v.studentId === studentId && v.videoId === videoId)

  if (existingIndex >= 0) {
    views[existingIndex] = {
      ...views[existingIndex],
      viewCount: views[existingIndex].viewCount + 1,
      lastViewedAt: new Date().toISOString(),
      totalWatchTime: views[existingIndex].totalWatchTime + watchTime,
      completedCount: completed ? views[existingIndex].completedCount + 1 : views[existingIndex].completedCount,
    }
  } else {
    views.push({
      id: generateId(),
      studentId,
      videoId,
      viewCount: 1,
      lastViewedAt: new Date().toISOString(),
      totalWatchTime: watchTime,
      completedCount: completed ? 1 : 0,
    })
  }

  setVideoViews(views)
}

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}
