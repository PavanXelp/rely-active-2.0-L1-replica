import { ChevronRight, ReceiptIndianRupee } from 'lucide-react'
import { Link } from 'react-router-dom'
import { billStatus, inr } from '@/lib/billing'
import type { TicketCharging, TicketTerms } from '@/lib/types/ticketCharging'
import { cn } from '@/lib/utils'

const TITLES = {
  INCLUDED: 'Included in your maintenance',
  COMMUNITY: 'Paid by your community',
  RESIDENT: 'Chargeable service',
}

const serviceText = ({ service, serviceAmount }: TicketTerms, plusGst: boolean) => {
  if (service === 'INCLUDED') return 'There is no service charge.'
  if (service === 'COMMUNITY') return 'You are not normally charged for this service.'
  return serviceAmount
    ? `The usual service charge is ${inr(serviceAmount)}${plusGst ? ' + GST' : ''}. The final amount is confirmed after the work.`
    : 'The service charge depends on the work and is confirmed after it is done.'
}

const materialText = ({ service, materials }: TicketTerms) => {
  if (materials === 'RESIDENT') return 'Any materials or parts used are charged separately.'
  return service === 'RESIDENT' ? 'You are not normally charged for materials.' : ''
}

// A job billed by itself can still be put on the monthly bill when the ticket is closed.
const BILLED_ON = {
  SEPARATE_BILL: 'on a separate bill or your next monthly bill',
  MONTHLY_BILL: 'on your next monthly bill',
}

/** Says before the work whether the resident will pay for it. */
export const ServiceCostNote = ({ terms, plusGst = false }: { terms: TicketTerms; plusGst?: boolean }) => {
  const mayPay = terms.service === 'RESIDENT' || terms.materials === 'RESIDENT'
  return (
    <div
      data-testid="service-cost"
      className={cn(
        'space-y-0.5 rounded-xl border p-3 text-[11px]',
        terms.service === 'RESIDENT'
          ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200'
          : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200',
      )}
    >
      <p className="flex items-center gap-1.5 text-xs font-bold">
        <ReceiptIndianRupee className="h-3.5 w-3.5" /> {TITLES[terms.service]}
      </p>
      <p>
        {serviceText(terms, plusGst)} {materialText(terms)}
      </p>
      {mayPay && <p>Charges come {BILLED_ON[terms.billedOn]}.</p>}
    </div>
  )
}

/** A ticket's charges and whether they are paid; until there are any, what to expect. */
export const TicketCosts = ({ charging }: { charging: TicketCharging }) => {
  const { terms, charges, total, plusGst, awaitingConfirmation, hasUnbilled, bills } = charging
  if (charges.length === 0 && !awaitingConfirmation) {
    return terms && <ServiceCostNote terms={terms} plusGst={plusGst} />
  }

  return (
    <div data-testid="ticket-costs" className="space-y-2.5 rounded-2xl border border-border bg-card p-4 text-xs">
      <p className="flex items-center gap-2 font-bold text-foreground">
        <ReceiptIndianRupee className="h-4 w-4 text-[#005390]" /> Charges
      </p>

      {charges.map((charge) => (
        <div key={charge.id} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-foreground">{charge.description || charge.label}</p>
            <p className="text-[11px] text-muted-foreground">
              {[
                charge.description && charge.label,
                charge.quantity !== 1 && `${charge.quantity} × ${inr(charge.unitPrice)}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className={cn('font-semibold', charge.isWaived && 'text-muted-foreground line-through')}>
              {inr(charge.amount)}
            </p>
            {charge.isWaived && <p className="text-[11px] font-semibold text-emerald-700">Waived</p>}
          </div>
        </div>
      ))}

      {charges.length > 0 && (
        <div className="flex justify-between border-t border-border pt-2 font-bold">
          <span>Total{total !== null && plusGst ? ' (before GST)' : ''}</span>
          <span>{total === null ? 'Nothing to pay' : inr(total)}</span>
        </div>
      )}

      {awaitingConfirmation && (
        <p className="text-[11px] text-muted-foreground">
          {charges.length > 0 ? 'More charges are being confirmed.' : 'The charges are being confirmed.'}
        </p>
      )}

      {total !== null && hasUnbilled && (
        <p className="text-[11px] text-muted-foreground">
          {bills.length > 0 ? 'The rest is not billed yet. It' : 'Not billed yet. This'} comes{' '}
          {BILLED_ON[terms?.billedOn ?? 'MONTHLY_BILL']}.
        </p>
      )}

      {bills.map((bill) => {
        const status = billStatus(bill.status)
        return (
          <Link
            key={bill.id}
            to="/bills"
            className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2"
          >
            <span className="min-w-0 truncate font-semibold">Bill {bill.invoiceNumber}</span>
            <span className="flex shrink-0 items-center gap-1">
              <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', status.className)}>
                {status.label}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            </span>
          </Link>
        )
      })}
    </div>
  )
}
