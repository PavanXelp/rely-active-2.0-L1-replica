import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarIcon, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card } from '@/components/ui/card'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useMedications } from '@/hooks/useMedications'
import type { MedicationDoseTab } from '@/lib/types/medication'
import { formatDateLabel, todayYmd, ymdToDate } from './bookingFormat'
import { EmptyState } from './EmptyState'
import { MedicationCard } from './MedicationCard'

const PAGE_SIZE = 10
const NO_SUBJECT = { isHospitalized: false, mccdConfirmed: false, isDeceased: false }

function subTabClass(active: boolean): string {
  return `flex-1 px-2.5 py-2 rounded-2xl text-[11px] font-bold transition-all cursor-pointer ${
    active
      ? 'bg-teal-600 text-white shadow-md'
      : 'bg-white dark:bg-slate-900 border border-border text-muted-foreground'
  }`
}

export function MedicationTab() {
  const [searchParams, setSearchParams] = useSearchParams()
  const subTab: MedicationDoseTab = searchParams.get('sub') === 'overdue' ? 'overdue' : 'current'
  const [selectedDate, setSelectedDate] = useState<string>(() => todayYmd())
  const [overdueDate, setOverdueDate] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [calendarOpen, setCalendarOpen] = useState(false)

  // Current always shows one day (today by default). Overdue lists everything overdue unless a day is picked.
  const date = subTab === 'current' ? selectedDate : (overdueDate ?? undefined)
  const { data, isLoading, isError, isFetching } = useMedications({
    tab: subTab,
    page,
    limit: PAGE_SIZE,
    ...(date ? { date } : {}),
  })

  const changeSubTab = (tab: MedicationDoseTab) => {
    setSearchParams({ tab: 'medication', sub: tab }, { replace: true })
    setPage(1)
  }
  const changeDate = (ymd: string | null) => {
    if (subTab === 'current') setSelectedDate(ymd ?? todayYmd())
    else setOverdueDate(ymd)
    setPage(1)
  }

  const records = data?.records ?? []
  const pagination = data?.pagination
  const subject = data?.status ?? NO_SUBJECT
  const pickedLabel = date ? formatDateLabel(date) : 'All dates'

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button type="button" onClick={() => changeSubTab('current')} className={subTabClass(subTab === 'current')}>
          Current
        </button>
        <button type="button" onClick={() => changeSubTab('overdue')} className={subTabClass(subTab === 'overdue')}>
          Overdue
        </button>
      </div>

      <div className="flex items-center gap-2">
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger
            render={<Button variant="outline" className="flex-1 justify-start rounded-2xl text-[11px] font-bold h-9" />}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            {pickedLabel}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date ? ymdToDate(date) : undefined}
              onSelect={(d) => {
                if (!d) return
                changeDate(todayYmd(d))
                setCalendarOpen(false)
              }}
              disabled={subTab === 'overdue' ? { after: new Date() } : undefined}
            />
          </PopoverContent>
        </Popover>
        {(subTab === 'current' ? selectedDate !== todayYmd() : overdueDate !== null) && (
          <Button
            variant="ghost"
            className="h-9 rounded-2xl text-[11px] font-bold"
            onClick={() => changeDate(subTab === 'current' ? todayYmd() : null)}
          >
            {subTab === 'current' ? 'Today' : 'Clear'}
          </Button>
        )}
        {isFetching && !isLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>

      {isLoading ? (
        <Card className="rounded-3xl border border-border/60 p-8 text-center text-muted-foreground">
          <p className="text-xs font-semibold">Loading...</p>
        </Card>
      ) : isError ? (
        <EmptyState title="Could not load medication" description="Please try again in a moment." />
      ) : records.length === 0 ? (
        <EmptyState
          title={subTab === 'overdue' ? 'No overdue medication' : 'No medication for this day'}
          description={
            subTab === 'overdue' ? 'All doses are up to date.' : 'There are no doses scheduled on the selected date.'
          }
        />
      ) : (
        <div className="space-y-2.5">
          {records.map((group) => (
            <MedicationCard
              key={`${group.kind}:${group.medicationId}`}
              group={group}
              subject={subject}
              overdue={subTab === 'overdue'}
            />
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                text="Prev"
                href="#"
                aria-disabled={pagination.page <= 1}
                className={pagination.page <= 1 ? 'pointer-events-none opacity-50' : ''}
                onClick={(e) => {
                  e.preventDefault()
                  setPage(pagination.page - 1)
                }}
              />
            </PaginationItem>
            <PaginationItem>
              <span className="px-2 text-[11px] font-bold text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                text="Next"
                href="#"
                aria-disabled={pagination.page >= pagination.totalPages}
                className={pagination.page >= pagination.totalPages ? 'pointer-events-none opacity-50' : ''}
                onClick={(e) => {
                  e.preventDefault()
                  setPage(pagination.page + 1)
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}
