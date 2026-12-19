import type { Ingredient, IngredientLine, Recipe, Tag, Technique, Tool } from '../schema'
import { estimateNutrition, formatNutrition, NUTRITION_ROWS } from './nutrition'
import { activeMinutes, computeSchedule, totalMinutes } from './schedule'
import { splitTokens } from './text'
import { describeQuantity, formatDuration, stepTiming } from './units'

export interface MarkdownInput {
  /** The recipe as it will be cooked, with any chosen swaps already applied (see `applySwaps`). */
  recipe: Recipe
  /** Servings the quantities are scaled to. */
  servings: number
  ingredients: ReadonlyMap<string, Ingredient>
  tools: ReadonlyMap<string, Tool>
  tags: ReadonlyMap<string, Tag>
  techniques?: ReadonlyMap<string, Technique>
}

const KIND_LABEL = { prep: 'Prep', cook: 'Cook', wait: 'Wait', serve: 'Serve' } as const

/** One ingredient line: `300 g basmati rice (note, optional)`. */
function ingredientLine(line: IngredientLine, factor: number, ingredients: ReadonlyMap<string, Ingredient>): string {
  const ingredient = ingredients.get(line.ingredient)
  const text = ingredient ? describeQuantity(line.quantity, factor, ingredient) : line.ingredient
  const extras = [line.note, line.optional ? 'optional' : undefined].filter(Boolean)
  return extras.length > 0 ? `${text} (${extras.join(', ')})` : text
}

/**
 * The whole recipe as Markdown, for pasting into notes or another tool: details, ingredients by component, equipment,
 * the method in the order written (with quantities filled in for the chosen servings and swaps), notes, open
 * questions and estimated nutrition. Technique markers become just the words as written.
 */
export function recipeToMarkdown({ recipe, servings, ingredients, tools, tags, techniques }: MarkdownInput): string {
  const factor = servings / recipe.servings
  const lines = new Map(recipe.components.flatMap((c) => c.ingredients).map((l) => [l.id, l]))

  /** Step prose with `{line}` replaced by quantity and name, `{line:name}` by the name, `[[t|words]]` by the words. */
  const prose = (text: string) =>
    splitTokens(text)
      .map((part) => {
        if (part.type === 'text') return part.value
        if (part.type === 'technique') return part.label ?? techniques?.get(part.id)?.name ?? part.id
        const line = lines.get(part.id)
        const ingredient = line && ingredients.get(line.ingredient)
        if (!line || !ingredient) return part.id
        return part.form === 'name' ? ingredient.name : describeQuantity(line.quantity, factor, ingredient)
      })
      .join('')

  const out: string[] = [`# ${recipe.title}`]
  if (recipe.summary) out.push('', `> ${recipe.summary}`)

  const schedule = computeSchedule(recipe)
  const facts = [
    `**Serves:** ${servings}`,
    `**Total time:** ${formatDuration(totalMinutes(schedule))}`,
    `**Hands-on:** ${formatDuration(activeMinutes(recipe))}`,
  ]
  out.push('', facts.join(' · '))
  if (recipe.tags.length > 0) out.push('', `**Tags:** ${recipe.tags.map((id) => tags.get(id)?.label ?? id).join(', ')}`)
  const source = recipe.source
  if (source && (source.title || source.author || source.url)) {
    const name = source.title ?? source.url ?? ''
    const linked = source.url ? `[${name}](${source.url})` : name
    out.push('', `**Source:** ${[linked, source.author ? `by ${source.author}` : ''].filter(Boolean).join(' ')}`)
  }

  out.push('', '## Ingredients')
  for (const component of recipe.components) {
    out.push('', `### ${component.title}`, '')
    for (const line of component.ingredients) out.push(`- ${ingredientLine(line, factor, ingredients)}`)
  }

  const toolIds = [...new Set(recipe.steps.flatMap((s) => s.tools.map((t) => t.tool)))]
  if (toolIds.length > 0) {
    out.push('', '## Equipment', '')
    for (const id of toolIds) out.push(`- ${tools.get(id)?.name ?? id}`)
  }

  out.push('', '## Method')
  recipe.steps.forEach((step, i) => {
    const meta = [
      KIND_LABEL[step.kind],
      stepTiming(step),
      step.temperature ? `${step.temperature.celsius} °C ${step.temperature.mode}` : null,
      step.heat ? `${step.heat} heat` : null,
      step.make_ahead ? 'can be done ahead' : null,
    ].filter(Boolean)
    out.push('', `### ${i + 1}. ${step.title}`, '', `_${meta.join(' · ')}_`, '', prose(step.text))
    if (step.substeps.length > 0) out.push('', ...step.substeps.map((sub) => `- ${prose(sub)}`))
    if (step.cue) out.push('', `**Look for:** ${step.cue}`)
    if (step.tools.length > 0) {
      const names = step.tools.map((t) => {
        const name = tools.get(t.tool)?.name ?? t.tool
        const alternatives = t.alternatives.map((a) => tools.get(a)?.name ?? a)
        const extras = [t.note, alternatives.length > 0 ? `or ${alternatives.join(' or ')}` : undefined].filter(Boolean)
        return extras.length > 0 ? `${name} (${extras.join('; ')})` : name
      })
      out.push('', `**Equipment:** ${names.join(', ')}`)
    }
  })

  if (recipe.notes.length > 0) out.push('', '## Notes', '', ...recipe.notes.map((n) => `- ${n}`))
  if (recipe.open_questions.length > 0)
    out.push('', '## Open questions', '', ...recipe.open_questions.map((q) => `- ${q}`))

  const nutrition = estimateNutrition(recipe, ingredients)
  if (nutrition) {
    out.push('', '## Nutrition per serving (estimate)', '')
    for (const { key, label, unit } of NUTRITION_ROWS)
      out.push(`- ${label}: ${formatNutrition(nutrition.perServing[key], unit)}`)
  }

  return `${out.join('\n')}\n`
}
