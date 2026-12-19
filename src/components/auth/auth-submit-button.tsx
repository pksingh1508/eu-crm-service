import { ArrowRight, LoaderCircle } from "lucide-react"

type AuthSubmitButtonProps = {
  isBusy: boolean
  busyLabel: string
  children: React.ReactNode
}

const AuthSubmitButton = ({
  isBusy,
  busyLabel,
  children
}: AuthSubmitButtonProps) => (
  <button
    type="submit"
    disabled={isBusy}
    className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#facc05] text-sm font-semibold text-black outline-none transition-[background-color,box-shadow,scale,opacity] duration-300 hover:bg-[#ffd93b] hover:shadow-[0_8px_40px_-8px_rgba(250,204,5,0.55)] focus-visible:ring-4 focus-visible:ring-[#facc05]/35 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-80"
  >
    {isBusy ? (
      <>
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
        {busyLabel}
      </>
    ) : (
      <>
        {children}
        <ArrowRight
          className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
          aria-hidden
        />
      </>
    )}
  </button>
)

export default AuthSubmitButton
