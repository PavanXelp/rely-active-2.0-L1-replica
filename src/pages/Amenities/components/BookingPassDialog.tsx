import { QRCodeSVG } from 'qrcode.react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { ResidentAmenityBooking } from '@/lib/types/amenity'
import { bookingWhen } from './amenityFormat'

/**
 * The resident's booking pass: a QR code the amenity staff scans at the entrance, and the booking
 * number they can type instead. Opened from My bookings, and straight after booking ("Slot booked").
 */
export function BookingPassDialog({
  booking,
  heading,
  onClose,
}: {
  booking: ResidentAmenityBooking | null
  heading?: string
  onClose: () => void
}) {
  return (
    <Dialog open={!!booking} onOpenChange={(open) => !open && onClose()}>
      {booking ? (
        <DialogContent className="rounded-3xl">
          <DialogHeader className="text-center">
            <DialogTitle className="text-base font-black">{heading || 'Booking pass'}</DialogTitle>
            <DialogDescription className="text-xs">
              {booking.amenityName} · {bookingWhen(booking)}
            </DialogDescription>
          </DialogHeader>

          {booking.arrived ? (
            <p className="rounded-2xl bg-emerald-50 p-4 text-center text-sm font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              You have been checked in
            </p>
          ) : booking.qrCode ? (
            <div className="mx-auto rounded-2xl bg-white p-3 ring-1 ring-black/5">
              <QRCodeSVG value={booking.qrCode} size={190} level="M" marginSize={1} />
            </div>
          ) : null}

          {booking.bookingRef ? (
            <div className="text-center">
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Booking number</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold tracking-widest text-[#005390]">
                {booking.bookingRef}
              </p>
            </div>
          ) : null}

          {!booking.arrived ? (
            <p className="text-center text-[11px] text-muted-foreground">
              Show this QR code to the amenity staff when you arrive. If it can&apos;t be scanned, tell them the booking
              number.
            </p>
          ) : null}
        </DialogContent>
      ) : null}
    </Dialog>
  )
}
