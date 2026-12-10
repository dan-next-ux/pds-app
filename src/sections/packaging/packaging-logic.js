import { COMMONALITY, CARTON_PRESETS, WAREHOUSE_PACK_PRESETS } from 'src/_mock/packaging';

// Packaging & Presentation rules, ported from the PDS prototype (js/plp-app.js:
// updatePackCommon, syncRetailPackaging, clearRetailPackaging, toggleRetailPackagingUI,
// updateHangBox, updateCartonType/toggleCartonReason, applyWhPackPreset,
// applyCartonSectionEstimateLock). State shape: see emptyPackaging() in src/_mock/packaging.js.

export const CHANNELS = ['online', 'retail'];

const NSTANDARD = 'NStandard';

// Which sections show a Retail column. Uncommon Labelling splits only the labelling
// codes; Uncommon Packaging also splits carton and packed-item details.
export function retailColumns(commonality) {
  const labelling = commonality === COMMONALITY.uncommonLabelling || commonality === COMMONALITY.uncommonPackaging;
  return { labelling, packaging: commonality === COMMONALITY.uncommonPackaging };
}

// With a single column the prototype heads it "Brand"; once split, "Online" vs "Retail".
export const onlineHeading = (split) => (split ? 'Online' : 'Brand');

const RETAIL_LABELLING_KEYS = ['label', 'wh', 'hanger', 'pos', 'mainPos', 'comments'];

export function setCommonality(state, commonality) {
  const retail = { ...state.retail };

  if (commonality === COMMONALITY.uncommonLabelling) {
    // Retail POS can't be inherited from the brand, so it starts empty; the rest copies the brand.
    retail.pos = '';
    retail.mainPos = '';
    ['label', 'comments', 'wh', 'hanger'].forEach((key) => {
      retail[key] = state.online[key];
    });
  } else {
    // Common or Uncommon Packaging: retail labelling starts fresh.
    RETAIL_LABELLING_KEYS.forEach((key) => {
      retail[key] = '';
    });
  }

  return { ...state, commonality, retail };
}

export const setField = (state, key, value) => ({ ...state, [key]: value });

export const setChannelField = (state, channel, key, value) => ({
  ...state,
  [channel]: { ...state[channel], [key]: value },
});

// One Hanging/Boxed choice covers both channels. Hanging items ship one per carton.
export function setHangBox(state, hangBox) {
  if (hangBox !== 'Hanging') return { ...state, hangBox };
  return {
    ...state,
    hangBox,
    online: { ...state.online, unitsCarton: 1 },
    retail: { ...state.retail, unitsCarton: 1 },
  };
}

// The online warehouse code also fills the online packed-item size.
export function setWarehouseCode(state, wh) {
  const preset = WAREHOUSE_PACK_PRESETS[wh];
  return {
    ...state,
    online: {
      ...state.online,
      wh,
      packH: preset ? preset.h : '',
      packW: preset ? preset.w : '',
      packD: preset ? preset.d : '',
    },
  };
}

// Preset cartons fill their known size; NStandard clears it for manual entry.
// Leaving NStandard clears that channel's carton reason.
export function setCartonType(state, channel, cartonType) {
  const preset = CARTON_PRESETS[cartonType];
  const next = { ...state[channel], cartonType };

  if (cartonType !== NSTANDARD) next.cartonReason = '';
  if (preset) Object.assign(next, { cartonH: preset.h, cartonW: preset.w, cartonD: preset.d, cartonWt: preset.wt });
  else if (cartonType === NSTANDARD) Object.assign(next, { cartonH: '', cartonW: '', cartonD: '', cartonWt: '' });

  return { ...state, [channel]: next };
}

export const isCustomCarton = (channelState) => channelState.cartonType === NSTANDARD;

export const cartonPreset = (cartonType) => CARTON_PRESETS[cartonType];

// Carton reason and dimension rows only appear when a visible channel uses a custom carton;
// each channel's cells are editable only for its own custom carton.
export function cartonRows(state) {
  const { packaging } = retailColumns(state.commonality);
  const online = isCustomCarton(state.online);
  const retail = packaging && isCustomCarton(state.retail);
  return { show: online || retail, editable: { online, retail } };
}

// ----------------------------------------------------------------------
// Missing-data tracking. The prototype treats this tab as optional for item
// completeness but still flags these fields; retail ones count only when that
// column is shown, carton sizes only for a custom carton, locked sections not at all.

const filled = (value) => value !== '' && value != null;

export function missingBySection(state, flags) {
  const { labelling, packaging } = retailColumns(state.commonality);
  const channels = (split) => (split ? CHANNELS : ['online']);
  const count = (values) => values.filter((value) => !filled(value)).length;
  const locked = !flags.hasEstimate;

  return {
    common: count([state.commonality, state.hangBox, state.pickQty]),
    labelling: count(channels(labelling).flatMap((c) => ['label', 'wh', 'mainPos', 'pos'].map((k) => state[c][k]))),
    carton: locked
      ? 0
      : count(
          channels(packaging).flatMap((c) => [
            state[c].cartonType,
            state[c].unitsCarton,
            ...(isCustomCarton(state[c]) ? ['cartonH', 'cartonW', 'cartonD', 'cartonWt'].map((k) => state[c][k]) : []),
          ])
        ),
    packed: count([
      ...channels(packaging).map((c) => state[c].hanger),
      ...['packH', 'packW', 'packD', 'packWt'].map((k) => state.online[k]),
      ...(packaging ? ['packH', 'packW', 'packD', 'packWt'].map((k) => state.retail[k]) : []),
    ]),
    warehouse: locked ? 0 : count([state.conveyable, state.breakable, state.slashRisk]),
  };
}
