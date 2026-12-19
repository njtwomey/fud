import { describe, expect, it } from 'vitest'
import { Recipe } from '../schema'
import { makeCatalog, makeRecipeInput } from '../testing/fixtures'
import { recipeToMarkdown } from './markdown'
import { applySwaps } from './swaps'

function inputFor(recipe = makeCatalog().recipes[0] as Recipe, servings = recipe.servings) {
  const catalog = makeCatalog()
  return {
    recipe,
    servings,
    ingredients: new Map(catalog.ingredients.map((i) => [i.id, i])),
    tools: new Map(catalog.tools.map((t) => [t.id, t])),
    tags: new Map(catalog.tags.map((t) => [t.id, t])),
    techniques: new Map(catalog.techniques.map((t) => [t.id, t])),
  }
}

describe('recipeToMarkdown', () => {
  it('writes the whole recipe: details, ingredients by component, equipment, method and nutrition', () => {
    const md = recipeToMarkdown(inputFor())
    expect(md.startsWith('# Garlic Rice\n\n> Rice with garlic.\n')).toBe(true)
    expect(md).toContain('**Serves:** 2 · **Total time:** 15 min · **Hands-on:** 11 min')
    expect(md).toContain('**Tags:** Dinner')
    expect(md).toContain('## Ingredients\n\n### For the rice\n\n- 200 g basmati rice\n- 2 cloves garlic\n')
    expect(md).toContain('- 1 red pepper (optional)')
    expect(md).toContain('## Equipment\n\n- saucepan\n')
    expect(md).toContain('### 1. Slice the garlic\n\n_Prep · 5 min_\n\nSlice 2 cloves garlic.')
    expect(md).toContain('### 2. Cook the rice\n\n_Cook · 2 min + 12 min waiting_\n\nCook 200 g basmati rice.')
    expect(md).toContain('**Look for:** The grains are tender.')
    expect(md).toContain('**Equipment:** saucepan (or rice cooker)')
    expect(md).toContain('## Nutrition per serving (estimate)\n\n- Energy: ')
    expect(md.endsWith('\n')).toBe(true)
    expect(md).not.toMatch(/[{}]|\[\[/)
  })

  it('scales quantities to the chosen servings and applies chosen swaps', () => {
    const recipe = applySwaps(makeCatalog().recipes[0] as Recipe, {
      rice: { ingredient: 'jasmine-rice', ratio: 1, quality: 'fine', note: 'Stickier.' },
    })
    const md = recipeToMarkdown(inputFor(recipe, 4))
    expect(md).toContain('**Serves:** 4')
    expect(md).toContain('- 400 g jasmine rice')
    expect(md).toContain('- 4 cloves garlic')
    expect(md).toContain('Cook 400 g jasmine rice.')
    expect(md).not.toContain('basmati')
  })

  it('turns technique markers into their words and name-only tokens into the name', () => {
    const input = makeRecipeInput() as Record<string, any>
    input.steps[0].text = '[[creaming|Cream]] the {garlic:name}, then [[creaming]] again.'
    input.steps[0].substeps = ['Add {oil}.']
    const catalog = makeCatalog()
    const recipe = Recipe.parse(input)
    const md = recipeToMarkdown({ ...inputFor(recipe), techniques: new Map(catalog.techniques.map((t) => [t.id, t])) })
    expect(md).toContain('Cream the garlic, then Creaming again.')
    expect(md).toContain('- Add 20 ml olive oil.')
  })

  it('credits a web source and lists notes and open questions when there are some', () => {
    const input = makeRecipeInput() as Record<string, any>
    input.source = { kind: 'original', title: 'A page', author: 'A. Cook', url: 'https://example.com/r' }
    input.notes = ['Keeps for two days.']
    input.open_questions = ['Is it salty enough?']
    const md = recipeToMarkdown(inputFor(Recipe.parse(input)))
    expect(md).toContain('**Source:** [A page](https://example.com/r) by A. Cook')
    expect(md).toContain('## Notes\n\n- Keeps for two days.')
    expect(md).toContain('## Open questions\n\n- Is it salty enough?')
  })

  it('leaves out sections that have nothing in them', () => {
    const md = recipeToMarkdown(inputFor())
    expect(md).not.toContain('## Notes')
    expect(md).not.toContain('## Open questions')
    expect(md).not.toContain('**Source:**')
  })
})
