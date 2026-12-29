import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Utensils,
  Ticket,
  ShieldCheck,
  User,
  ChevronRight,
  Sparkles,
  Calendar,
  CalendarDays,
  Clock,
  QrCode,
  CheckCircle2,
  Wrench,
  Stethoscope,
  ReceiptIndianRupee,
  Siren,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { flatNumberOf, useAuthStore } from '@/lib/stores/auth-store'
import AdCarousel from '@/components/feedback/AdCarousel'
import { PausedServicesCard } from '@/components/serviceStatus/PausedServicesCard'
import { PausedTag } from '@/components/serviceStatus/PausedTag'
import { useServiceStatus } from '@/hooks/useServiceStatus'
import { apiClient } from '@/lib/api/client'
import { ENDPOINTS } from '@/lib/api/endpoints'
import type { ResidentTicket } from '@/pages/Tickets'
import { statusLabel } from '@/pages/Tickets/ticketText'

export default function Dashboard() {
  const resident = useAuthStore((state) => state.resident)
  const navigate = useNavigate()
  const { myPaused } = useServiceStatus()

  const token = useAuthStore((state) => state.token)
  const tickets = useQuery({
    // Keyed by the token so the next person to sign in never sees this one's tickets.
    queryKey: ['tickets', token],
    queryFn: async () => (await apiClient.get<{ data: ResidentTicket[] }>(ENDPOINTS.tickets.list)).data.data,
    enabled: !!token,
    refetchOnMount: 'always',
  })
  // Newest first, as the server sends them.
  const activeTickets = tickets.data?.filter((t) => t.status !== 'CLOSED')
  const latestTicket = activeTickets?.[0]

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="space-y-5 pb-8 select-none font-sans">
      {/* Property advertisements */}
      <AdCarousel />

      <PausedServicesCard />

      {/* Medical emergency: one tap to the request screen */}
      <button
        type="button"
        onClick={() => navigate('/medical-emergency')}
        className="flex w-full items-center gap-3 rounded-3xl bg-gradient-to-r from-rose-600 to-red-700 p-4 text-left text-white shadow-lg shadow-rose-600/20"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20">
          <Siren className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black">Medical emergency</span>
          <span className="block text-[11px] text-rose-100">Get the on-duty doctor or nurse to you now</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0" />
      </button>

      {/* Top Welcome Header Banner */}
      <div className="bg-gradient-to-r from-[#005390] via-blue-700 to-indigo-800 text-white p-5 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center justify-between">
            <Badge className="bg-white/20 text-white border-none px-2.5 py-0.5 text-[10px] font-bold backdrop-blur">
              <ShieldCheck className="w-3 h-3 mr-1 text-emerald-300" /> Resident Portal
            </Badge>
            <span className="text-[10px] font-bold text-blue-100 flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full">
              <Calendar className="w-3 h-3 text-amber-300" /> {todayFormatted}
            </span>
          </div>

          <div>
            <h2 className="text-xl font-black tracking-tight">Welcome back, {resident?.firstName || 'Resident'}! 👋</h2>
            <p className="text-xs text-blue-100 mt-0.5">
              {flatNumberOf(resident) && `Unit ${flatNumberOf(resident)} • `}Rely Active Community Companion
            </p>
          </div>
        </div>
      </div>

      {/* Main Service Cards Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-black text-gray-900 dark:text-gray-100 uppercase tracking-wider">
            Quick Access Services
          </h3>
          <span className="text-[10px] font-bold text-muted-foreground">6 Core Modules</span>
        </div>

        {/* 1. Food & Beverage (FnB) Card */}
        <Card
          onClick={() => navigate('/fnb')}
          className="rounded-3xl border-2 border-blue-500/20 bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 shadow-md hover:shadow-xl hover:border-[#005390] transition-all cursor-pointer overflow-hidden group"
        >
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#005390] text-white flex items-center justify-center shadow-md shadow-blue-500/30 group-hover:scale-105 transition-transform shrink-0">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-[#005390] transition-colors">
                      Food & Beverage (FnB)
                    </h4>
                    {myPaused('FOOD_PACKAGE', 'FOOD_ORDER').length > 0 && <PausedTag />}
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  </div>
                  <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                    Today's breakfast, lunch, snacks & dinner menu
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#005390] group-hover:translate-x-1 transition-all" />
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[
                { slot: 'Breakfast', time: '08:00 AM' },
                { slot: 'Lunch', time: '01:00 PM' },
                { slot: 'Snacks', time: '05:00 PM' },
                { slot: 'Dinner', time: '08:00 PM' },
              ].map((item) => (
                <div
                  key={item.slot}
                  className="bg-white/80 dark:bg-slate-800/80 backdrop-blur rounded-xl p-1.5 text-center border border-gray-100 dark:border-slate-700"
                >
                  <span className="text-[9px] font-extrabold text-gray-900 dark:text-gray-100 block">{item.slot}</span>
                  <span className="text-[8px] text-muted-foreground font-semibold flex items-center justify-center gap-0.5 mt-0.5">
                    <Clock className="w-2 h-2 text-blue-500" />
                    {item.time}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 2. Tickets (Helpdesk & Maintenance) Card */}
        <Card
          onClick={() => navigate('/tickets')}
          className="rounded-3xl border border-amber-200 dark:border-amber-900/40 bg-gradient-to-br from-amber-50/60 via-white to-orange-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 shadow-sm hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group"
        >
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform shrink-0">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-amber-600 transition-colors">
                      Tickets & Maintenance
                    </h4>
                    {!!activeTickets?.length && (
                      <Badge className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-none text-[9px] font-extrabold">
                        {activeTickets.length} Active
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                    Raise support tickets, plumbing, & electric issues
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
            </div>

            {latestTicket ? (
              <div className="bg-white/90 dark:bg-slate-800/90 rounded-xl p-2.5 flex items-center justify-between border border-amber-100 dark:border-amber-900/30 text-xs">
                <div className="flex items-center gap-2">
                  <Wrench className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-bold text-gray-800 dark:text-gray-200 truncate max-w-[180px]">
                    {latestTicket.title}
                  </span>
                </div>
                <Badge variant="outline" className="text-[9px] font-bold text-amber-600 border-amber-300">
                  {statusLabel(latestTicket.status)}
                </Badge>
              </div>
            ) : (
              !tickets.isPending && (
                <p className="text-[11px] font-medium text-muted-foreground">
                  {activeTickets ? 'No active tickets' : 'Could not load your tickets'}
                </p>
              )
            )}
          </CardContent>
        </Card>

        {/* 3. Gate & Security Card */}
        <Card
          onClick={() => navigate('/gate')}
          className="rounded-3xl border border-emerald-200 dark:border-emerald-900/40 bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 shadow-sm hover:shadow-md hover:border-emerald-400 transition-all cursor-pointer group"
        >
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                      Gate & Security
                    </h4>
                    <span className="text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                      Protected
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                    Pre-approve guests, delivery passes & entry logs
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
            </div>

            <div className="bg-white/90 dark:bg-slate-800/90 rounded-xl p-2.5 flex items-center justify-between border border-emerald-100 dark:border-emerald-900/30 text-xs">
              <div className="flex items-center gap-2">
                <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-bold text-gray-800 dark:text-gray-200">Pre-Approve Visitor</span>
              </div>
              <span className="text-[9px] font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Gateway
              </span>
            </div>
          </CardContent>
        </Card>

        {/* 4. Events Card */}
        <Card
          onClick={() => navigate('/events')}
          className="rounded-3xl border border-rose-200 dark:border-rose-900/40 bg-gradient-to-br from-rose-50/60 via-white to-pink-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 shadow-sm hover:shadow-md hover:border-rose-400 transition-all cursor-pointer group"
        >
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-rose-500/20 group-hover:scale-105 transition-transform shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-rose-600 transition-colors">
                      Events
                    </h4>
                    {myPaused('EVENT_REGISTRATION').length > 0 && <PausedTag />}
                    <Badge className="bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border-none text-[9px] font-extrabold">
                      2 Upcoming
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                    Celebrations, today&apos;s schedule &amp; venue booking
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-rose-600 group-hover:translate-x-1 transition-all" />
            </div>

            <div className="bg-white/90 dark:bg-slate-800/90 rounded-xl p-2.5 flex items-center justify-between border border-rose-100 dark:border-rose-900/30 text-xs">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-3.5 h-3.5 text-rose-500" />
                <span className="font-bold text-gray-800 dark:text-gray-200 truncate max-w-[180px]">
                  Diwali Celebration
                </span>
              </div>
              <Badge variant="outline" className="text-[9px] font-bold text-rose-600 border-rose-300">
                Oct 22
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* 5. Medical Card */}
        <Card
          onClick={() => navigate('/medical')}
          className="rounded-3xl border border-teal-200 dark:border-teal-900/40 bg-gradient-to-br from-teal-50/60 via-white to-cyan-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 shadow-sm hover:shadow-md hover:border-teal-400 transition-all cursor-pointer group"
        >
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-500 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform shrink-0">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-teal-600 transition-colors">
                      Medical
                    </h4>
                    {myPaused('DOCTOR_APPOINTMENT', 'MEDICATION', 'INSULIN', 'CARE_PACKAGE', 'CARE_TASK').length >
                      0 && <PausedTag />}
                    <Badge className="bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border-none text-[9px] font-extrabold">
                      Appointments
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                    In-house &amp; visiting doctors for you &amp; family
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/90 dark:bg-slate-800/90 rounded-xl p-2.5 flex items-center gap-2 border border-teal-100 dark:border-teal-900/30 text-xs">
                <Stethoscope className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="font-bold text-gray-800 dark:text-gray-200 truncate">In-house Dr</span>
              </div>
              <div className="bg-white/90 dark:bg-slate-800/90 rounded-xl p-2.5 flex items-center justify-between border border-teal-100 dark:border-teal-900/30 text-xs gap-1">
                <span className="font-bold text-gray-800 dark:text-gray-200 truncate">Visiting Dr</span>
                <span className="text-[9px] font-bold text-teal-600 flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3 h-3 text-teal-500" /> Book
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Amenities Card */}
        <Card
          onClick={() => navigate('/amenities')}
          className="rounded-3xl border border-amber-200 dark:border-amber-900/40 bg-gradient-to-br from-amber-50/60 via-white to-orange-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 shadow-sm hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group"
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-amber-700 transition-colors">
                  Amenities
                </h4>
                {myPaused('AMENITY_BOOKING').length > 0 && <PausedTag />}
                <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                  Book the pool, hall or a guest suite
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-amber-700 group-hover:translate-x-1 transition-all" />
          </CardContent>
        </Card>

        {/* My Bills Card */}
        <Card
          onClick={() => navigate('/bills')}
          className="rounded-3xl border border-sky-200 dark:border-sky-900/40 bg-gradient-to-br from-sky-50/60 via-white to-blue-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 shadow-sm hover:shadow-md hover:border-sky-400 transition-all cursor-pointer group"
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#005390] to-sky-500 text-white flex items-center justify-center shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform shrink-0">
                <ReceiptIndianRupee className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-sky-700 transition-colors">
                  My Bills
                </h4>
                <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                  Invoices, payments &amp; receipts for your flat
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-sky-700 group-hover:translate-x-1 transition-all" />
          </CardContent>
        </Card>

        {/* 6. My Profile Card */}
        <Card
          onClick={() => navigate('/profile')}
          className="rounded-3xl border border-indigo-200 dark:border-indigo-900/40 bg-gradient-to-br from-indigo-50/60 via-white to-purple-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 shadow-sm hover:shadow-md hover:border-indigo-400 transition-all cursor-pointer group"
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                  My Profile & Family
                </h4>
                <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                  View personal details & family member info
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
