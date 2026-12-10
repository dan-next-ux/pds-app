import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, useParams } from 'react-router';

import { useItemSets } from 'src/store/item-sets';
import { itemPath } from 'src/layouts/nav-config';
import { Iconify } from 'src/components/iconify/iconify';
import { useItemPackaging } from 'src/store/item-packaging';
import { FIELD_HEIGHT, CollapsibleCard, FieldRow, NumberField, SelectField, fieldSx, labelIdFor, toggleInSet } from 'src/sections/item/item-form';
import {
  YES_NO_OPTIONS,
  MAIN_POS_OPTIONS,
  HANG_BOX_OPTIONS,
  POS_CONV_OPTIONS,
  getPackagingFlags,
  LABEL_CODE_OPTIONS,
  COMMONALITY_OPTIONS,
  CARTON_TYPE_OPTIONS,
  WAREHOUSE_CODE_OPTIONS,
} from 'src/_mock/packaging';

import {
  setField,
  cartonRows,
  setHangBox,
  cartonPreset,
  onlineHeading,
  setCartonType,
  retailColumns,
  setCommonality,
  setChannelField,
  setWarehouseCode,
  missingBySection,
} from '../packaging-logic';

const LABEL_WIDTH = 240;

// Full-width number cells read better left-aligned, like the other values.
const leftAlignSx = { '& .MuiInputBase-input': { justifyContent: 'flex-start', textAlign: 'left' } };

const toOptions = (options) => options.map((option) => ({ value: option, label: option }));

const readOnlySx = {
  '& .MuiOutlinedInput-root': { bgcolor: 'background.neutral' },
  '& .MuiInputBase-input': { color: 'text.secondary', WebkitTextFillColor: 'unset' },
};

// Screen-reader-only text.
const visuallyHidden = {
  position: 'absolute',
  // Pixel strings: in `sx`, a bare 1 means 100%.
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: 0,
  border: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

const LOCK_MESSAGE = (section) =>
  `This item has no cost estimate for the selected season, so ${section} fields can't be edited.`;

// ----------------------------------------------------------------------

function MissingChip({ count }) {
  if (!count) return null;

  return (
    <Box
      component="span"
      sx={(theme) => ({
        ml: 1,
        px: 0.75,
        height: 24,
        display: 'inline-flex',
        alignItems: 'center',
        verticalAlign: 'middle',
        borderRadius: 0.75,
        bgcolor: 'warning.lighter',
        color: 'warning.darker',
        ...theme.typography.caption,
        fontWeight: theme.typography.fontWeightBold,
      })}
    >
      {count}
      <Box component="span" sx={visuallyHidden}>
        {` required ${count === 1 ? 'field' : 'fields'} missing`}
      </Box>
    </Box>
  );
}

function LockIcon({ message }) {
  return (
    <Tooltip title={message} arrow>
      <Box
        component="span"
        tabIndex={0}
        aria-label={message}
        sx={{ ml: 1, display: 'inline-flex', verticalAlign: 'middle', color: 'text.secondary' }}
      >
        <Iconify icon="lucide:lock" width={18} />
      </Box>
    </Tooltip>
  );
}

function SectionTitle({ title, missing, lockedMessage }) {
  return (
    <>
      {title}
      {lockedMessage && <LockIcon message={lockedMessage} />}
      <MissingChip count={missing} />
    </>
  );
}

function RequiredLabel({ children, required }) {
  return (
    <>
      {children}
      {required && (
        <Box component="span" aria-hidden sx={{ color: 'warning.darker', ml: 0.25 }}>
          *
        </Box>
      )}
    </>
  );
}

// Read-only value shown in place of a control (locked sections, derived values).
function ReadOnlyValue({ id, value, ariaLabel }) {
  return (
    <TextField
      fullWidth
      id={id}
      value={value ?? ''}
      sx={[fieldSx, readOnlySx]}
      slotProps={{ htmlInput: { readOnly: true, tabIndex: -1, 'aria-label': ariaLabel } }}
    />
  );
}

function TextValueField({ id, value, onChange, readOnly, ariaLabel, multiline }) {
  return (
    <TextField
      fullWidth
      id={id}
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value)}
      multiline={multiline}
      minRows={multiline ? 2 : undefined}
      sx={[
        fieldSx,
        multiline && {
          '& .MuiOutlinedInput-root': { height: 'auto', py: 1 },
          '& .MuiInputBase-input': { height: 'auto', lineHeight: 1.5, py: 0 },
        },
        readOnly && readOnlySx,
      ]}
      slotProps={{ htmlInput: { readOnly, tabIndex: readOnly ? -1 : undefined, 'aria-label': ariaLabel } }}
    />
  );
}

// ----------------------------------------------------------------------
// Brand/Online vs Retail grid. With `split` off it shows one "Brand" column.

const gridSx = (split) => ({
  display: 'grid',
  gridTemplateColumns: split ? `${LABEL_WIDTH}px minmax(0, 1fr) minmax(0, 1fr)` : `${LABEL_WIDTH}px minmax(0, 1fr)`,
  columnGap: 2,
  alignItems: 'center',
});

function ChannelHeadings({ split }) {
  const headingSx = { typography: 'caption', fontWeight: 600, color: 'text.secondary' };

  return (
    <Box sx={[gridSx(split), { pb: 0.5 }]} aria-hidden>
      <span />
      <Box sx={headingSx}>{onlineHeading(split)}</Box>
      {split && <Box sx={headingSx}>Retail</Box>}
    </Box>
  );
}

function ChannelRow({ label, required, hint, split, render }) {
  const baseId = useId();
  const ids = { online: `${baseId}-online`, retail: `${baseId}-retail` };
  const plainLabel = typeof label === 'string' ? label : undefined;

  return (
    <Box sx={[gridSx(split), { minHeight: FIELD_HEIGHT }]}>
      <Box sx={{ minWidth: 0 }}>
        <Typography component="label" id={labelIdFor(ids.online)} htmlFor={ids.online} variant="body1" sx={{ display: 'block' }}>
          <RequiredLabel required={required}>{label}</RequiredLabel>
        </Typography>
        {hint}
      </Box>
      <Box sx={{ minWidth: 0 }}>{render('online', ids.online, split ? `${plainLabel} (${onlineHeading(split)})` : plainLabel)}</Box>
      {split && <Box sx={{ minWidth: 0 }}>{render('retail', ids.retail, `${plainLabel} (Retail)`)}</Box>}
    </Box>
  );
}

// ----------------------------------------------------------------------

function LockedTab() {
  return (
    <Card
      sx={{
        py: 10,
        px: 3,
        borderRadius: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          width: 80,
          height: 80,
          mb: 1,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.disabled',
          bgcolor: 'background.neutral',
        }}
      >
        <Iconify icon="lucide:lock" width={36} />
      </Box>
      <Typography variant="h6" component="h2">
        Packaging &amp; Presentation Locked
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
        This item has no size range set for this season, so Packaging &amp; Presentation can’t be accessed.
      </Typography>
    </Card>
  );
}

function PackagingForm({ itemId }) {
  const [state, update] = useItemPackaging(itemId);
  const [sets] = useItemSets(itemId);
  const [expanded, setExpanded] = useState(() => new Set(['common', 'labelling', 'carton', 'packed']));

  const flags = getPackagingFlags(itemId);
  const ids = { commonality: useId(), hangBox: useId(), pickQty: useId(), conveyable: useId(), breakable: useId(), slashRisk: useId() };

  const toggle = (key) => () => setExpanded((prev) => toggleInSet(prev, key));
  const split = retailColumns(state.commonality);
  const carton = cartonRows(state);
  const missing = missingBySection(state, flags);
  const locked = !flags.hasEstimate;
  const hanging = state.hangBox === 'Hanging';

  const card = (key, title, children, lockedMessage) => (
    <CollapsibleCard
      key={key}
      title={<SectionTitle title={title} missing={missing[key]} lockedMessage={lockedMessage} />}
      expanded={expanded.has(key)}
      onToggle={toggle(key)}
    >
      {children}
    </CollapsibleCard>
  );

  // Channel field builders.
  const channelSelect = (key, options, onChange) => (channel, id, ariaLabel) => (
    <SelectField
      clearable
      id={id}
      ariaLabel={ariaLabel}
      value={state[channel][key]}
      options={toOptions(Array.isArray(options) ? options : options[channel])}
      onChange={(value) => update((prev) => (onChange ? onChange(prev, channel, value) : setChannelField(prev, channel, key, value)))}
    />
  );

  const channelNumber =
    (key, { readOnly } = {}) =>
    (channel, id, ariaLabel) =>
      readOnly?.(channel) ? (
        <ReadOnlyValue id={id} value={state[channel][key]} ariaLabel={ariaLabel} />
      ) : (
        <NumberField
          id={id}
          value={state[channel][key]}
          width="100%"
          sx={leftAlignSx}
          inputProps={{ 'aria-label': ariaLabel }}
          onCommit={(value) => update((prev) => setChannelField(prev, channel, key, value === '' ? '' : Number(value)))}
        />
      );

  const singleSelect = (key, options, onChange) => (
    <SelectField
      clearable
      id={ids[key]}
      value={state[key]}
      options={toOptions(options)}
      onChange={(value) => update((prev) => (onChange ? onChange(prev, value) : setField(prev, key, value)))}
    />
  );

  const lockedOr = (value, control, id) => (locked ? <ReadOnlyValue id={id} value={value} /> : control);

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Packaging &amp; Presentation
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage item dimensions, packaging and labelling. Fields marked * are required.
        </Typography>
      </Box>

      {!flags.hasSizeRange ? (
        <LockedTab />
      ) : (
        <>
          {card(
            'common',
            'Common',
            <>
              <FieldRow id={ids.commonality} label={<RequiredLabel required>Packaging Commonality</RequiredLabel>} labelWidth={LABEL_WIDTH}>
                {singleSelect('commonality', COMMONALITY_OPTIONS, setCommonality)}
              </FieldRow>
              <FieldRow id={ids.hangBox} label={<RequiredLabel required>Hanging or Boxed</RequiredLabel>} labelWidth={LABEL_WIDTH}>
                {singleSelect('hangBox', HANG_BOX_OPTIONS, setHangBox)}
              </FieldRow>
              <FieldRow id={ids.pickQty} label={<RequiredLabel required>Picking Quantity</RequiredLabel>} labelWidth={LABEL_WIDTH}>
                <NumberField
                  id={ids.pickQty}
                  value={state.pickQty}
                  width="100%"
                  sx={leftAlignSx}
                  onCommit={(value) => update((prev) => setField(prev, 'pickQty', value === '' ? '' : Number(value)))}
                />
              </FieldRow>
            </>
          )}

          {card(
            'labelling',
            'Packaging & Labelling',
            <>
              <ChannelHeadings split={split.labelling} />
              <ChannelRow
                required
                split={split.labelling}
                label="Labelling and Packaging Code"
                render={channelSelect('label', LABEL_CODE_OPTIONS)}
              />
              <ChannelRow
                required
                split={split.labelling}
                label="Warehouse Packaging Code"
                render={channelSelect('wh', WAREHOUSE_CODE_OPTIONS, (prev, channel, value) =>
                  channel === 'online' ? setWarehouseCode(prev, value) : setChannelField(prev, channel, 'wh', value)
                )}
              />
              <ChannelRow
                required
                split={split.labelling}
                label="Main POS Reference"
                render={channelSelect('mainPos', MAIN_POS_OPTIONS)}
              />
              <ChannelRow required split={split.labelling} label="POS Conv" render={channelSelect('pos', POS_CONV_OPTIONS)} />
              <ChannelRow
                split={split.labelling}
                label="Packaging Comments"
                render={(channel, id, ariaLabel) => (
                  <TextValueField
                    multiline
                    id={id}
                    ariaLabel={ariaLabel}
                    value={state[channel].comments}
                    onChange={(value) => update((prev) => setChannelField(prev, channel, 'comments', value))}
                  />
                )}
              />
            </>
          )}

          {card(
            'carton',
            'Carton',
            <>
              <ChannelHeadings split={split.packaging} />
              <ChannelRow
                required
                split={split.packaging}
                label="Carton Type"
                render={(channel, id, ariaLabel) => {
                  const preset = cartonPreset(state[channel].cartonType);
                  if (locked) return <ReadOnlyValue id={id} value={state[channel].cartonType} ariaLabel={ariaLabel} />;
                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {channelSelect('cartonType', CARTON_TYPE_OPTIONS, setCartonType)(channel, id)}
                      {preset && (
                        <Tooltip
                          arrow
                          title={`Carton dimensions — Height ${preset.h} cm, Width ${preset.w} cm, Depth ${preset.d} cm, Weight ${preset.wt} g`}
                        >
                          <Box
                            component="span"
                            tabIndex={0}
                            aria-label={`${state[channel].cartonType} dimensions: height ${preset.h} cm, width ${preset.w} cm, depth ${preset.d} cm, weight ${preset.wt} g`}
                            sx={{ display: 'inline-flex', color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
                          >
                            <Iconify icon="lucide:info" width={18} />
                          </Box>
                        </Tooltip>
                      )}
                    </Box>
                  );
                }}
              />

              {carton.show && (
                <>
                  <ChannelRow
                    split={split.packaging}
                    label="Carton Reason"
                    render={(channel, id, ariaLabel) => (
                      <TextValueField
                        id={id}
                        ariaLabel={ariaLabel}
                        readOnly={locked || !carton.editable[channel]}
                        value={state[channel].cartonReason}
                        onChange={(value) => update((prev) => setChannelField(prev, channel, 'cartonReason', value))}
                      />
                    )}
                  />
                  {[
                    ['cartonH', 'Carton Height (cm)'],
                    ['cartonW', 'Carton Width (cm)'],
                    ['cartonD', 'Carton Depth (cm)'],
                    ['cartonWt', 'Carton Weight (g)'],
                  ].map(([key, label]) => (
                    <ChannelRow
                      key={key}
                      required
                      split={split.packaging}
                      label={label}
                      render={channelNumber(key, { readOnly: (channel) => locked || !carton.editable[channel] })}
                    />
                  ))}
                </>
              )}

              <ChannelRow
                required
                split={split.packaging}
                label="Units per Carton"
                hint={
                  hanging && (
                    <Typography variant="caption" color="text.secondary">
                      Hanging items ship one per carton.
                    </Typography>
                  )
                }
                render={channelNumber('unitsCarton', { readOnly: () => locked || hanging })}
              />
            </>,
            locked && LOCK_MESSAGE('Carton')
          )}

          {card(
            'packed',
            'Packed Item',
            <>
              <ChannelHeadings split={split.packaging} />
              <ChannelRow
                required
                split={split.packaging}
                label="Includes Hanger"
                render={channelSelect('hanger', YES_NO_OPTIONS)}
              />
              <ChannelRow
                split={split.packaging}
                label="No. of Pieces in Set"
                hint={
                  <Link
                    component={RouterLink}
                    to={itemPath(itemId, 'sets-packs')}
                    variant="caption"
                    color="text.secondary"
                    underline="always"
                  >
                    Change on Sets &amp; Packs
                  </Link>
                }
                render={(channel, id, ariaLabel) => <ReadOnlyValue id={id} value={sets.total} ariaLabel={ariaLabel} />}
              />
              {[
                ['packH', 'Pack Height (mm)'],
                ['packW', 'Pack Width (mm)'],
                ['packD', 'Pack Depth (mm)'],
                ['packWt', 'Pack Weight (g)'],
              ].map(([key, label]) => (
                <ChannelRow key={key} required split={split.packaging} label={label} render={channelNumber(key)} />
              ))}
            </>
          )}

          {card(
            'warehouse',
            'Warehouse',
            <>
              {[
                ['conveyable', 'Conveyable'],
                ['breakable', 'Breakable'],
                ['slashRisk', 'Slash Risk'],
              ].map(([key, label]) => (
                <FieldRow key={key} id={ids[key]} label={<RequiredLabel required>{label}</RequiredLabel>} labelWidth={LABEL_WIDTH}>
                  {lockedOr(state[key], singleSelect(key, YES_NO_OPTIONS), ids[key])}
                </FieldRow>
              ))}
            </>,
            locked && LOCK_MESSAGE('Warehouse')
          )}
        </>
      )}
    </Box>
  );
}

export function PackagingView() {
  const { itemId } = useParams();

  // Keyed so switching item resets which sections are open.
  return <PackagingForm key={itemId} itemId={itemId} />;
}
