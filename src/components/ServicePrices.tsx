import {
  inrPrice,
  LANDSCAPE_TYPES,
  MAINTENANCE_EXTRAS,
  MAINTENANCE_INCLUDES,
  MAINTENANCE_SLABS,
  MONTHLY_ABOVE,
  MONTHLY_PLANS,
  MONTHLY_VISITS,
  REPOT_PACKAGE,
} from '@/lib/prices'
import { PLANTS, PRICE_TIERS } from '@/lib/constants'

export type PriceBox = 'maintenance' | 'repot' | 'landscaping' | 'plants'

/**
 * Checkbox answers. Landscaping: `types` = LANDSCAPE_TYPES values, `extra` = approx. area in sq ft.
 * Bulk plants: `types` = PLANTS ids, `extra` = order size (a PRICE_TIERS name).
 */
export type PickAnswer = { types: string[]; extra: string }

const toggle = (a: PickAnswer, v: string): PickAnswer => ({ ...a, types: a.types.includes(v) ? a.types.filter((x) => x !== v) : [...a.types, v] })

const CheckCard = ({ name, value, on, onChange, title, sub, right }: { name: string; value: string; on: boolean; onChange: () => void; title: string; sub?: string; right?: string }) => (
  <label
    className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-3.5 py-3 transition ${
      on ? 'border-forest ring-1 ring-forest' : 'border-forest/15 hover:border-leaf'
    }`}
  >
    <input type="checkbox" name={name} value={value} checked={on} onChange={onChange} className="h-4 w-4 shrink-0 accent-forest" />
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-semibold text-forest">{title}</span>
        {right && <span className="whitespace-nowrap text-xs font-semibold text-forest">{right}</span>}
      </span>
      {sub && <span className="mt-0.5 block text-xs text-bark">{sub}</span>}
    </span>
  </label>
)

const Row = ({ label, value }: { label: string; value: string }) => (
  <li className="flex justify-between gap-3 border-b border-forest/10 py-1.5 last:border-0">
    <span>{label}</span>
    <span className="whitespace-nowrap font-semibold text-forest">{value}</span>
  </li>
)

const Choice = ({ name, checked, onChange, title, price, sub }: { name: string; checked: boolean; onChange: () => void; title: string; price: string; sub: string }) => (
  <label
    className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-white px-3.5 py-3 transition ${
      checked ? 'border-forest ring-1 ring-forest' : 'border-forest/15 hover:border-leaf'
    }`}
  >
    <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-1 accent-forest" />
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-semibold text-forest">{title}</span>
        <span className="whitespace-nowrap font-semibold text-forest">{price}</span>
      </span>
      <span className="mt-0.5 block text-xs text-bark">{sub}</span>
    </span>
  </label>
)

const Foot = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-xs text-bark">{children}</p>

/**
 * The price guide shown on the booking form for the chosen service. Prices come from lib/prices.ts.
 * It also holds the choice inside the box (`choice` / `onChoice`): one-time or monthly for garden maintenance
 * ('maintenance' / 'maintenance-monthly'), package or custom for repotting ('repot' / 'repot-custom').
 */
export function ServicePrices({
  box,
  choice,
  onChoice,
  landscape,
  onLandscape,
  plants,
  onPlants,
}: {
  box: PriceBox
  choice: string
  onChoice: (c: string) => void
  landscape?: PickAnswer
  onLandscape?: (a: PickAnswer) => void
  plants?: PickAnswer
  onPlants?: (a: PickAnswer) => void
}) {
  const monthly = choice === 'maintenance-monthly'
  const custom = choice === 'repot-custom'
  return (
    <div className="mt-3 rounded-2xl border border-forest/10 bg-cream p-4 text-sm text-ink sm:p-5" aria-live="polite">
      {box === 'maintenance' && (
        <fieldset>
          <legend className="font-semibold text-forest">Garden maintenance – choose one</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Choice
              name="maintenance_choice"
              checked={!monthly}
              onChange={() => onChoice('maintenance')}
              title="One-time visit"
              price={`From ₹${MAINTENANCE_SLABS.at(-1)!.rate}/sq ft`}
              sub="A single visit, priced by garden size"
            />
            <Choice
              name="maintenance_choice"
              checked={monthly}
              onChange={() => onChoice('maintenance-monthly')}
              title="Monthly plan"
              price={`From ${inrPrice(MONTHLY_PLANS[0].price)}/month`}
              sub={`${MONTHLY_VISITS} visits a month`}
            />
          </div>
          <p className="mt-3 text-bark">Standard package includes {MAINTENANCE_INCLUDES.join(', ').toLowerCase()}.</p>
          {!monthly ? (
            <ul className="mt-2">
              {MAINTENANCE_SLABS.map((s) => (
                <Row key={s.label} label={s.label} value={`₹${s.rate}/sq ft`} />
              ))}
            </ul>
          ) : (
            <>
              <ul className="mt-2">
                {MONTHLY_PLANS.map((m) => (
                  <Row key={m.label} label={m.label} value={`${inrPrice(m.price)}/month`} />
                ))}
              </ul>
              <p className="mt-1 text-xs text-bark">{MONTHLY_ABOVE}.</p>
            </>
          )}
          <Foot>
            {MAINTENANCE_EXTRAS} Prices + 18% GST. Final price after the site visit.
          </Foot>
        </fieldset>
      )}

      {box === 'landscaping' && landscape && onLandscape && (
        <fieldset>
          <legend className="font-semibold text-forest">Which space? Choose one or more</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {LANDSCAPE_TYPES.map((t) => (
              <CheckCard
                key={t.value}
                name="garden_types"
                value={t.value}
                on={landscape.types.includes(t.value)}
                onChange={() => onLandscape(toggle(landscape, t.value))}
                title={t.label}
                right={`₹${t.min} – ${t.max}/sq ft`}
              />
            ))}
          </div>
          <label className="mt-3 block font-medium text-forest">
            Approx. area (sq ft) <span className="font-normal text-bark">(optional)</span>
            <input
              name="area"
              type="number"
              inputMode="numeric"
              min={1}
              value={landscape.extra}
              onChange={(e) => onLandscape({ ...landscape, extra: e.target.value })}
              placeholder="E.g. 500"
              className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/30 sm:w-48"
            />
          </label>
          <Foot>Price range per sq ft. The final price depends on the design, plants and site; we confirm it after the site visit. Prices + 18% GST.</Foot>
        </fieldset>
      )}

      {box === 'plants' && plants && onPlants && (
        <fieldset>
          <legend className="font-semibold text-forest">Which plants? Choose one or more</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {PLANTS.map((p) => (
              <CheckCard
                key={p.id}
                name="plant_types"
                value={p.id}
                on={plants.types.includes(p.id)}
                onChange={() => onPlants(toggle(plants, p.id))}
                title={p.name}
                sub={p.sizes.join(' · ')}
              />
            ))}
          </div>
          <p className="mt-3 font-medium text-forest">
            How many plants? <span className="font-normal text-bark">(optional)</span>
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {PRICE_TIERS.map((t) => {
              const on = plants.extra === t.name
              return (
                <label
                  key={t.name}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border bg-white px-3 py-2.5 transition ${
                    on ? 'border-forest ring-1 ring-forest' : 'border-forest/15 hover:border-leaf'
                  }`}
                >
                  <input
                    type="radio"
                    name="plant_qty"
                    checked={on}
                    onChange={() => onPlants({ ...plants, extra: t.name })}
                    className="mt-1 accent-forest"
                  />
                  <span>
                    <span className="block font-semibold text-forest">{t.name}</span>
                    <span className="block text-xs text-bark">{t.qty}</span>
                  </span>
                </label>
              )
            })}
          </div>
          <Foot>Prices depend on plant size, quantity and season; bigger orders get a better rate. We share the price on the call.</Foot>
        </fieldset>
      )}

      {box === 'repot' && (
        <fieldset>
          <legend className="font-semibold text-forest">Repotting – choose one</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Choice
              name="repot_choice"
              checked={!custom}
              onChange={() => onChoice('repot')}
              title="Repotting package"
              price={inrPrice(REPOT_PACKAGE.price)}
              sub={`Up to ${REPOT_PACKAGE.maxPots} pots, pot size up to ${REPOT_PACKAGE.maxPotInches}" across the top`}
            />
            <Choice
              name="repot_choice"
              checked={custom}
              onChange={() => onChoice('repot-custom')}
              title="Custom"
              price="Quote"
              sub={`More than ${REPOT_PACKAGE.maxPots} pots, or pots bigger than ${REPOT_PACKAGE.maxPotInches}"`}
            />
          </div>
          {!custom ? (
            <>
              <p className="mt-3 text-bark">The package includes:</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {REPOT_PACKAGE.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <Foot>+ 18% GST.</Foot>
            </>
          ) : (
            <>
              <p className="mt-3 text-bark">Tell us how many pots and their sizes in the box below, and we&apos;ll send you a quote.</p>
              <Foot>Includes the team, transport, potting mix, watering and clean-up. Prices + 18% GST.</Foot>
            </>
          )}
        </fieldset>
      )}
    </div>
  )
}
