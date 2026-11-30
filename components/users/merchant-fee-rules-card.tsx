'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
import { Plus, Edit, RefreshCw, SlidersHorizontal } from 'lucide-react'
import { ClientDate } from '@/components/client-date'
import { QrisMerchantFeeRule } from '@/types/qris-fee.type'
import { Acquirer } from '@/types/acquirer.type'
import { fetchMerchantFeeRules } from '@/app/dashboard/users/actions'
import MerchantFeeRuleModal from './merchant-fee-rule-modal'

interface MerchantFeeRulesCardProps {
  userId: string
  acquirers: Acquirer[]
}

export default function MerchantFeeRulesCard({
  userId,
  acquirers,
}: MerchantFeeRulesCardProps) {
  const [rules, setRules] = useState<QrisMerchantFeeRule[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedRule, setSelectedRule] = useState<QrisMerchantFeeRule | null>(
    null
  )

  const loadRules = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetchMerchantFeeRules(userId)
      if (res.success && res.data) {
        setRules(res.data)
      } else {
        setRules([])
      }
    } catch {
      setRules([])
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadRules()
  }, [loadRules])

  const handleCreate = () => {
    setSelectedRule(null)
    setIsModalOpen(true)
  }

  const handleEdit = (rule: QrisMerchantFeeRule) => {
    setSelectedRule(rule)
    setIsModalOpen(true)
  }

  return (
    <>
      <MerchantFeeRuleModal
        userId={userId}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadRules}
        rule={selectedRule}
        acquirers={acquirers}
      />

      <Card className="border-none shadow-xl bg-card overflow-hidden">
        <CardHeader className="p-6 md:p-7 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold tracking-tight text-foreground">
                QRIS Merchant Fee Rules
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                Pengaturan tarif MDR QRIS berjenjang berdasarkan batas nominal (threshold) transaksi
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={loadRules}
              disabled={isLoading}
              className="h-9 px-3 text-xs"
              title="Refresh rules"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              />
            </Button>
            <Button
              size="sm"
              onClick={handleCreate}
              className="h-9 px-4 text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add Fee Rule
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="font-bold text-xs uppercase">Provider</TableHead>
                  <TableHead className="font-bold text-xs uppercase">Threshold Amount</TableHead>
                  <TableHead className="font-bold text-xs uppercase">Rate &le; Threshold</TableHead>
                  <TableHead className="font-bold text-xs uppercase">Rate &gt; Threshold</TableHead>
                  <TableHead className="font-bold text-xs uppercase">Effective Period</TableHead>
                  <TableHead className="font-bold text-xs uppercase">Created At</TableHead>
                  <TableHead className="text-right font-bold text-xs uppercase pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  Array.from({ length: 2 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={7} className="py-4">
                        <div className="h-4 bg-muted rounded animate-pulse w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : rules.length > 0 ? (
                  rules.map((rule, idx) => (
                    <TableRow key={rule.id || idx} className="hover:bg-muted/20">
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs px-2 py-0.5 font-bold">
                          {rule.provider}
                        </Badge>
                      </TableCell>

                      <TableCell className="font-mono text-xs font-semibold">
                        Rp {Number(rule.threshold_amount).toLocaleString('id-ID')}
                      </TableCell>

                      <TableCell>
                        <Badge variant="secondary" className="font-mono text-xs text-emerald-700 bg-emerald-500/10">
                          {rule.rate_lte_pct}%
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge variant="secondary" className="font-mono text-xs text-blue-700 bg-blue-500/10">
                          {rule.rate_gt_pct}%
                        </Badge>
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {rule.effective_from ? rule.effective_from.slice(0, 10) : '-'} &rarr;{' '}
                        {rule.effective_to ? rule.effective_to.slice(0, 10) : '-'}
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {rule.created_at ? (
                          <ClientDate date={rule.created_at} format="dd MMM yyyy" />
                        ) : (
                          '-'
                        )}
                      </TableCell>

                      <TableCell className="text-right pr-6">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(rule)}
                          className="h-8 px-2.5 text-xs text-primary hover:text-primary hover:bg-primary/10"
                        >
                          <Edit className="h-3.5 w-3.5 mr-1" />
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground py-10"
                    >
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <SlidersHorizontal className="h-8 w-8 text-muted-foreground/30" />
                        <p className="text-sm font-medium">No merchant fee rules configured</p>
                        <p className="text-xs text-muted-foreground/70">
                          Click &quot;Add Fee Rule&quot; to define a tiered rate for a provider.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
