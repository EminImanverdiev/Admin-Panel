// Data types for the admin panel

export interface Course {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  color: string
  createdAt: string
}

export interface Video {
  id: string
  title: string
  description: string
  url: string // YouTube or Vimeo URL
  courseId: string
  duration: string
  order: number
  createdAt: string
}

export interface Teacher {
  id: string
  name: string
  email: string
  phone: string
  specialty: string
  avatar?: string
  courseIds: string[] // Courses they teach
  createdAt: string
}

export interface Student {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  enrolledCourseIds: string[] // Enrolled courses
  allowedVideoIds: string[] // Videos they can watch
  createdAt: string
}

export interface Permission {
  id: string
  userId: string
  userType: "teacher" | "student"
  courseId: string
  videoIds: string[] // Specific videos they can access
}

export interface SitePageContent {
  id: string
  pageSlug: "home" | "about" | "contact" | "events"
  title: string
  subtitle?: string
  description?: string
  heroImage?: string
  sections: PageSection[]
  isPublished: boolean
  updatedAt: string
}

export interface PageSection {
  id: string
  type: "hero" | "text" | "features" | "gallery" | "cta" | "team" | "faq"
  title?: string
  content?: string
  items?: SectionItem[]
  order: number
}

export interface SectionItem {
  id: string
  title: string
  description?: string
  icon?: string
  image?: string
  link?: string
}

export interface SiteSettings {
  siteName: string
  siteDescription: string
  contactEmail: string
  contactPhone: string
  address: string
  socialLinks: {
    facebook?: string
    instagram?: string
    linkedin?: string
    youtube?: string
  }
  logo?: string
  primaryColor: string
  secondaryColor: string
}

export interface VideoView {
  id: string
  studentId: string
  videoId: string
  viewCount: number
  lastViewedAt: string
  totalWatchTime: number // saniyə ilə
  completedCount: number // neçə dəfə sona qədər baxıb
}
