import { formatNutrition, NUTRITION_ROWS, type NutritionEstimate } from '../recipe/nutrition'

/** Estimated nutrition per serving, with a note on how much of the recipe the estimate covers. */
export function NutritionTable({
  estimate,
  names,
}: {
  estimate: NutritionEstimate
  names: ReadonlyMap<string, string>
}) {
  return (
    <div className="space-y-2">
      <table className="w-full text-sm">
        <caption className="sr-only">Estimated nutrition per serving</caption>
        <tbody>
          {NUTRITION_ROWS.map(({ key, label, unit }) => (
            <tr key={key} className="border-b last:border-0">
              <th
                scope="row"
                className={`py-1 text-left font-normal ${label.startsWith('of which') ? 'pl-4 text-muted-foreground' : ''}`}
              >
                {label}
              </th>
              <td className="py-1 text-right tabular-nums">{formatNutrition(estimate.perServing[key], unit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-muted-foreground">
        Estimate from typical values, covering {Math.round(estimate.coverage * 100)}% of the ingredients by weight
        {estimate.missing.length > 0 ? `; left out: ${estimate.missing.map((m) => names.get(m) ?? m).join(', ')}` : ''}.
      </p>
    </div>
  )
}
