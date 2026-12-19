"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Spinner } from "@/components/ui/spinner"
import { logoutAction } from "@/server/auth/actions"
import { useAuthStore, type UserRole } from "@/stores/auth-store"

const ROLE_LABELS: Record<Exclude<UserRole, null>, string> = {
  admin: "Administrator",
  team: "Team Member"
}

const getInitials = (email: string) =>
  email
    .split("@")[0]
    .split(/[.\-_]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

const AccountCard = () => {
  const user = useAuthStore((state) => state.user)
  const role = useAuthStore((state) => state.role)
  const clearAuth = useAuthStore((state) => state.clear)
  const router = useRouter()
  const [isLoggingOut, startLogout] = useTransition()

  const handleLogout = () => {
    startLogout(async () => {
      try {
        await logoutAction()
        clearAuth()
        toast.success("You're logged out")
        router.push("/login")
      } catch (error) {
        console.error("[account-card] logout failed", error)
        toast.error("Couldn't log you out. Please try again.")
      }
    })
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <div className="flex items-center gap-3 p-3">
        <Avatar className="size-9">
          <AvatarFallback className="bg-brand text-xs font-semibold text-brand-foreground">
            {user?.email ? getInitials(user.email) : "?"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 leading-tight">
          <p
            className="truncate text-sm font-medium"
            title={user?.email ?? undefined}
          >
            {user?.email ?? "Guest"}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {role ? ROLE_LABELS[role] : "Not signed in"}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="flex h-9 w-full items-center gap-2.5 border-t px-3.5 text-xs font-medium text-muted-foreground outline-none transition-colors duration-200 hover:bg-foreground/[0.04] hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:opacity-60"
      >
        {isLoggingOut ? (
          <Spinner className="size-3.5" />
        ) : (
          <LogOut aria-hidden="true" className="size-3.5" />
        )}
        {isLoggingOut ? "Logging out…" : "Log out"}
      </button>
    </div>
  )
}

export default AccountCard
