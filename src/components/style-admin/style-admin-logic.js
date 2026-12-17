import { DATA_COMPLETE_REQUIRED } from 'src/_mock/style-admin';

export const isMissing = (value) => value == null || String(value).trim() === '';

// Required fields (the ones Data Complete checks) that are still empty.
export const missingFields = (state) => DATA_COMPLETE_REQUIRED.filter((field) => isMissing(state[field.key]));
