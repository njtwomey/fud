import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { SearchDialog } from '@/lib/components/search-dialog'
import { useSearchShortcut } from '@/lib/hooks/use-search-shortcut'
import { TooltipProvider } from '@/lib/ui/tooltip'
import { CatalogGate } from './catalog-gate'
import { NavBar } from './nav-bar'

/**
 * Page frame: nav bar plus a wide content area so desktop screens are used in full. It also owns the recipe search
 * palette, opened by `/`, Cmd+K, Ctrl+K or the nav bar's Search button, whichever page you are on.
 */
export function AppShell({ title }: { title: string }) {
  const navigate = useNavigate()
  const [searchOpen, setSearchOpen] = useState(false)
  useSearchShortcut(() => setSearchOpen(true))
  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        <NavBar title={title} onSearch={() => setSearchOpen(true)} />
        <main className="mx-auto w-full max-w-[1800px] px-4 py-4 lg:px-6">
          <CatalogGate>
            <Outlet />
            <SearchDialog
              open={searchOpen}
              onOpenChange={setSearchOpen}
              onSelectRecipe={(slug) => {
                setSearchOpen(false)
                navigate(`/recipes/${slug}`)
              }}
            />
          </CatalogGate>
        </main>
      </div>
    </TooltipProvider>
  )
}
