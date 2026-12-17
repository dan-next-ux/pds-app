// Placeholder sales estimates matching the Figma frame. Replace with API data later.
// Per item and channel: returns rate (%) and, per selling period, weekly and phase units.

export const ESTIMATE_PERIODS = [
  { id: 'jan', label: 'Jan' },
  { id: 'feb', label: 'Feb' },
  { id: 'mar-apr', label: 'Mar-Apr' },
  { id: 'apr-may', label: 'Apr-May' },
  { id: 'jun', label: 'Jun' },
];

// 'all' isn't a channel of its own: it combines Retail and Online (see getEstimate).
export const ESTIMATE_CHANNELS = [
  { id: 'all', label: 'All' },
  { id: 'retail', label: 'Retail' },
  { id: 'online', label: 'Online' },
];

// [weekly, phase] per period, in ESTIMATE_PERIODS order.
const RETAIL = {
  G21274: { returns: 43.4, periods: [[252, 1260], [4643, 4643], [4643, 4643], [4643, 4643], [4643, 4643]] },
  G21813: { returns: 0, periods: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]] },
  G38525: { returns: 53.6, periods: [[274, 1369], [182, 911], [45, 227], [0, 0], [0, 0]] },
  G43913: { returns: 63.9, periods: [[23, 113], [15, 74], [11, 57], [0, 0], [0, 0]] },
  G44003: { returns: 65.6, periods: [[23, 113], [22, 108], [17, 87], [0, 0], [0, 0]] },
};

// Online isn't in the design; illustrative figures until real data arrives.
const ONLINE = {
  G21274: { returns: 48.2, periods: [[118, 590], [2190, 2190], [2190, 2190], [2190, 2190], [2190, 2190]] },
  G21813: { returns: 0, periods: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]] },
  G38525: { returns: 58.1, periods: [[131, 655], [87, 436], [22, 109], [0, 0], [0, 0]] },
  G43913: { returns: 66.4, periods: [[11, 54], [7, 35], [5, 27], [0, 0], [0, 0]] },
  G44003: { returns: 69.0, periods: [[12, 58], [11, 55], [9, 44], [0, 0], [0, 0]] },
};

const EMPTY = { returns: 0, periods: ESTIMATE_PERIODS.map(() => [0, 0]) };

const channelEstimate = (itemId, channel) => (channel === 'online' ? ONLINE : RETAIL)[itemId] ?? EMPTY;

// Total units sold over the season, used to weight the combined returns rate.
const totalUnits = (estimate) => estimate.periods.reduce((sum, [, phase]) => sum + phase, 0);

// Retail + Online: units add up; the returns rate is the average of the two,
// weighted by each channel's units, so the bigger channel counts for more.
const combineEstimates = (a, b) => {
  const weightA = totalUnits(a);
  const weightB = totalUnits(b);
  const weight = weightA + weightB;
  return {
    returns: weight ? (a.returns * weightA + b.returns * weightB) / weight : 0,
    periods: a.periods.map(([weekly, phase], index) => [weekly + b.periods[index][0], phase + b.periods[index][1]]),
  };
};

export const getEstimate = (itemId, channel) =>
  channel === 'all'
    ? combineEstimates(channelEstimate(itemId, 'retail'), channelEstimate(itemId, 'online'))
    : channelEstimate(itemId, channel);
