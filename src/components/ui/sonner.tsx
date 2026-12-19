"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = (props: ToasterProps) => {
  const { forcedTheme, theme = "system" } = useTheme()

  return (
    <Sonner theme={(forcedTheme ?? theme) as ToasterProps["theme"]} {...props} />
  )
}

export { Toaster }
