import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/button'

type Status = 'idle' | 'copied' | 'failed'

interface CopyRecipeButtonProps {
  /** Builds the text to copy. Called when the button is pressed, so it always reflects the current servings and swaps. */
  getText: () => string
  label?: string
}

/** Copies text (the whole recipe as Markdown) to the clipboard, and says so for a couple of seconds. */
export function CopyRecipeButton({ getText, label = 'Copy whole recipe' }: CopyRecipeButtonProps) {
  const [status, setStatus] = useState<Status>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText())
      setStatus('copied')
    } catch {
      // No clipboard permission, or an insecure page.
      setStatus('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <>
      <Button type="button" size="sm" variant="outline" onClick={copy} title="Copies the recipe as Markdown">
        {status === 'copied' ? <Check /> : <Copy />}
        {status === 'copied' ? 'Copied' : status === 'failed' ? "Couldn't copy" : label}
      </Button>
      <span role="status" className="sr-only">
        {status === 'copied' ? 'Recipe copied to the clipboard' : status === 'failed' ? 'Copying failed' : ''}
      </span>
    </>
  )
}
