'use client'

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { useAuthStore } from "@/stores/auth-store"

const Home = () => {
  const router = useRouter()
  const role = useAuthStore((state) => state.role)
  const isInitialized = useAuthStore((state) => state.isInitialized)

  useEffect(() => {
    if (!isInitialized) {
      return
    }

    if (role === "admin") {
      router.replace("/admin")
    } else if (role === "team") {
      router.replace("/team")
    } else {
      router.replace("/login")
    }
  }, [isInitialized, role, router])

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas">
      <div className="text-center text-sm text-muted-foreground">
        Preparing your workspace…
      </div>
    </main>
  )
}

export default Home
