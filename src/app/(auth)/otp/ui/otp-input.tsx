"use client"

import { useState, type Ref } from "react"

import { cn } from "@/lib/utils"

export const OTP_LENGTH = 6

type OtpInputProps = {
  ref?: Ref<HTMLInputElement>
  id: string
  name: string
  value: string
  onValueChange: (value: string) => void
  readOnly?: boolean
}

// One real, invisible input stretched over six drawn boxes. Paste, backspace,
// one-time-code autofill and screen readers then all work as in a normal field.
const OtpInput = ({
  ref,
  id,
  name,
  value,
  onValueChange,
  readOnly
}: OtpInputProps) => {
  const [isFocused, setIsFocused] = useState(false)
  const activeIndex = Math.min(value.length, OTP_LENGTH - 1)

  return (
    <div className="relative">
      <div aria-hidden className="grid grid-cols-6 gap-2 sm:gap-2.5">
        {Array.from({ length: OTP_LENGTH }, (_, index) => {
          const digit = value[index]
          const isActive = isFocused && !readOnly && index === activeIndex

          return (
            <div
              key={index}
              className={cn(
                "grid h-14 place-items-center rounded-xl border border-white/12 bg-white/[0.06] text-xl font-semibold tabular-nums backdrop-blur-md transition-[border-color,background-color,box-shadow,opacity] duration-300",
                digit && "border-white/30 bg-white/[0.09]",
                isActive &&
                  "border-[#facc05]/70 bg-white/[0.08] ring-4 ring-[#facc05]/15",
                readOnly && "opacity-60"
              )}
            >
              {digit ? (
                <span className="animate-digit-in motion-reduce:animate-none">
                  {digit}
                </span>
              ) : isActive ? (
                <span className="h-6 w-px animate-caret bg-[#facc05] motion-reduce:animate-none" />
              ) : null}
            </div>
          )
        })}
      </div>

      <input
        ref={ref}
        id={id}
        name={name}
        // No maxLength: it would cut a pasted "123 456" before the space is removed
        pattern={`[0-9]{${OTP_LENGTH}}`}
        title={`${OTP_LENGTH}-digit passcode`}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        required
        readOnly={readOnly}
        value={value}
        onChange={(event) =>
          onValueChange(event.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))
        }
        // The boxes can't show a caret in the middle, so it always stays at the end
        onSelect={(event) => {
          const { value: text, selectionStart } = event.currentTarget
          if (selectionStart !== text.length) {
            event.currentTarget.setSelectionRange(text.length, text.length)
          }
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="absolute inset-0 size-full cursor-text text-base opacity-0 outline-none"
      />
    </div>
  )
}

export default OtpInput
