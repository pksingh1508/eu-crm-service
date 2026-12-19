"use client"

import { useState } from "react"
import { Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

import Sidebar, { SidebarBrand } from "./sidebar"

// Small screens have no room for the sidebar, so it opens from a menu button
const MobileHeader = ({ className }: { className?: string }) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header
      className={cn(
        "flex h-14 items-center justify-between border-b bg-sidebar/85 px-4 backdrop-blur-md",
        className
      )}
    >
      <SidebarBrand />
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="-mr-2 size-10"
        onClick={() => setIsOpen(true)}
      >
        <Menu className="!size-5" />
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="left" className="w-72 max-w-[85vw]">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Navigation, theme and account
          </SheetDescription>
          <Sidebar onNavigate={() => setIsOpen(false)} />
        </SheetContent>
      </Sheet>
    </header>
  )
}

export default MobileHeader
