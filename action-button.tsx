'use client'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

type ActionResult = { success?: boolean; error?: string }

export function ActionButton({
  action,
  args = [],
  label,
  pendingLabel,
  variant = 'default',
  className = '',
  confirm,
}: {
  action: (...args: any[]) => Promise<ActionResult>
  args?: any[]
  label: string
  pendingLabel?: string
  variant?: 'default' | 'outline' | 'destructive' | 'ghost' | 'secondary'
  className?: string
  confirm?: string
}) {
  const [isPending, start] = useTransition()
  const [loading, setLoading] = useState(false)

  function click() {
    if (confirm && !window.confirm(confirm)) return
    setLoading(true)
    start(async () => {
      const res = await action(...args)
      setLoading(false)
      if (res?.error) toast.error(res.error)
      else toast.success('Done')
    })
  }

  const busy = isPending || loading
  return (
    <Button size="sm" variant={variant} className={className} onClick={click} disabled={busy}>
      {busy && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
      {busy ? (pendingLabel || 'Working…') : label}
    </Button>
  )
}
