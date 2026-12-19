import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

type AuthErrorProps = {
  message?: string
  // Kept apart from the message so the text stays put while the box collapses
  isVisible: boolean
}

const AuthError = ({ message, isVisible }: AuthErrorProps) => (
  <div
    role="alert"
    className={cn(
      "grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo motion-reduce:transition-none",
      isVisible ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
    )}
  >
    <div className="overflow-hidden">
      {message ? (
        <p
          aria-hidden={!isVisible}
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-400/25 bg-red-950/70 px-4 py-3 text-sm text-red-200"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {message}
        </p>
      ) : null}
    </div>
  </div>
)

export default AuthError
