import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CopyRecipeButton } from './copy-recipe-button'

describe('CopyRecipeButton', () => {
  it('copies the text it is given at the moment of the press, then says it has', async () => {
    const user = userEvent.setup()
    let text = 'first'
    render(<CopyRecipeButton getText={() => text} />)
    text = 'second'
    await user.click(screen.getByRole('button', { name: /Copy whole recipe/ }))
    expect(await navigator.clipboard.readText()).toBe('second')
    expect(screen.getByRole('button', { name: /Copied/ })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Recipe copied to the clipboard')
  })

  it('goes back to its label after a moment', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      render(<CopyRecipeButton getText={() => 'x'} />)
      await user.click(screen.getByRole('button'))
      expect(screen.getByRole('button', { name: /Copied/ })).toBeInTheDocument()
      await act(async () => {
        await vi.advanceTimersByTimeAsync(3000)
      })
      expect(screen.getByRole('button', { name: /Copy whole recipe/ })).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('says so when the browser refuses', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'))
    render(<CopyRecipeButton getText={() => 'x'} />)
    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('button', { name: /Couldn't copy/ })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Copying failed')
  })
})
