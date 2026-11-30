'use client'

import { useState, useTransition } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Receipt,
  Search,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  AlertCircle,
  Loader2,
  CalendarRange,
  Building2,
} from 'lucide-react'
import { ClientDate } from '@/components/client-date'
import { QrisTransactionFee, QrisFeeStatus } from '@/types/qris-fee.type'
import { PaginationMeta } from '@/types/api.type'
import { Acquirer } from '@/types/acquirer.type'
import { fetchQrisTransactionFees } from '@/app/dashboard/users/actions'

interface UserTransactionFeesModalProps {
  userId: string
  isOpen: boolean
  onClose: () => void
  acquirers: Acquirer[]
}

function getFeeStatusBadgeVariant(
  status: QrisFeeStatus | string
): 'success' | 'warning' | 'destructive' | 'secondary' {
  switch (status?.toUpperCase()) {
    case 'SETTLED':
      return 'success'
    case 'PENDING':
      return 'warning'
    case 'FAILED':
      return 'destructive'
    default:
      return 'secondary'
  }
}

export default function UserTransactionFeesModal({
  userId,
  isOpen,
  onClose,
  acquirers,
}: UserTransactionFeesModalProps) {
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [provider, setProvider] = useState('')
  const [status, setStatus] = useState('')
  const [limit, setLimit] = useState(20)
  const [page, setPage] = useState(1)

  const [fees, setFees] = useState<QrisTransactionFee[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [hasFetched, setHasFetched] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const uniqueProviders = Array.from(
    new Set(acquirers.map((a) => a.name.trim()).filter(Boolean))
  )

  // Must provide date range and provider to enable filter
  const canFilter = Boolean(dateFrom && dateTo && provider)

  const doFetch = (targetPage: number) => {
    if (!canFilter) return
    setError(null)
    startTransition(async () => {
      const res = await fetchQrisTransactionFees(userId, {
        page: targetPage,
        limit,
        date_from: dateFrom,
        date_to: dateTo,
        provider,
        status: status || undefined,
      })
      setHasFetched(true)
      if (res.success) {
        setFees(res.data)
        setMeta(res.meta)
        setPage(targetPage)
      } else {
        setError(res.message || 'Failed to fetch transaction fees')
        setFees([])
        setMeta(null)
      }
    })
  }

  const handleFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!canFilter) return
    setPage(1)
    doFetch(1)
  }

  const handleReset = () => {
    setDateFrom('')
    setDateTo('')
    setProvider('')
    setStatus('')
    setLimit(20)
    setPage(1)
    setFees([])
    setMeta(null)
    setHasFetched(false)
    setError(null)
  }

  const handleClose = () => {
    handleReset()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-6xl w-full max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/50 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-xl font-black">
            <div className="p-2 rounded-xl bg-amber-500/10">
              <Receipt className="h-5 w-5 text-amber-600" />
            </div>
            QRIS Transaction Fees
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Pilih rentang tanggal dan provider QRIS untuk memuat rekonsiliasi biaya transaksi.
          </p>
        </DialogHeader>

        {/* Filter Bar */}
        <div className="px-6 py-4 border-b border-border/30 bg-muted/20 shrink-0">
          <form onSubmit={handleFilter} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              {/* Date From */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Date From <span className="text-destructive">*</span>
                </label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="h-10 px-3 py-2 text-sm border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  required
                />
              </div>

              {/* Date To */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Date To <span className="text-destructive">*</span>
                </label>
                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="h-10 px-3 py-2 text-sm border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  required
                />
              </div>

              {/* QRIS Provider */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  QRIS Provider <span className="text-destructive">*</span>
                </label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="h-10 px-3 py-2 text-sm border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  required
                >
                  <option value="">-- Pilih Provider --</option>
                  {uniqueProviders.length > 0 ? (
                    uniqueProviders.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="NOBU">NOBU</option>
                      <option value="CIMB">CIMB</option>
                    </>
                  )}
                </select>
              </div>

              {/* Fee Status */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Fee Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="h-10 px-3 py-2 text-sm border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                >
                  <option value="">Semua Status</option>
                  <option value="PENDING">PENDING</option>
                  <option value="SETTLED">SETTLED</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>

              {/* Filter Buttons */}
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={!canFilter || isPending}
                  className="h-10 flex-1 font-bold shadow-md shadow-primary/20 transition-all active:scale-95"
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}
                  Filter
                </Button>

                {hasFetched && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleReset}
                    disabled={isPending}
                    className="h-10 w-10 shrink-0"
                    title="Reset Filter"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Validation Hint */}
            {!canFilter && (
              <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5 pt-1">
                <CalendarRange className="h-3.5 w-3.5" />
                Harap masukkan rentang tanggal (Date From & Date To) dan pilih Provider untuk memfilter
              </p>
            )}
          </form>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {/* Initial Not Fetched State */}
          {!hasFetched && !isPending && (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <div className="h-20 w-20 rounded-3xl bg-amber-500/10 flex items-center justify-center mb-4">
                <Building2 className="h-10 w-10 text-amber-600/50" />
              </div>
              <p className="font-semibold text-base text-foreground">Belum ada data transaksi fee</p>
              <p className="text-sm opacity-70 mt-1 max-w-md text-center">
                Silakan tentukan <span className="font-bold text-foreground">Date From</span>,{' '}
                <span className="font-bold text-foreground">Date To</span>, dan pilih{' '}
                <span className="font-bold text-foreground">Provider</span>, lalu klik tombol Filter.
              </p>
            </div>
          )}

          {/* Loading State */}
          {isPending && (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
              <p className="font-semibold">Memuat data transaksi fee...</p>
            </div>
          )}

          {/* Error State */}
          {!isPending && hasFetched && error && (
            <div className="flex flex-col items-center justify-center py-16 text-destructive">
              <AlertCircle className="h-10 w-10 mb-3 opacity-60" />
              <p className="font-semibold">Gagal memuat data transaksi fee</p>
              <p className="text-sm opacity-70 mt-1">{error}</p>
            </div>
          )}

          {/* Table Data */}
          {!isPending && hasFetched && !error && (
            <>
              {fees.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                  <Receipt className="h-12 w-12 text-muted-foreground/30 mb-3" />
                  <p className="font-semibold text-base">Tidak ada data fee ditemukan</p>
                  <p className="text-sm opacity-60 mt-1">
                    Coba sesuaikan rentang tanggal atau status filter di atas.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {meta && (
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        Menampilkan <span className="font-semibold text-foreground">{fees.length}</span> dari{' '}
                        <span className="font-semibold text-foreground">{meta.total}</span> data transaksi fee
                      </span>
                      <div className="flex items-center gap-2">
                        <span>Rows:</span>
                        <select
                          value={limit}
                          onChange={(e) => {
                            setLimit(Number(e.target.value))
                            startTransition(async () => {
                              const res = await fetchQrisTransactionFees(userId, {
                                page: 1,
                                limit: Number(e.target.value),
                                date_from: dateFrom,
                                date_to: dateTo,
                                provider,
                                status: status || undefined,
                              })
                              if (res.success) {
                                setFees(res.data)
                                setMeta(res.meta)
                                setPage(1)
                              }
                            })
                          }}
                          className="h-7 text-xs border rounded px-1 bg-background"
                        >
                          <option value={10}>10</option>
                          <option value={20}>20</option>
                          <option value={50}>50</option>
                          <option value={100}>100</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="border border-border/50 rounded-xl overflow-hidden shadow-xs">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead className="font-bold text-xs uppercase">QRIS Tx ID / Ref</TableHead>
                          <TableHead className="font-bold text-xs uppercase">Provider</TableHead>
                          <TableHead className="font-bold text-xs uppercase">Tx Date</TableHead>
                          <TableHead className="font-bold text-xs uppercase">Tx Amount</TableHead>
                          <TableHead className="font-bold text-xs uppercase">Applied Rate</TableHead>
                          <TableHead className="font-bold text-xs uppercase">Fee Amount</TableHead>
                          <TableHead className="font-bold text-xs uppercase">Fee Status</TableHead>
                          <TableHead className="font-bold text-xs uppercase">Settled Date</TableHead>
                          <TableHead className="font-bold text-xs uppercase">Created At</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {fees.map((item) => (
                          <TableRow key={item.id} className="hover:bg-muted/20">
                            {/* Tx ID & Ref */}
                            <TableCell className="min-w-[170px]">
                              <div className="flex flex-col min-w-0">
                                <span className="font-mono text-xs font-bold text-foreground truncate" title={item.qris_transaction_id}>
                                  {item.qris_transaction_id}
                                </span>
                                <span className="text-[10px] font-mono text-muted-foreground truncate" title={item.partner_reference_no}>
                                  Ref: {item.partner_reference_no || '-'}
                                </span>
                              </div>
                            </TableCell>

                            {/* Provider */}
                            <TableCell>
                              <Badge variant="outline" className="font-mono text-xs font-bold">
                                {item.provider}
                              </Badge>
                            </TableCell>

                            {/* Tx Date */}
                            <TableCell className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                              {item.transaction_date ? String(item.transaction_date).slice(0, 10) : '-'}
                            </TableCell>

                            {/* Tx Amount */}
                            <TableCell className="font-mono text-xs font-semibold whitespace-nowrap">
                              Rp {Number(item.transaction_amount || 0).toLocaleString('id-ID')}
                            </TableCell>

                            {/* Applied Rate */}
                            <TableCell>
                              <Badge variant="secondary" className="font-mono text-xs text-primary bg-primary/10">
                                {Number(item.applied_rate_pct || 0)}%
                              </Badge>
                            </TableCell>

                            {/* Fee Amount */}
                            <TableCell className="font-mono text-xs font-bold text-foreground whitespace-nowrap">
                              Rp {Number(item.fee_amount || 0).toLocaleString('id-ID')}
                            </TableCell>

                            {/* Fee Status */}
                            <TableCell>
                              <Badge variant={getFeeStatusBadgeVariant(item.status)} className="text-[10px] font-bold uppercase tracking-wider">
                                {item.status}
                              </Badge>
                            </TableCell>

                            {/* Settled Date */}
                            <TableCell className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                              {item.settled_date ? String(item.settled_date).slice(0, 10) : '-'}
                            </TableCell>

                            {/* Created At */}
                            <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                              {item.created_at ? (
                                <ClientDate date={item.created_at} format="dd MMM yyyy HH:mm" />
                              ) : (
                                '-'
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer / Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="px-6 py-3 border-t border-border/40 bg-muted/10 shrink-0 flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Halaman <span className="font-bold text-foreground">{meta.page}</span> dari{' '}
              <span className="font-bold text-foreground">{meta.totalPages}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => doFetch(page - 1)}
                disabled={!meta.hasPrev || isPending || page <= 1}
                className="h-8 px-3 text-xs"
              >
                <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => doFetch(page + 1)}
                disabled={!meta.hasNext || isPending}
                className="h-8 px-3 text-xs"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
