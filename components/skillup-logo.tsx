import { cn } from "@/lib/utils"

interface SkillUPITLogoProps {
  className?: string
  size?: "sm" | "md" | "lg" | "xl"
  variant?: "full" | "icon" | "text"
}

export function SkillUPITLogo({ className, size = "md", variant = "full" }: SkillUPITLogoProps) {
  const sizes = {
    sm: { icon: 32, text: "text-lg", subtext: "text-[10px]" },
    md: { icon: 44, text: "text-xl", subtext: "text-xs" },
    lg: { icon: 56, text: "text-2xl", subtext: "text-sm" },
    xl: { icon: 72, text: "text-3xl", subtext: "text-base" },
  }

  const { icon: iconSize, text: textSize, subtext: subtextSize } = sizes[size]

  const LogoIcon = () => (
    <svg viewBox="0 0 100 100" fill="none" style={{ width: iconSize, height: iconSize }} className="flex-shrink-0">
      <defs>
        <linearGradient id="blueGradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Sol şevron - yuxarı */}
      <path d="M15 65 L40 40 L50 40 L25 65 L50 90 L40 90 Z" fill="url(#blueGradient)" />

      {/* Sağ şevron - aşağı */}
      <path d="M50 10 L75 35 L85 35 L60 10 Z M85 35 L60 60 L50 60 L75 35 Z" fill="url(#blueGradient)" />
    </svg>
  )

  if (variant === "icon") {
    return <LogoIcon />
  }

  if (variant === "text") {
    return (
      <span className={cn("font-bold tracking-wide", textSize, className)}>
        <span className="text-sky-500">SKILL</span>
        <span className="text-blue-600">UP</span>
        <span className="text-blue-700">IT</span>
        <span className="text-slate-500">.AZ</span>
      </span>
    )
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <LogoIcon />
      <div className="flex flex-col">
        <span className={cn("font-bold tracking-wide leading-none", textSize)}>
          <span className="text-sky-500">SKILL</span>
          <span className="text-blue-600">UP</span>
          <span className="text-blue-700">IT</span>
        </span>
        <span className={cn("text-slate-500 font-semibold tracking-[0.2em] uppercase", subtextSize)}>Academy</span>
      </div>
    </div>
  )
}

export function getLogoSVG() {
  return `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="blueGradient" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#38BDF8"/>
      <stop offset="100%" stopColor="#1D4ED8"/>
    </linearGradient>
  </defs>
  <path d="M15 65 L40 40 L50 40 L25 65 L50 90 L40 90 Z" fill="url(#blueGradient)"/>
  <path d="M50 10 L75 35 L85 35 L60 10 Z M85 35 L60 60 L50 60 L75 35 Z" fill="url(#blueGradient)"/>
</svg>`
}
