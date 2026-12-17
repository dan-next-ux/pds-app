import { COMMONALITY, CARTON_TYPES, WAREHOUSE_PACK_PRESETS } from 'src/_mock/packaging';

// Packaging & Presentation rules, ported from the PDS prototype (js/plp-app.js:
// updatePackCommon, syncRetailPackaging, clearRetailPackaging, toggleRetailPackagingUI,
// updateHangBox, updateCartonType/toggleCartonReason, applyWhPackPreset,
// applyCartonSectionEstimateLock). State shape: see emptyPackaging() in src/_mock/packaging.js.

export const CHANNELS = ['online', 'retail'];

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
    cartons: state.cartons.map((option) => ({
      ...option,
      online: { ...option.online, unitsCarton: 1 },
      retail: { ...option.retail, unitsCarton: 1 },
    })),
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

// Carton details are per option (state.cartons[i]), per channel.

export const cartonType = (value) => CARTON_TYPES.find((type) => type.value === value);

export const isNonStandardCarton = (carton) => !!cartonType(carton.cartonType)?.nonStandard;

export const needsCartonReason = (carton) => !!cartonType(carton.cartonType)?.reasonRequired;

// Choosing a type fills its size and clears the reason. A non-standard type's size is only a
// starting point for keying in, so its zeros start empty rather than looking filled in.
function withCartonType(carton, value) {
  const type = cartonType(value);
  const size = (n) => (!type || (type.nonStandard && !n) ? '' : n);
  return {
    ...carton,
    cartonType: value,
    cartonReason: '',
    cartonH: size(type?.h),
    cartonW: size(type?.w),
    cartonD: size(type?.d),
    cartonWt: size(type?.wt),
  };
}

// The collapsed row's label: the type with its size folded in, e.g.
// "BDCM1 - 40cm x 30cm x 60cm 695kg". Just the type until the size is complete.
export function foldedCartonLabel(carton) {
  const { cartonType: value, cartonH, cartonW, cartonD, cartonWt } = carton;
  if (!value || [cartonH, cartonW, cartonD, cartonWt].some((n) => n === '' || n == null)) return value;
  return `${value} - ${cartonH}cm x ${cartonW}cm x ${cartonD}cm ${cartonWt}kg`;
}

const withCartonField = (key, value) => (carton) =>
  key === 'cartonType' ? withCartonType(carton, value) : { ...carton, [key]: value };

// Sets one carton field for the given options (one id, or several for a bulk fill).
export function setCartonField(state, optionIds, channel, key, value) {
  const ids = new Set([optionIds].flat());
  const apply = withCartonField(key, value);
  return {
    ...state,
    cartons: state.cartons.map((option) => (ids.has(option.id) ? { ...option, [channel]: apply(option[channel]) } : option)),
  };
}

// The value every option shares for a carton field, or '' when they differ (Compare's single row).
export function sharedCartonValue(state, channel, key) {
  const values = new Set(state.cartons.map((option) => option[channel][key]));
  return values.size === 1 ? [...values][0] : '';
}

export const setAllCartons = (state, channel, key, value) =>
  setCartonField(
    state,
    state.cartons.map((option) => option.id),
    channel,
    key,
    value
  );

// ----------------------------------------------------------------------
// Missing-data tracking. The prototype treats this tab as optional for item
// completeness but still flags these fields; retail ones count only when that
// column is shown, carton sizes only for a non-standard carton (per option, both channels),
// locked sections not at all.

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
          state.cartons.flatMap((option) =>
            CHANNELS.flatMap((c) => [
              option[c].cartonType,
              option[c].unitsCarton,
              ...(isNonStandardCarton(option[c]) ? ['cartonH', 'cartonW', 'cartonD', 'cartonWt'].map((k) => option[c][k]) : []),
              ...(needsCartonReason(option[c]) ? [option[c].cartonReason] : []),
            ])
          )
        ),
    packed: count([
      ...channels(packaging).map((c) => state[c].hanger),
      ...['packH', 'packW', 'packD', 'packWt'].map((k) => state.online[k]),
      ...(packaging ? ['packH', 'packW', 'packD', 'packWt'].map((k) => state.retail[k]) : []),
    ]),
    warehouse: locked ? 0 : count([state.conveyable, state.breakable, state.slashRisk]),
  };
}
