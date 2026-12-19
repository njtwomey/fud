import { useEffect, useRef } from 'react'

const TEXT_ENTRY = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]'

/**
 * True for the keys that mean "open search": `/` (unless the user is typing in a field) and Cmd+K or Ctrl+K (which
 * also works from inside a field). Neither counts while a dialog is open, so it never stacks on the cooking view.
 */
export function isSearchShortcut(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.isComposing || event.altKey) return false
  if (document.querySelector('[role="dialog"]')) return false
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') return true
  if (event.key !== '/' || event.metaKey || event.ctrlKey) return false
  const target = event.target instanceof Element ? event.target : null
  return !target?.closest(TEXT_ENTRY)
}

/** Calls `onSearch` when a search shortcut is pressed anywhere on the page, and stops the browser acting on it. */
export function useSearchShortcut(onSearch: () => void): void {
  const latest = useRef(onSearch)
  latest.current = onSearch
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!isSearchShortcut(event)) return
      event.preventDefault()
      latest.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
