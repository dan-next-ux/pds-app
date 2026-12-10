// Placeholder sales estimates matching the Figma frame. Replace with API data later.
// Per item and channel: returns rate (%) and, per selling period, weekly and phase units.

export const ESTIMATE_PERIODS = [
  { id: 'jan', label: 'Jan' },
  { id: 'feb', label: 'Feb' },
  { id: 'mar-apr', label: 'Mar-Apr' },
  { id: 'apr-may', label: 'Apr-May' },
  { id: 'jun', label: 'Jun' },
];

export const ESTIMATE_CHANNELS = [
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

export const getEstimate = (itemId, channel) => (channel === 'online' ? ONLINE : RETAIL)[itemId] ?? EMPTY;
