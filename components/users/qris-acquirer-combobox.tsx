'use client'

import { useState, useEffect, useCallback } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Search, Check, ChevronsUpDown, Building2, Loader2, X } from 'lucide-react'
import { cn } from '@/libs/utils'
import { Acquirer } from '@/types/acquirer.type'
import { fetchQrisAcquirers } from '@/app/dashboard/users/actions'

interface QrisAcquirerComboboxProps {
  value: string
  onChange: (value: string) => void
  initialAcquirers?: Acquirer[]
  placeholder?: string
  disabled?: boolean
  className?: string
  allowClear?: boolean
}

export default function QrisAcquirerCombobox({
  value,
  onChange,
  initialAcquirers = [],
  placeholder = 'Select QRIS Provider...',
  disabled = false,
  className,
  allowClear = false,
}: QrisAcquirerComboboxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [acquirers, setAcquirers] = useState<Acquirer[]>(initialAcquirers.slice(0, 10))
  const [isLoading, setIsLoading] = useState(false)

  // Update initial list if prop changes
  useEffect(() => {
    if (initialAcquirers.length > 0 && !search) {
      setAcquirers(initialAcquirers.slice(0, 10))
    }
  }, [initialAcquirers, search])

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  // Fetch acquirers with search and limit 10
  const loadAcquirers = useCallback(async (query: string) => {
    setIsLoading(true)
    try {
      const res = await fetchQrisAcquirers(query)
      if (res.success && Array.isArray(res.data)) {
        setAcquirers(res.data.slice(0, 10))
      } else {
        setAcquirers([])
      }
    } catch {
      setAcquirers([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  // When popover opens or debounced search changes
  useEffect(() => {
    if (isOpen) {
      loadAcquirers(debouncedSearch)
    }
  }, [isOpen, debouncedSearch, loadAcquirers])

  const handleSelect = (name: string) => {
    onChange(name)
    setIsOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange('')
    setSearch('')
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild disabled={disabled}>
        <button
          type="button"
          role="combobox"
          aria-expanded={isOpen}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm ring-offset-background transition-colors',
            'hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20',
            disabled && 'cursor-not-allowed opacity-50',
            className
          )}
        >
          <div className="flex items-center gap-2 truncate">
            <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className={cn('truncate', !value && 'text-muted-foreground')}>
              {value || placeholder}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0 ml-1">
            {allowClear && value && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                className="rounded-full p-0.5 hover:bg-muted text-muted-foreground hover:text-foreground transition"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronsUpDown className="h-4 w-4 opacity-50" />
          </div>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-[260px] p-2 shadow-lg"
      >
        {/* Search Input */}
        <div className="flex items-center rounded-md border border-input px-2.5 py-1.5 mb-2 focus-within:ring-1 focus-within:ring-primary">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground mr-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search acquirers (limit 10)..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
            autoFocus
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-muted-foreground hover:text-foreground text-xs p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Options List */}
        <div className="max-h-[220px] overflow-y-auto space-y-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-6 text-xs text-muted-foreground gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
              <span>Loading acquirers...</span>
            </div>
          ) : acquirers.length === 0 ? (
            <div className="py-4 text-center text-xs text-muted-foreground">
              No acquirers found
            </div>
          ) : (
            acquirers.map((acquirer) => {
              const isSelected = value.toLowerCase() === acquirer.name.toLowerCase()
              return (
                <button
                  key={acquirer.id}
                  type="button"
                  onClick={() => handleSelect(acquirer.name)}
                  className={cn(
                    'w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm text-left transition-colors',
                    isSelected
                      ? 'bg-primary text-primary-foreground font-medium'
                      : 'hover:bg-accent hover:text-accent-foreground text-foreground'
                  )}
                >
                  <span className="truncate">{acquirer.name}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 ml-2" />}
                </button>
              )
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
