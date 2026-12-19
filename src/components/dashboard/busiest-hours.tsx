"use client"

import { useState, useSyncExternalStore } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn, formatNumber } from "@/lib/utils"
import type { HourCount } from "@/server/lib/dashboard"

import { DashboardPanel } from "./dashboard-panel"

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
]
// Every column covers 3 hours
const BLOCK_HOURS = 3
const BLOCKS = Array.from({ length: 24 / BLOCK_HOURS }, (_, index) => index)

const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}:00`
const formatBlock = (block: number) =>
  `${formatHour(block * BLOCK_HOURS)}–${formatHour((block + 1) * BLOCK_HOURS)}`
const formatLeads = (count: number) =>
  `${formatNumber(count)} ${count === 1 ? "lead" : "leads"}`

const subscribe = () => () => {}

// Counts per day of the week and part of the day, in the viewer's own time
const toGrid = (hours: HourCount[]) => {
  const grid = DAYS.map(() => BLOCKS.map(() => 0))

  hours.forEach(([hour, count]) => {
    const date = new Date(hour * 3_600_000)
    const weekday = (date.getDay() + 6) % 7
    grid[weekday][Math.floor(date.getHours() / BLOCK_HOURS)] += count
  })

  return grid
}

type Cell = { day: number; block: number }

const getBusiest = (grid: number[][]): Cell | null => {
  let busiest: Cell | null = null
  let most = 0

  grid.forEach((blocks, day) =>
    blocks.forEach((count, block) => {
      if (count > most) {
        most = count
        busiest = { day, block }
      }
    })
  )

  return busiest
}

export const BusiestHours = ({
  hours,
  days,
  className
}: {
  hours: HourCount[]
  days: number
  className?: string
}) => {
  const [hovered, setHovered] = useState<Cell | null>(null)
  // The server doesn't know the viewer's time zone
  const isInBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const grid = toGrid(isInBrowser ? hours : [])
  const busiest = getBusiest(grid)
  const most = busiest ? grid[busiest.day][busiest.block] : 0

  return (
    <DashboardPanel
      title="Busiest hours"
      description={`When leads came in, last ${days} days, your time`}
      className={className}
    >
      <div className="flex flex-1 flex-col p-5">
        <p className="min-h-5 text-sm text-muted-foreground">
          {hovered ? (
            <>
              <span className="font-medium text-foreground">
                {formatLeads(grid[hovered.day][hovered.block])}
              </span>{" "}
              · {DAYS[hovered.day]} {formatBlock(hovered.block)}
            </>
          ) : busiest ? (
            <>
              Most on{" "}
              <span className="font-medium text-foreground">
                {DAYS[busiest.day]}s, {formatBlock(busiest.block)}
              </span>
            </>
          ) : isInBrowser ? (
            "No leads in this period"
          ) : null}
        </p>

        <table
          className="mt-4 w-full flex-1 table-fixed border-separate border-spacing-[3px]"
          onPointerLeave={() => setHovered(null)}
        >
          <caption className="sr-only">
            New leads per day of the week and time of day
          </caption>
          <tbody>
            {grid.map((blocks, day) => (
              <tr key={DAYS[day]}>
                <th
                  scope="row"
                  className="w-9 text-left text-xs font-normal text-muted-foreground"
                >
                  <span aria-hidden="true">{DAYS[day].slice(0, 3)}</span>
                  <span className="sr-only">{DAYS[day]}</span>
                </th>
                {blocks.map((count, block) => (
                  <td
                    key={block}
                    onPointerEnter={() => setHovered({ day, block })}
                    className={cn(
                      "h-8 rounded-[5px] bg-muted p-0 ring-foreground/40 transition-shadow duration-150",
                      hovered?.day === day && hovered.block === block && "ring-2"
                    )}
                    style={
                      count > 0
                        ? {
                            // One color, stronger for more leads
                            backgroundColor: `color-mix(in oklab, var(--brand) ${Math.round(
                              20 + (count / most) * 80
                            )}%, var(--muted))`
                          }
                        : undefined
                    }
                  >
                    <span className="sr-only">
                      {formatBlock(block)}: {formatLeads(count)}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot aria-hidden="true">
            <tr className="text-[11px] text-muted-foreground">
              <td />
              {BLOCKS.map((block) => (
                <td key={block} className="pt-1">
                  {block % 2 === 0 ? formatHour(block * BLOCK_HOURS) : null}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </DashboardPanel>
  )
}

export const BusiestHoursSkeleton = ({ className }: { className?: string }) => (
  <DashboardPanel
    title="Busiest hours"
    description="When leads came in, your time"
    className={className}
  >
    <div className="flex flex-1 flex-col p-5">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="mt-5 min-h-64 flex-1" />
    </div>
  </DashboardPanel>
)
