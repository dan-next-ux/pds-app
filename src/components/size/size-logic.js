import { SIZE_PLANS, SIZE_RANGES } from 'src/_mock/size';

// Size curves: the % of an item's stock per size, per channel (retail / online).

export const CHANNELS = [
  { id: 'retail', label: 'Retail', planKey: 'retailPlan' },
  { id: 'online', label: 'Online', planKey: 'onlinePlan' },
];

// Edited curves no longer follow a named plan, as in the legacy screen.
export const AD_HOC_PLAN = 'User Ad-Hoc Plan';

const MAIN_LENGTH = 'R';

export const getRange = (code) => SIZE_RANGES.find((range) => range.code === code);

// Sizes in display order: every Short size, then Regular, then Long, as the legacy screen lists them.
export const rangeSizes = (range) =>
  range ? range.lengths.flatMap((length) => length.sizes.map((size) => ({ id: `${size} ${length.id}`, label: `${size} ${length.id}`, length: length.id, size }))) : [];

const round1 = (value) => Math.round(value * 10) / 10;

// Spread 100% across the sizes so it rounds to exactly 100.0.
function normalise(weights) {
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (!total) return weights.map(() => 0);
  const values = weights.map((w) => round1((w / total) * 100));
  const drift = round1(100 - values.reduce((sum, v) => sum + v, 0));
  const largest = values.indexOf(Math.max(...values));
  values[largest] = round1(values[largest] + drift);
  return values;
}

// A named plan's curve over a range's sizes: a bell around the plan's peak on each length,
// with the main length getting most of the stock.
export function planCurve(channel, planName, sizes) {
  const plan = SIZE_PLANS[channel].find((p) => p.name === planName);
  if (!plan) return Object.fromEntries(sizes.map((s) => [s.id, 0]));

  const byLength = sizes.reduce((acc, s) => ({ ...acc, [s.length]: [...(acc[s.length] ?? []), s] }), {});
  const weights = sizes.map((s) => {
    const list = byLength[s.length];
    const position = list.length > 1 ? list.indexOf(s) / (list.length - 1) : 0.5;
    const bell = Math.exp(-((position - plan.peak) ** 2) / (2 * plan.spread ** 2));
    const share = s.length === MAIN_LENGTH ? 1 : (plan.otherLengths ?? 0);
    // The tails get nothing, so "Planned" can hide them.
    return bell < 0.2 ? 0 : bell * share;
  });

  const values = normalise(weights);
  return Object.fromEntries(sizes.map((s, i) => [s.id, values[i]]));
}

// The curve shown for an item and channel: its own edits, else its plan's curve.
export function itemCurve(item, channel, sizes) {
  return item.curves?.[channel] ?? planCurve(channel, item[CHANNELS.find((c) => c.id === channel).planKey], sizes);
}

export const curveTotal = (curve) => round1(Object.values(curve).reduce((sum, v) => sum + (Number(v) || 0), 0));

// ----------------------------------------------------------------------
// Edits (immutable).

export const setRange = (item, range) => ({ ...item, range, curves: undefined });

export function setPlan(item, channel, plan) {
  const { planKey } = CHANNELS.find((c) => c.id === channel);
  return { ...item, [planKey]: plan, curves: { ...item.curves, [channel]: undefined } };
}

// Editing a value turns the channel into an ad-hoc plan seeded from what was shown.
export function setSizeValue(item, channel, sizes, sizeId, value) {
  const { planKey } = CHANNELS.find((c) => c.id === channel);
  const current = itemCurve(item, channel, sizes);
  const number = value === '' ? 0 : round1(Number(value));
  return {
    ...item,
    [planKey]: AD_HOC_PLAN,
    curves: { ...item.curves, [channel]: { ...current, [sizeId]: number } },
  };
}
