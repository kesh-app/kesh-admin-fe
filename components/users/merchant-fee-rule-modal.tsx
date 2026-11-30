'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  QrisMerchantFeeRule,
  CreateQrisMerchantFeeRulePayload,
  UpdateQrisMerchantFeeRulePayload,
} from '@/types/qris-fee.type'
import { Acquirer } from '@/types/acquirer.type'
import {
  createMerchantFeeRule,
  updateMerchantFeeRule,
} from '@/app/dashboard/users/actions'

interface MerchantFeeRuleModalProps {
  userId: string
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  rule?: QrisMerchantFeeRule | null
  acquirers: Acquirer[]
}

export default function MerchantFeeRuleModal({
  userId,
  isOpen,
  onClose,
  onSuccess,
  rule,
  acquirers,
}: MerchantFeeRuleModalProps) {
  const isEdit = !!rule

  const [provider, setProvider] = useState('')
  const [thresholdAmount, setThresholdAmount] = useState<string>('100000')
  const [rateLtePct, setRateLtePct] = useState<string>('0.3')
  const [rateGtPct, setRateGtPct] = useState<string>('0.7')
  const [effectiveFrom, setEffectiveFrom] = useState('')
  const [effectiveTo, setEffectiveTo] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      if (rule) {
        setProvider(rule.provider || '')
        setThresholdAmount(String(rule.threshold_amount ?? 100000))
        setRateLtePct(String(rule.rate_lte_pct ?? 0.3))
        setRateGtPct(String(rule.rate_gt_pct ?? 0.7))
        setEffectiveFrom(
          rule.effective_from ? rule.effective_from.slice(0, 10) : ''
        )
        setEffectiveTo(rule.effective_to ? rule.effective_to.slice(0, 10) : '')
      } else {
        // Defaults for create
        const defaultProvider = acquirers.length > 0 ? acquirers[0].name : ''
        const today = new Date()
        const currentYear = today.getFullYear()
        setProvider(defaultProvider)
        setThresholdAmount('100000')
        setRateLtePct('0.3')
        setRateGtPct('0.7')
        setEffectiveFrom(`${currentYear}-01-01`)
        setEffectiveTo(`${currentYear}-12-31`)
      }
      setError(null)
    }
  }, [isOpen, rule, acquirers])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!provider) {
      setError('Please select a QRIS provider.')
      return
    }
    const numThreshold = Number(thresholdAmount)
    if (isNaN(numThreshold) || numThreshold < 0) {
      setError('Threshold amount must be a valid positive number.')
      return
    }
    const numRateLte = Number(rateLtePct)
    if (isNaN(numRateLte) || numRateLte < 0) {
      setError('Rate (<= Threshold) must be a valid number.')
      return
    }
    const numRateGt = Number(rateGtPct)
    if (isNaN(numRateGt) || numRateGt < 0) {
      setError('Rate (> Threshold) must be a valid number.')
      return
    }
    if (!effectiveFrom) {
      setError('Effective from date is required.')
      return
    }
    if (!effectiveTo) {
      setError('Effective to date is required.')
      return
    }

    setIsLoading(true)
    try {
      if (isEdit) {
        const payload: UpdateQrisMerchantFeeRulePayload = {
          id: rule.id,
          provider,
          threshold_amount: numThreshold,
          rate_lte_pct: numRateLte,
          rate_gt_pct: numRateGt,
          effective_from: effectiveFrom,
          effective_to: effectiveTo,
        }
        const res = await updateMerchantFeeRule(userId, payload)
        if (res.success) {
          toast.success(res.message || 'Fee rule updated successfully')
          onSuccess()
          onClose()
        } else {
          setError(res.message || 'Failed to update fee rule')
        }
      } else {
        const payload: CreateQrisMerchantFeeRulePayload = {
          provider,
          threshold_amount: numThreshold,
          rate_lte_pct: numRateLte,
          rate_gt_pct: numRateGt,
          effective_from: effectiveFrom,
          effective_to: effectiveTo,
        }
        const res = await createMerchantFeeRule(userId, payload)
        if (res.success) {
          toast.success(res.message || 'Fee rule created successfully')
          onSuccess()
          onClose()
        } else {
          setError(res.message || 'Failed to create fee rule')
        }
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  // Deduplicate acquirers by name
  const uniqueProviders = Array.from(
    new Set(acquirers.map((a) => a.name.trim()).filter(Boolean))
  )

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Merchant Fee Rule' : 'Create Merchant Fee Rule'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the QRIS tiered fee configuration for this merchant.'
              : 'Add a new tiered QRIS fee rule based on transaction threshold amount.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </div>
          )}

          {/* Provider */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              QRIS Provider
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              disabled={isLoading}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="" disabled>
                Select QRIS Provider
              </option>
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

          {/* Threshold Amount */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Threshold Amount (Rp)
              </label>
              {Number(thresholdAmount) > 0 && (
                <span className="text-[11px] font-mono text-muted-foreground">
                  Rp {Number(thresholdAmount).toLocaleString('id-ID')}
                </span>
              )}
            </div>
            <Input
              type="number"
              min="0"
              step="1"
              value={thresholdAmount}
              onChange={(e) => setThresholdAmount(e.target.value)}
              placeholder="e.g. 100000"
              disabled={isLoading}
              required
            />
          </div>

          {/* Rates Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Rate &le; Threshold (%)
              </label>
              <div className="relative">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={rateLtePct}
                  onChange={(e) => setRateLtePct(e.target.value)}
                  placeholder="0.3"
                  className="pr-7 font-mono"
                  disabled={isLoading}
                  required
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Rate &gt; Threshold (%)
              </label>
              <div className="relative">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={rateGtPct}
                  onChange={(e) => setRateGtPct(e.target.value)}
                  placeholder="0.7"
                  className="pr-7 font-mono"
                  disabled={isLoading}
                  required
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  %
                </span>
              </div>
            </div>
          </div>

          {/* Effective Period Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Effective From
              </label>
              <Input
                type="date"
                value={effectiveFrom}
                onChange={(e) => setEffectiveFrom(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Effective To
              </label>
              <Input
                type="date"
                value={effectiveTo}
                onChange={(e) => setEffectiveTo(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? 'Update Rule' : 'Create Rule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
