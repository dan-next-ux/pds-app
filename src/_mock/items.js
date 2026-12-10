// Placeholder data matching the Figma frame. Replace with API data later.
// status: 'complete' | 'missing' | 'error'
// issue: what needs doing next; issueTab: the item tab (itemNavData path) where it's fixed.

export const ITEMS = [
  { id: 'G21274', rank: 1, name: 'EASY ROSE JKT PORT', colour: 'Berry Red', retailPrice: 45, margin: 53.6, status: 'complete' },
  { id: 'G21813', rank: 2, name: 'N BCLE SILV SPRK JKT', colour: 'Silver', retailPrice: 85, margin: 53.6, status: 'complete' },
  { id: 'G38525', rank: 3, name: 'PVE AW25 BURG', colour: 'Burgundy Red', retailPrice: 55, margin: 63.9, status: 'missing' },
  { id: 'G43913', rank: 4, name: 'MILITARY JACKET', colour: 'Black', retailPrice: 89, margin: 53.6, status: 'missing' },
  { id: 'G44003', rank: 5, name: 'N CREPE RED DB JKT', colour: 'Red', retailPrice: 140, margin: 65.6, status: 'error', issue: 'No Supplier confirmed', issueTab: 'costing' },
];

export const SUMMARY = {
  averageMargin: 62.3,
  marginVsTarget: 2.3, // positive = above target
};
