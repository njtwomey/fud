import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useSearchShortcut } from './use-search-shortcut'

function Probe({ onSearch }: { onSearch: () => void }) {
  useSearchShortcut(onSearch)
  return <input aria-label="field" />
}

describe('useSearchShortcut', () => {
  it('fires for / and for Cmd+K or Ctrl+K', async () => {
    const onSearch = vi.fn()
    render(<Probe onSearch={onSearch} />)
    await userEvent.keyboard('/')
    await userEvent.keyboard('{Meta>}k{/Meta}')
    await userEvent.keyboard('{Control>}k{/Control}')
    expect(onSearch).toHaveBeenCalledTimes(3)
  })

  it('ignores / while typing in a field, but still honours Cmd+K there', async () => {
    const onSearch = vi.fn()
    render(<Probe onSearch={onSearch} />)
    await userEvent.type(screen.getByLabelText('field'), 'a/b')
    expect(onSearch).not.toHaveBeenCalled()
    await userEvent.keyboard('{Meta>}k{/Meta}')
    expect(onSearch).toHaveBeenCalledTimes(1)
  })

  it('ignores both keys while a dialog is open', async () => {
    const onSearch = vi.fn()
    render(
      <>
        <Probe onSearch={onSearch} />
        <div role="dialog" />
      </>,
    )
    await userEvent.keyboard('/')
    await userEvent.keyboard('{Meta>}k{/Meta}')
    expect(onSearch).not.toHaveBeenCalled()
  })

  it('ignores other keys', async () => {
    const onSearch = vi.fn()
    render(<Probe onSearch={onSearch} />)
    await userEvent.keyboard('k?')
    expect(onSearch).not.toHaveBeenCalled()
  })
})
