import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useParams } from 'react-router';

import { ATTRIBUTE_SECTIONS } from 'src/_mock/attributes';
import { countMissingRequired, useItemAttributes } from 'src/store/item-attributes';
import { CollapsibleCard, FieldRow, SelectField, toggleInSet } from 'src/components/item/item-form';

const LABEL_WIDTH = 280;

// The prototype opens only the first section.
const INITIALLY_EXPANDED = new Set([ATTRIBUTE_SECTIONS[0].id]);

const toOptions = (options) => options.map((option) => ({ value: option, label: option }));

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

function AttributeLabel({ attribute }) {
  return (
    <>
      {attribute.label}
      {attribute.required && (
        <Box component="span" aria-hidden sx={{ color: 'warning.darker', ml: 0.25 }}>
          *
        </Box>
      )}
    </>
  );
}

function AttributesForm({ itemId }) {
  const [values, setValue] = useItemAttributes(itemId);
  const [expanded, setExpanded] = useState(INITIALLY_EXPANDED);

  const set = (code) => (value) => setValue(code, value);

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Attributes
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage product characteristics. Fields marked * are required.
        </Typography>
      </Box>

      {ATTRIBUTE_SECTIONS.map((section) => (
        <CollapsibleCard
          key={section.id}
          title={
            <>
              {section.title}
              <MissingChip count={countMissingRequired(values, section.attributes)} />
            </>
          }
          expanded={expanded.has(section.id)}
          onToggle={() => setExpanded((prev) => toggleInSet(prev, section.id))}
        >
          {section.attributes.map((attribute) => {
            const id = `attr-${attribute.code}`;
            return (
              <FieldRow
                key={attribute.code}
                id={id}
                label={<AttributeLabel attribute={attribute} />}
                hint={attribute.code}
                labelWidth={LABEL_WIDTH}
              >
                <SelectField
                  clearable
                  id={id}
                  value={values[attribute.code] ?? ''}
                  options={toOptions(attribute.options)}
                  onChange={set(attribute.code)}
                  warning={attribute.required && !values[attribute.code]}
                />
              </FieldRow>
            );
          })}
        </CollapsibleCard>
      ))}
    </Box>
  );
}

export function AttributesView() {
  const { itemId } = useParams();

  // Keyed so switching item resets which sections are open.
  return <AttributesForm key={itemId} itemId={itemId} />;
}
