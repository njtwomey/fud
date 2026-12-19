import { BookOpen, ChefHat, Search, ShoppingBasket } from 'lucide-react'
import { NavLink } from 'react-router'
import { Button } from '@/lib/ui/button'
import { ThemeToggle } from './theme-toggle'

const LINKS = [
  { to: '/', label: 'Recipes', icon: BookOpen, end: true },
  { to: '/shopping', label: 'Shopping', icon: ShoppingBasket, end: false },
] as const

/** Top navigation shown on every page: home link, section links, the search button and the theme toggle. */
export function NavBar({ title, onSearch }: { title: string; onSearch: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-14 w-full max-w-[1800px] items-center gap-4 px-4 lg:px-6">
        <NavLink to="/" className="flex items-center gap-2 font-semibold">
          <ChefHat aria-hidden />
          {title}
        </NavLink>
        <div className="flex flex-1 items-center gap-1">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent ${isActive ? 'bg-accent' : 'text-muted-foreground'}`
              }
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </NavLink>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={onSearch} aria-keyshortcuts="/ Control+K Meta+K">
          <Search aria-hidden />
          Search
          <kbd aria-hidden className="hidden rounded border px-1.5 font-mono text-xs text-muted-foreground md:inline">
            /
          </kbd>
        </Button>
        <ThemeToggle />
      </nav>
    </header>
  )
}
