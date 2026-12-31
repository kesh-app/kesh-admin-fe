'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { updateUserStatus } from '@/app/dashboard/users/actions'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import type { User } from '@/types/user.type'

interface UserStatusDialogProps {
  user: Pick<User, 'id' | 'email' | 'is_active'>
  onClose: () => void
}

export default function UserStatusDialog({ user, onClose }: UserStatusDialogProps) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const action = user.is_active ? 'Deactivate' : 'Activate'

  async function confirm() {
    if (pending) return
    setError('')
    setPending(true)
    try {
      const result = await updateUserStatus(user.id, !user.is_active)
      if (!result.success) {
        setError(result.message)
        return
      }
      toast.success(result.message)
      onClose()
    } catch {
      setError('Could not update user status. Please refresh and try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !pending) onClose() }}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-lg">
        <DialogHeader>
          <DialogTitle>{action} user?</DialogTitle>
          <DialogDescription className="break-words pt-2">
            <strong className="block mb-2 text-foreground">{user.email}</strong>
            {user.is_active
              ? 'This user will be signed out and unable to sign in. Members will lose access to this account until it is reactivated. Memberships will be preserved.'
              : 'This user can sign in again. Members with active permissions will regain access to this account.'}
          </DialogDescription>
        </DialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DialogFooter className="gap-2">
          <Button variant="outline" disabled={pending} onClick={onClose}>Cancel</Button>
          <Button
            variant={user.is_active ? 'destructive' : 'default'}
            disabled={pending}
            onClick={confirm}
          >
            {pending ? 'Updating...' : action + ' User'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
