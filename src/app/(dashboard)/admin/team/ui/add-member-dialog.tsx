"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import CopyButton from "@/components/ui/copy-button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog"
import { fieldClassName } from "@/components/ui/field-styles"
import FormError from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import { createTeamMemberAction } from "@/server/team/actions"

type NewAccount = { name: string; email: string; password: string }

const AddMemberForm = ({
  onCreated,
  onCancel,
  isPending,
  startTransition
}: {
  onCreated: (account: NewAccount) => void
  onCancel: () => void
  isPending: boolean
  startTransition: React.TransitionStartFunction
}) => {
  const [error, setError] = useState<string>()
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    setError(undefined)
    startTransition(async () => {
      try {
        const result = await createTeamMemberAction(
          { success: false },
          formData
        )

        if (!result.success) {
          setError(result.error ?? "Something went wrong. Please try again.")
          return
        }

        onCreated({
          name: String(formData.get("fullName")).trim(),
          email: String(formData.get("email")).trim().toLowerCase(),
          password: String(formData.get("password"))
        })
      } catch {
        setError("Couldn't reach the server. Please try again.")
      }
    })
  }

  return (
    <>
      <DialogHeader className="text-left">
        <DialogTitle>Add a team member</DialogTitle>
        <DialogDescription>
          This creates their account. You share the password with them yourself.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} autoComplete="off" className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="member-name">Full name</Label>
          <Input
            id="member-name"
            name="fullName"
            required
            minLength={2}
            maxLength={120}
            placeholder="Jane Smith"
            className={fieldClassName}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="member-email">Email address</Label>
          <Input
            id="member-email"
            name="email"
            type="email"
            required
            placeholder="jane@example.com"
            className={fieldClassName}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="member-password">Password</Label>
          <div className="relative">
            <Input
              id="member-password"
              name="password"
              type={isPasswordVisible ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className={cn(fieldClassName, "pr-11")}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isPasswordVisible ? "Hide password" : "Show password"}
              onClick={() => setIsPasswordVisible(!isPasswordVisible)}
              className="absolute right-1 top-1 size-8 text-muted-foreground hover:text-foreground"
            >
              {isPasswordVisible ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </div>
        <FormError message={error} />
        <DialogFooter className="gap-2 sm:space-x-0">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="bg-brand text-brand-foreground hover:bg-brand/85"
          >
            {isPending ? <Spinner /> : null}
            {isPending ? "Creating…" : "Create account"}
          </Button>
        </DialogFooter>
      </form>
    </>
  )
}

const AccountReady = ({
  account,
  onDone
}: {
  account: NewAccount
  onDone: () => void
}) => (
  <div className="grid gap-5 motion-safe:animate-fade-in">
    <DialogHeader className="text-left">
      <DialogTitle>{account.name} can sign in now</DialogTitle>
      <DialogDescription>
        Copy these and share them safely. The password isn&apos;t shown again.
      </DialogDescription>
    </DialogHeader>
    <dl className="divide-y rounded-lg border bg-muted/30">
      {[
        { label: "Email", value: account.email },
        { label: "Password", value: account.password }
      ].map(({ label, value }) => (
        <div key={label} className="flex items-center gap-3 py-2 pl-4 pr-2">
          <div className="min-w-0 flex-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="break-all text-sm font-medium">{value}</dd>
          </div>
          <CopyButton value={value} label={`Copy ${label.toLowerCase()}`} />
        </div>
      ))}
    </dl>
    <p className="text-sm text-muted-foreground">
      Next, choose a mailbox for them in the list so they can email leads.
    </p>
    <DialogFooter>
      <Button
        type="button"
        onClick={onDone}
        className="bg-brand text-brand-foreground hover:bg-brand/85"
      >
        Done
      </Button>
    </DialogFooter>
  </div>
)

const AddMemberDialog = () => {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [account, setAccount] = useState<NewAccount | null>(null)
  const [isPending, startTransition] = useTransition()

  const changeOpen = (open: boolean) => {
    if (isPending) return
    // Cleared on opening, so the text doesn't change while it fades out
    if (open) setAccount(null)
    setIsOpen(open)
  }

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 rounded-lg bg-brand text-brand-foreground hover:bg-brand/85">
          <UserPlus />
          Add member
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-w-md rounded-xl max-sm:w-[calc(100%-2rem)]"
        // A click next to the dialog would lose the password
        onInteractOutside={(event) => {
          if (account) event.preventDefault()
        }}
      >
        {account ? (
          <AccountReady account={account} onDone={() => changeOpen(false)} />
        ) : (
          <AddMemberForm
            isPending={isPending}
            startTransition={startTransition}
            onCancel={() => changeOpen(false)}
            onCreated={(newAccount) => {
              setAccount(newAccount)
              router.refresh()
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export default AddMemberDialog
