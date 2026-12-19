import { useEffect, useMemo, useState } from 'react'
import { useCatalog } from '@/lib/catalog'
import { Command, CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/lib/ui/command'

interface SearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Called with the slug of the chosen recipe. */
  onSelectRecipe: (slug: string) => void
}

/**
 * A search palette over the whole library. Every word typed must appear in a recipe's title, ingredients or tags
 * (whole letters, not a fuzzy match), with title matches listed first. Arrow keys and Enter pick a result.
 */
export function SearchDialog({ open, onOpenChange, onSelectRecipe }: SearchDialogProps) {
  const { catalog, ingredients, tags } = useCatalog()
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  const entries = useMemo(
    () =>
      catalog.recipes.map((recipe) => {
        const names = recipe.components.flatMap((c) =>
          c.ingredients.map((line) => ingredients.get(line.ingredient)?.name ?? line.ingredient),
        )
        const tagLabels = recipe.tags.map((id) => tags.get(id)?.label ?? id)
        return {
          recipe,
          title: recipe.title.toLowerCase(),
          other: [...names, ...tagLabels].join(' | ').toLowerCase(),
        }
      }),
    [catalog.recipes, ingredients, tags],
  )

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length === 0) return entries.map((e) => e.recipe)
    return entries
      .filter((e) => words.every((w) => e.title.includes(w) || e.other.includes(w)))
      .sort((a, b) => Number(words.every((w) => b.title.includes(w))) - Number(words.every((w) => a.title.includes(w))))
      .map((e) => e.recipe)
  }, [entries, query])

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search recipes"
      description="Search by recipe name, ingredient or tag."
    >
      <Command shouldFilter={false}>
        <CommandInput placeholder="Search by name, ingredient or tag" value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>No recipe matches that.</CommandEmpty>
          {results.map((recipe) => (
            <CommandItem key={recipe.slug} value={recipe.slug} onSelect={() => onSelectRecipe(recipe.slug)}>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{recipe.title}</span>
                {recipe.summary ? (
                  <span className="block truncate text-xs text-muted-foreground">{recipe.summary}</span>
                ) : null}
              </span>
            </CommandItem>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
