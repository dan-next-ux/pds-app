// Fabric & Material rules, ported from the PDS prototype (js/plp-app.js: syncSetParts,
// createDefaultSetPart, updateCompField, removeMaterial, add/removeComponent, care code and
// care label handlers, splitSetPart, copyAllFrom, calculateComposition).
//
// A "part" is one composition card: { key, type, qty, variant, fabricSetType, trimFastening,
// components: [{ key, type, materials: [{ key, material, percent }] }],
// care: [{ key, label, codes: [] }], copiedFromOther }.
// Garment mode only — the prototype's footwear mode is driven by Style Admin data.

import { MATERIALS, COMPONENT_TYPES } from 'src/_mock/fabric';

export const MAX_MATERIALS = 20;
export const MAX_COMPONENTS = COMPONENT_TYPES.length;
export const MIN_CARE_CODES = 3;
export const MAX_CARE_CODES = 7;

let nextKey = 0;
const newKey = (prefix) => `${prefix}-${nextKey++}`;

const blankMaterial = () => ({ key: newKey('m'), material: '', percent: 0 });
const blankComponent = () => ({ key: newKey('c'), type: '', materials: [blankMaterial()] });

const careGroup = (seed) => ({
  key: newKey('g'),
  label: seed?.label ?? '',
  codes: seed?.codes ? seed.codes.slice(0, MAX_CARE_CODES) : Array(MIN_CARE_CODES).fill(''),
});

// New cards inherit the first card's first care label, like the prototype.
export const createPart = (careSeed) => ({
  key: newKey('p'),
  type: '',
  qty: 1,
  variant: 1,
  fabricSetType: '',
  trimFastening: false,
  components: [blankComponent()],
  care: [careGroup(careSeed)],
  copiedFromOther: false,
});

// Deep copy with fresh keys (split / copy / extra care label).
const rekeyComponents = (components) =>
  components.map((c) => ({ ...c, key: newKey('c'), materials: c.materials.map((m) => ({ ...m, key: newKey('m') })) }));
const rekeyCare = (care) => care.map((g) => ({ ...g, key: newKey('g'), codes: [...g.codes] }));

// ----------------------------------------------------------------------
// Sets & Packs → composition cards

const toInt = (value) => parseInt(value, 10) || 0;

export const isSingleItem = (sets) => sets.total <= 1;

export const allSetTypesLoaded = (sets) => sets.parts.every((part) => part.type);

// One card per unique composition of each Sets & Packs row; existing cards are reused by position.
export function syncParts(sets, parts) {
  if (isSingleItem(sets)) {
    const base = parts[0] ?? createPart();
    return [{ ...base, qty: 1, variant: 1 }];
  }

  const careSeed = parts[0]?.care?.[0];
  const out = [];

  sets.parts.forEach((cfg) => {
    const unique = Math.max(1, toInt(cfg.uniqueComps));
    const cfgQty = Math.max(1, toInt(cfg.qty));
    const baseQty = Math.floor(cfgQty / unique);
    const remainder = cfgQty % unique;

    // Keep user-set quantities when they still add up to the row's pieces (e.g. a 3 + 1 split).
    const slice = parts.slice(out.length, out.length + unique);
    const qtysMatch = slice.reduce((sum, p) => sum + toInt(p?.qty), 0) === cfgQty;

    for (let v = 0; v < unique; v += 1) {
      const existing = parts[out.length];
      const part = existing ? { ...existing } : createPart(careSeed);
      part.type = cfg.type || '';
      if (!qtysMatch || !existing) part.qty = v < remainder ? baseQty + 1 : baseQty;
      part.variant = v + 1;
      out.push(part);
    }
  });

  return out;
}

// Sets & Packs rows the cards were last synced against. Like the prototype, cards are only
// re-synced when Sets & Packs changes, so quantities edited here survive (and can mismatch).
export const setsSignature = (sets) =>
  JSON.stringify([sets.total, sets.parts.map((p) => [p.type, p.qty, p.uniqueComps])]);

// Cards to show for the stored fabric state: stored as-is while Sets & Packs is unchanged.
export const resolveParts = (sets, fabric) =>
  fabric?.signature === setsSignature(sets) && fabric.parts.length
    ? fabric.parts
    : syncParts(sets, fabric?.parts ?? []);

// Index of the Sets & Packs row that owns card `index`.
export function owningSetRow(sets, index) {
  let counter = 0;
  for (let i = 0; i < sets.parts.length; i += 1) {
    const unique = Math.max(1, toInt(sets.parts[i].uniqueComps));
    if (counter + unique > index) return i;
    counter += unique;
  }
  return 0;
}

// ----------------------------------------------------------------------
// Composition text and completeness

export const componentTotal = (component) => component.materials.reduce((sum, m) => sum + toInt(m.percent), 0);

export const isPartComplete = (part) =>
  Boolean(part?.type) &&
  part.components.length > 0 &&
  part.components.every((c) => c.type && componentTotal(c) === 100);

const componentText = (component) => {
  const mats = component.materials.filter((m) => m.material && toInt(m.percent) > 0);
  return mats.length ? `${component.type} ${mats.map((m) => `${toInt(m.percent)}% ${m.material}`).join(', ')}` : '';
};

export function partCompositionText(part) {
  const texts = part.components
    .filter((c) => c.type && componentTotal(c) === 100)
    .map(componentText)
    .filter(Boolean);
  return texts.length ? `${texts.join('. ')}.` : '';
}

const SINGULAR = { Dresses: 'Dress', Tops: 'Top', Bottoms: 'Bottom', Jackets: 'Jacket', Accessories: 'Accessory' };
const partName = (type, count) =>
  count > 1 ? `${count} ${type === 'Waistcoat' ? 'Waistcoats' : type}` : (SINGULAR[type] ?? type);

// { valid, text } for the "Full Composition" footer. Identical type + composition pieces merge.
export function summarise(parts) {
  const groups = [];
  let valid = true;

  parts.forEach((part) => {
    if (!part.type) valid = false;
    part.components.forEach((c) => {
      if (!c.type || componentTotal(c) !== 100) valid = false;
    });

    const text = partCompositionText(part);
    if (!text) return;
    const existing = groups.find((g) => g.type === part.type && g.text === text);
    if (existing) existing.count += toInt(part.qty) || 1;
    else groups.push({ type: part.type, text, count: toInt(part.qty) || 1 });
  });

  const text = groups.map((g) => (g.type ? `${partName(g.type, g.count)}: ${g.text}` : g.text)).join(' ');
  return { valid, text };
}

// "Tops (3 of 4)" for types whose cards don't add up to the Sets & Packs pieces.
export function quantityMismatches(sets, parts) {
  const sums = {};
  parts.forEach((p) => {
    sums[p.type] = (sums[p.type] || 0) + toInt(p.qty);
  });
  return sets.parts
    .filter((cfg) => cfg.type && toInt(cfg.qty) && (sums[cfg.type] || 0) !== toInt(cfg.qty))
    .map((cfg) => `${cfg.type} (${sums[cfg.type] || 0} of ${toInt(cfg.qty)})`);
}

// ----------------------------------------------------------------------
// Edits. Each takes the synced parts and returns new parts; composition edits return
// { parts, duplicate } and reject a change that makes a card match another of the same type.

const replaceAt = (list, index, value) => list.map((item, i) => (i === index ? value : item));

const editPart = (parts, index, patch) =>
  replaceAt(parts, index, { ...parts[index], ...patch, copiedFromOther: false });

export const setPartField = (parts, index, field, value) => editPart(parts, index, { [field]: value });

export const setPartQty = (parts, index, value) => editPart(parts, index, { qty: Math.max(1, toInt(value)) });

const duplicatesAnother = (parts, index) => {
  const part = parts[index];
  const text = partCompositionText(part);
  if (!text || !part.type) return false;
  return parts.some((other, i) => i !== index && other.type === part.type && partCompositionText(other) === text);
};

function editComponent(parts, index, compIndex, change, { isCommit = false, materialChanged = false } = {}) {
  const part = parts[index];
  const before = part.components[compIndex];
  let component = change(before);

  // Rejected if the card now duplicates another card of the same type.
  const candidate = replaceAt(parts, index, { ...part, components: replaceAt(part.components, compIndex, component) });
  if (componentTotal(component) === 100 && duplicatesAnother(candidate, index)) {
    return { parts, duplicate: true };
  }

  // Partly filled: open the next material row once the last one has a material and a %.
  const total = componentTotal(component);
  const used = new Set(component.materials.map((m) => m.material).filter(Boolean));
  const last = component.materials[component.materials.length - 1];
  if (
    (isCommit || materialChanged) &&
    total > 0 &&
    total < 100 &&
    component.materials.length < MAX_MATERIALS &&
    MATERIALS.some((m) => !used.has(m)) &&
    last.material &&
    toInt(last.percent) > 0
  ) {
    component = { ...component, materials: [...component.materials, blankMaterial()] };
  }

  return { parts: editPart(parts, index, { components: replaceAt(part.components, compIndex, component) }), duplicate: false };
}

export const setComponentType = (parts, index, compIndex, type) =>
  editComponent(parts, index, compIndex, (c) => ({ ...c, type }));

export const setMaterial = (parts, index, compIndex, matIndex, material) =>
  editComponent(
    parts,
    index,
    compIndex,
    (c) => ({ ...c, materials: replaceAt(c.materials, matIndex, { ...c.materials[matIndex], material }) }),
    { materialChanged: true }
  );

export const setPercent = (parts, index, compIndex, matIndex, value) =>
  editComponent(
    parts,
    index,
    compIndex,
    (c) => ({
      ...c,
      materials: replaceAt(c.materials, matIndex, { ...c.materials[matIndex], percent: Math.round(Number(value) || 0) }),
    }),
    { isCommit: true }
  );

export function removeMaterial(parts, index, compIndex, matIndex) {
  const part = parts[index];
  const component = part.components[compIndex];

  // Drop the row and any empty rows, then re-open a blank row if the total is still short.
  let materials = component.materials.filter((m, i) => i !== matIndex && (m.material || toInt(m.percent) > 0));
  const total = materials.reduce((sum, m) => sum + toInt(m.percent), 0);
  const used = new Set(materials.map((m) => m.material).filter(Boolean));
  if (total !== 100 && materials.length < MAX_MATERIALS && MATERIALS.some((m) => !used.has(m))) {
    materials = [...materials, blankMaterial()];
  }
  if (!materials.length) materials = [blankMaterial()];

  return editPart(parts, index, { components: replaceAt(part.components, compIndex, { ...component, materials }) });
}

export const addComponent = (parts, index) =>
  parts[index].components.length >= MAX_COMPONENTS
    ? parts
    : editPart(parts, index, { components: [...parts[index].components, blankComponent()] });

export const removeComponent = (parts, index, compIndex) =>
  parts[index].components.length <= 1
    ? parts
    : editPart(parts, index, { components: parts[index].components.filter((_, i) => i !== compIndex) });

// Care labels

const editCare = (parts, index, groupIndex, change) =>
  editPart(parts, index, { care: replaceAt(parts[index].care, groupIndex, change(parts[index].care[groupIndex])) });

export const setCareLabel = (parts, index, groupIndex, label) =>
  editCare(parts, index, groupIndex, (g) => ({ ...g, label }));

export const setCareCode = (parts, index, groupIndex, codeIndex, code) =>
  editCare(parts, index, groupIndex, (g) => ({ ...g, codes: replaceAt(g.codes, codeIndex, code) }));

export const addCareCode = (parts, index, groupIndex) =>
  editCare(parts, index, groupIndex, (g) => (g.codes.length >= MAX_CARE_CODES ? g : { ...g, codes: [...g.codes, ''] }));

// Only codes after the first three can be removed; at least three rows always show.
export const removeCareCode = (parts, index, groupIndex, codeIndex) =>
  editCare(parts, index, groupIndex, (g) => {
    if (codeIndex < MIN_CARE_CODES) return g;
    const codes = g.codes.filter((_, i) => i !== codeIndex);
    while (codes.length < MIN_CARE_CODES) codes.push('');
    return { ...g, codes };
  });

// A new care label section starts as a copy of the first, to overwrite.
export const addCareGroup = (parts, index) =>
  editPart(parts, index, { care: [...parts[index].care, ...rekeyCare([parts[index].care[0]])] });

export const removeCareGroup = (parts, index, groupIndex) =>
  groupIndex <= 0 ? parts : editPart(parts, index, { care: parts[index].care.filter((_, i) => i !== groupIndex) });

// Split one piece into its own card (same data, qty 1) straight after the source card.
// The caller also adds one unique composition to the owning Sets & Packs row.
export function splitPart(parts, index) {
  const source = parts[index];
  if (toInt(source.qty) <= 1) return parts;

  const copy = {
    ...source,
    key: newKey('p'),
    qty: 1,
    components: rekeyComponents(source.components),
    care: rekeyCare(source.care),
    copiedFromOther: false,
  };
  const next = replaceAt(parts, index, { ...source, qty: toInt(source.qty) - 1 });
  next.splice(index + 1, 0, copy);
  return next;
}

// Copy fabric type, fastenings, components and care labels from a complete card.
export function copyPart(parts, targetIndex, sourceIndex) {
  const source = parts[sourceIndex];
  const target = parts[targetIndex];
  if (!isPartComplete(source)) return { parts, duplicate: false };

  const text = partCompositionText(source);
  if (
    text &&
    target.type &&
    parts.some((other, i) => i !== targetIndex && other.type === target.type && partCompositionText(other) === text)
  ) {
    return { parts, duplicate: true };
  }

  return {
    parts: replaceAt(parts, targetIndex, {
      ...target,
      fabricSetType: source.fabricSetType,
      trimFastening: source.trimFastening,
      components: rekeyComponents(source.components),
      care: rekeyCare(source.care),
      copiedFromOther: true,
    }),
    duplicate: false,
  };
}

// Complete cards a given card can copy from, labelled like the prototype.
export function copySources(parts, targetIndex) {
  const typeIndex = {};
  const indexed = parts.map((p) => {
    typeIndex[p.type || 'Unspecified'] = (typeIndex[p.type || 'Unspecified'] || 0) + 1;
    return { type: p.type || 'Unspecified', typeIdx: typeIndex[p.type || 'Unspecified'] };
  });

  const sources = parts
    .map((p, i) => ({ index: i, ...indexed[i] }))
    .filter(({ index }) => index !== targetIndex && isPartComplete(parts[index]));

  const counts = {};
  sources.forEach((s) => {
    counts[s.type] = (counts[s.type] || 0) + 1;
  });

  return sources.map((s) => ({
    index: s.index,
    label: counts[s.type] > 1 ? `Copy from ${s.type} - Composition ${s.typeIdx}` : `Copy from ${s.type}`,
  }));
}
