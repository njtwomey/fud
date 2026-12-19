import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { StaticCatalogProvider } from '@/lib/catalog'
import { makeCatalog } from '@/lib/testing/fixtures'
import { ThemeProvider } from '@/lib/theme'
import { AppShell } from '@/ux/app-shell'
import { LibraryPage } from './library-page'

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <AppShell title="Test" />,
        children: [
          { index: true, element: <LibraryPage /> },
          { path: 'shopping', element: <p>Shopping page</p> },
          { path: 'recipes/:slug', element: <p>A recipe page</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  )
  render(
    <ThemeProvider>
      <StaticCatalogProvider catalog={makeCatalog()}>
        <RouterProvider router={router} />
      </StaticCatalogProvider>
    </ThemeProvider>,
  )
  return router
}

describe('recipe search palette in the app shell', () => {
  it.each([
    ['/', '/'],
    ['/', '{Meta>}k{/Meta}'],
    ['/', '{Control>}k{/Control}'],
  ])('opens from another page with %s%s', async (_p, keys) => {
    renderAt('/shopping')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    await userEvent.keyboard(keys)
    expect(await screen.findByRole('combobox')).toHaveFocus()
    expect(screen.getByText('Shopping page')).toBeInTheDocument()
  })

  it('opens from the Search button in the nav bar', async () => {
    renderAt('/shopping')
    await userEvent.click(screen.getByRole('button', { name: /Search/ }))
    expect(await screen.findByRole('combobox')).toBeInTheDocument()
  })

  it('goes to the chosen recipe and closes', async () => {
    const router = renderAt('/shopping')
    await userEvent.keyboard('/')
    await userEvent.type(await screen.findByRole('combobox'), 'garlic')
    await userEvent.keyboard('{Enter}')
    expect(router.state.location.pathname).toBe('/recipes/garlic-rice')
    expect(screen.getByText('A recipe page')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('closes with Escape without leaving the page', async () => {
    renderAt('/shopping')
    await userEvent.keyboard('/')
    await screen.findByRole('combobox')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByText('Shopping page')).toBeInTheDocument()
  })
})
