import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StaticCatalogProvider } from '@/lib/catalog'
import { makeCatalog } from '@/lib/testing/fixtures'
import { SearchDialog } from './search-dialog'

function renderDialog(open = true, onSelectRecipe = vi.fn()) {
  render(
    <StaticCatalogProvider catalog={makeCatalog()}>
      <SearchDialog open={open} onOpenChange={() => {}} onSelectRecipe={onSelectRecipe} />
    </StaticCatalogProvider>,
  )
  return onSelectRecipe
}

describe('SearchDialog', () => {
  it('lists the recipes with a focused search box when open, and nothing when closed', () => {
    renderDialog()
    expect(screen.getByRole('combobox')).toHaveFocus()
    expect(screen.getByRole('option', { name: /Garlic Rice/ })).toBeInTheDocument()
  })

  it('renders nothing when closed', () => {
    renderDialog(false)
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('finds a recipe by an ingredient or a tag, and says when nothing matches', async () => {
    renderDialog()
    const box = screen.getByRole('combobox')
    await userEvent.type(box, 'jasmine')
    expect(screen.queryByRole('option', { name: /Garlic Rice/ })).not.toBeInTheDocument()
    await userEvent.clear(box)
    await userEvent.type(box, 'basmati')
    expect(screen.getByRole('option', { name: /Garlic Rice/ })).toBeInTheDocument()
    await userEvent.clear(box)
    await userEvent.type(box, 'dinner')
    expect(screen.getByRole('option', { name: /Garlic Rice/ })).toBeInTheDocument()
    await userEvent.clear(box)
    await userEvent.type(box, 'zzzz')
    expect(screen.getByText('No recipe matches that.')).toBeInTheDocument()
  })

  it('matches whole letters, not scattered ones, and needs every word to match', async () => {
    renderDialog()
    const box = screen.getByRole('combobox')
    await userEvent.type(box, 'gcr')
    expect(screen.getByText('No recipe matches that.')).toBeInTheDocument()
    await userEvent.clear(box)
    await userEvent.type(box, 'garlic dinner')
    expect(screen.getByRole('option', { name: /Garlic Rice/ })).toBeInTheDocument()
    await userEvent.type(box, ' lamb')
    expect(screen.getByText('No recipe matches that.')).toBeInTheDocument()
  })

  it('chooses a recipe with Enter or a click', async () => {
    const onSelect = renderDialog()
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('garlic-rice')
    await userEvent.click(screen.getByRole('option', { name: /Garlic Rice/ }))
    expect(onSelect).toHaveBeenCalledTimes(2)
  })
})
