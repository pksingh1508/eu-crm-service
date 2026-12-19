"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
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
    <div className="flex items-center gap-2.5 rounded-lg py-1.5 pl-2">
      <Avatar className="size-8">
        <AvatarFallback className="bg-brand text-[11px] font-semibold text-brand-foreground">
          {user?.email ? getInitials(user.email) : "?"}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 leading-tight">
        <p
          className="truncate text-[13px] font-medium"
          title={user?.email ?? undefined}
        >
          {user?.email ?? "Guest"}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {role ? ROLE_LABELS[role] : "Not signed in"}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleLogout}
        disabled={isLoggingOut}
        title="Log out"
        aria-label={isLoggingOut ? "Logging out" : "Log out"}
        className="shrink-0 text-muted-foreground hover:text-foreground"
      >
        {isLoggingOut ? <Spinner /> : <LogOut />}
      </Button>
    </div>
  )
}

export default AccountCard
