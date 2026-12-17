import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { keyframes } from '@mui/material/styles';
import { useParams } from 'react-router';

import { useItemSets } from 'src/store/item-sets';
import { Iconify } from 'src/components/iconify/iconify';
import { ACTION_SIZE, FIELD_HEIGHT, FIELD_MAX_WIDTH, CollapsibleCard, FieldRow, NumberField, SelectField, labelIdFor, toggleInSet } from 'src/components/item/item-form';

import {
  setTotal,
  sumPieces,
  removePart,
  setPartQty,
  describeSet,
  setPartType,
  SET_PRODUCT_TYPES,
  setPartUniqueComps,
} from 'src/components/sets/set-logic';

const LABEL_WIDTH = 220;
const NUMBER_WIDTH = 120;

const rowGridSx = {
  display: 'grid',
  gridTemplateColumns: `${LABEL_WIDTH}px minmax(0, ${FIELD_MAX_WIDTH}) ${NUMBER_WIDTH}px ${NUMBER_WIDTH}px ${ACTION_SIZE}px`,
  columnGap: 2,
  alignItems: 'center',
};

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(2px); }
  to { opacity: 1; transform: none; }
`;

// "— Set" / "— Multipack" / "— Set Pack" next to the Item Parts heading.
function SetKind({ label }) {
  return (
    <Box component="span" aria-live="polite" aria-atomic="true">
      {label && (
        <Box
          key={label}
          component="span"
          sx={{
            ml: 1,
            color: 'text.secondary',
            display: 'inline-block',
            animation: `${fadeIn} 220ms ease-out`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          – {label}
        </Box>
      )}
    </Box>
  );
}

function PartRow({ index, part, parts, canRemove, onType, onQty, onUniqueComps, onRemove }) {
  const baseId = useId();
  const usedElsewhere = new Set(parts.filter((other) => other.key !== part.key && other.type).map((other) => other.type));
  const options = SET_PRODUCT_TYPES.map((type) => ({ value: type, label: type, disabled: usedElsewhere.has(type) }));
  const label = `Product Type (Sets) ${index + 1}`;

  return (
    <Box sx={[rowGridSx, { minHeight: FIELD_HEIGHT }]}>
      <Typography component="label" id={labelIdFor(`${baseId}-type`)} htmlFor={`${baseId}-type`} variant="body1" noWrap>
        {label}
      </Typography>

      <SelectField clearable id={`${baseId}-type`} value={part.type} options={options} onChange={onType} />

      <NumberField
        value={part.qty}
        onCommit={onQty}
        width={NUMBER_WIDTH}
        inputProps={{ 'aria-label': `${label}: number of pieces` }}
      />

      <NumberField
        value={part.uniqueComps}
        onCommit={onUniqueComps}
        width={NUMBER_WIDTH}
        inputProps={{ 'aria-label': `${label}: number of unique compositions` }}
      />

      <IconButton
        aria-label={`Remove ${label}`}
        onClick={onRemove}
        sx={{
          width: ACTION_SIZE,
          height: ACTION_SIZE,
          p: 0,
          borderRadius: 1,
          color: 'error.dark',
          bgcolor: 'error.lighter',
          '&:hover': { bgcolor: 'error.light', color: 'error.darker' },
          visibility: canRemove ? 'visible' : 'hidden',
        }}
      >
        <Iconify icon="lucide:trash-2" width={18} />
      </IconButton>
    </Box>
  );
}

function ColumnHeaders() {
  const headerSx = { typography: 'caption', fontWeight: 600, color: 'text.secondary', lineHeight: 1.3 };

  return (
    <Box sx={[rowGridSx, { pb: 0.5, alignItems: 'end' }]} aria-hidden>
      <span />
      <span />
      <Box sx={headerSx}>No. of Pieces</Box>
      <Box sx={headerSx}>No. of Unique Compositions</Box>
      <span />
    </Box>
  );
}

function SetsForm({ itemId }) {
  const totalId = useId();
  const [state, update] = useItemSets(itemId);
  const [expanded, setExpanded] = useState(() => new Set(['pieces', 'parts']));

  const toggle = (key) => () => setExpanded((prev) => toggleInSet(prev, key));
  const isSet = state.total > 1;
  const allocated = sumPieces(state.parts);
  const mismatch = isSet && allocated > 0 && allocated !== state.total;

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Sets &amp; Packs
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage elements of sets and packs.
        </Typography>
      </Box>

      <CollapsibleCard title="Number of Pieces" expanded={expanded.has('pieces')} onToggle={toggle('pieces')}>
        <FieldRow id={totalId} label="Total Number of Pieces" labelWidth={LABEL_WIDTH}>
          <NumberField
            id={totalId}
            value={state.total}
            onCommit={(value) => update((prev) => setTotal(prev, value))}
            width={NUMBER_WIDTH}
          />
        </FieldRow>
      </CollapsibleCard>

      {isSet && (
        <CollapsibleCard
          title={
            <>
              Item Parts
              <SetKind label={describeSet(state)} />
            </>
          }
          expanded={expanded.has('parts')}
          onToggle={toggle('parts')}
        >
          {mismatch && (
            <Alert severity="warning" sx={{ mb: 1 }}>
              {`Total Number of Pieces (${state.total}) does not match the sum of No. of Pieces in Item Parts (${allocated}).`}
            </Alert>
          )}

          <ColumnHeaders />

          {state.parts.map((part, index) => (
            <PartRow
              key={part.key}
              index={index}
              part={part}
              parts={state.parts}
              canRemove={state.parts.length > 1}
              onType={(value) => update((prev) => setPartType(prev, index, value))}
              onQty={(value) => update((prev) => setPartQty(prev, index, value))}
              onUniqueComps={(value) => update((prev) => setPartUniqueComps(prev, index, value))}
              onRemove={() => update((prev) => removePart(prev, index))}
            />
          ))}
        </CollapsibleCard>
      )}
    </Box>
  );
}

export function SetsView() {
  const { itemId } = useParams();

  // Keyed so switching item resets which sections are open.
  return <SetsForm key={itemId} itemId={itemId} />;
}
