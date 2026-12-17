import { useState } from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { useSearchParams } from 'react-router';

import { ITEMS } from 'src/_mock/items';
import { itemNavData } from 'src/layouts/nav-config';
import { PAGE_GRID_SPACING } from 'src/layouts/page-grid';
import { Iconify } from 'src/components/iconify/iconify';
import { FIELD_GAP, FIELD_HEIGHT, CollapsibleCard, NumberField, SelectField, fieldSx, toggleInSet } from 'src/components/item/item-form';

import { COMPARE_SECTIONS } from 'src/components/compare/compare-sections';
import { useCompareItem } from 'src/components/compare/use-compare-item';

const SLOTS = 2;
const DEFAULT_SECTION = 'attributes';

// Label column, then one column per item.
const gridSx = { display: 'grid', gridTemplateColumns: `repeat(${SLOTS + 1}, minmax(0, 1fr))`, columnGap: 2 };

// ?items=G21274,G21813&section=attributes
function useCompareParams() {
  const [params, setParams] = useSearchParams();
  const ids = (params.get('items') ?? '').split(',').filter(Boolean);
  const slots = Array.from({ length: SLOTS }, (_, i) => ITEMS.find((item) => item.id === ids[i]) ?? null);
  const section = COMPARE_SECTIONS.find((s) => s.id === params.get('section')) ?? COMPARE_SECTIONS.find((s) => s.id === DEFAULT_SECTION);

  const write = (nextSlots, nextSection) =>
    setParams(
      { items: nextSlots.map((item) => item?.id ?? '').join(','), section: nextSection },
      { replace: true }
    );

  return {
    slots,
    section,
    setSlot: (index, item) => write(slots.map((current, i) => (i === index ? item : current)), section.id),
    setSection: (id) => write(slots, id),
  };
}

// ----------------------------------------------------------------------

// Section sidebar in the style of the Minimals mail demo's folder nav: no card, straight on the
// page's neutral background, an icon and label per row. The current section is darker and
// bolder rather than filled. Icons match the item view's sidebar.
const SECTION_ICONS = Object.fromEntries(itemNavData.map((item) => [item.path, item.icon]));

function SectionNav({ current, onSelect }) {
  return (
    <Box component="nav" aria-label="Compare sections" sx={{ position: 'sticky', top: 88, bgcolor: 'background.neutral' }}>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
        {COMPARE_SECTIONS.map((section) => {
          const active = section.id === current;
          return (
            <li key={section.id}>
              <ButtonBase
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelect(section.id)}
                sx={{
                  width: 1,
                  height: 40,
                  px: 1.5,
                  gap: 2,
                  borderRadius: 1,
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  typography: 'body2',
                  color: active ? 'text.primary' : 'text.secondary',
                  fontWeight: active ? 600 : 400,
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Iconify icon={SECTION_ICONS[section.id] ?? 'lucide:circle'} width={20} sx={{ flexShrink: 0 }} />
                {section.title}
              </ButtonBase>
            </li>
          );
        })}
      </Box>
    </Box>
  );
}

// ----------------------------------------------------------------------

function Thumbnail({ item }) {
  return (
    <Box
      sx={{
        width: 48,
        height: 64,
        flexShrink: 0,
        borderRadius: 0.75,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.neutral',
        color: 'grey.400',
        overflow: 'hidden',
      }}
    >
      {item?.image ? (
        <Box component="img" src={item.image} alt="" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
      ) : (
        <Iconify icon={item ? 'lucide:shirt' : 'lucide:plus'} width={24} />
      )}
    </Box>
  );
}

function ItemColumn({ index, item, other, onChange }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const menuId = `compare-item-menu-${index}`;

  return (
    <Box sx={{ pl: 2, py: 1, display: 'flex', alignItems: 'center', gap: 2, borderLeft: (theme) => `1px solid ${theme.palette.divider}` }}>
      <Thumbnail item={item} />
      <Box sx={{ minWidth: 0, typography: 'body2' }}>
        {item ? (
          <>
            <Box sx={{ fontWeight: 500 }}>{item.id}</Box>
            <Box sx={{ color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {item.colour}
            </Box>
          </>
        ) : (
          <Box sx={{ color: 'text.secondary' }}>{`Item ${index + 1}`}</Box>
        )}
        <Link
          component="button"
          type="button"
          color="inherit"
          underline="always"
          aria-haspopup="menu"
          aria-controls={anchorEl ? menuId : undefined}
          aria-label={item ? `Change item ${index + 1} (${item.id})` : `Choose item ${index + 1}`}
          onClick={(event) => setAnchorEl(event.currentTarget)}
          sx={{ typography: 'body2', fontWeight: 500 }}
        >
          {item ? 'Change Item' : 'Choose Item'}
        </Link>
      </Box>

      <Menu id={menuId} anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {ITEMS.map((option) => (
          <MenuItem
            key={option.id}
            selected={option.id === item?.id}
            disabled={option.id === other?.id}
            onClick={() => {
              onChange(option);
              setAnchorEl(null);
            }}
          >
            <Box>
              <Box sx={{ typography: 'body2' }}>{option.name}</Box>
              <Box sx={{ typography: 'caption', color: 'text.secondary' }}>
                {option.id} • {option.colour}
              </Box>
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
}

function ItemHeader({ slots, onChange }) {
  return (
    <Box sx={[gridSx, { px: 3, pt: 1.5 }]}>
      <span />
      {slots.map((item, index) => (
        <ItemColumn key={index} index={index} item={item} other={slots[1 - index]} onChange={(next) => onChange(index, next)} />
      ))}
    </Box>
  );
}

// ----------------------------------------------------------------------

const readOnlySx = {
  minHeight: FIELD_HEIGHT,
  px: 2,
  py: 0.75,
  borderRadius: 1,
  typography: 'body2',
  fontSize: 16,
  fontWeight: 500,
  bgcolor: 'background.neutral',
  color: 'text.primary',
  display: 'flex',
  alignItems: 'center',
};

// Keep a stored value selectable even if it isn't one of the listed options.
const withValue = (options, value) => (!value || options.some((o) => o.value === value) ? options : [{ value, label: value }, ...options]);

function Cell({ row, data, item }) {
  if (!data) return <span />;
  const value = row.read(data);
  if (value === undefined) return <span />;

  const ariaLabel = `${row.label}, ${item.id}`;
  const onChange = (next) => row.write(data, next);

  switch (row.kind) {
    case 'select':
      return (
        <SelectField
          clearable={row.clearable}
          value={value ?? ''}
          options={withValue(row.options, value)}
          onChange={onChange}
          ariaLabel={ariaLabel}
        />
      );
    case 'number':
      return <NumberField value={value} onCommit={onChange} width="100%" align="left" inputProps={{ 'aria-label': ariaLabel }} />;
    case 'text':
      return (
        <TextField
          fullWidth
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          sx={fieldSx}
          slotProps={{ htmlInput: { 'aria-label': ariaLabel } }}
        />
      );
    default:
      return (
        <Box aria-label={ariaLabel} sx={readOnlySx}>
          {value || (
            <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>
              —
            </Box>
          )}
        </Box>
      );
  }
}

function CompareRow({ row, slots, bundles }) {
  return (
    <Box role="row" sx={[gridSx, { alignItems: 'center', minHeight: FIELD_HEIGHT }]}>
      <Typography role="rowheader" variant="body1" noWrap title={row.label}>
        {row.label}
      </Typography>
      {slots.map((item, index) => (
        <Box key={index} role="cell" sx={{ minWidth: 0 }}>
          <Cell row={row} data={bundles[index]} item={item} />
        </Box>
      ))}
    </Box>
  );
}

function SectionCards({ section, slots, bundles, onChangeItem }) {
  const cards = section.cards(bundles);
  // The first card starts open, as in the design.
  const [expanded, setExpanded] = useState(() => new Set([cards[0]?.id]));

  return cards.map((card, index) => (
    <CollapsibleCard
      key={card.id}
      fullWidth
      header={index === 0 && <ItemHeader slots={slots} onChange={onChangeItem} />}
      title={card.title}
      expanded={expanded.has(card.id)}
      onToggle={() => setExpanded((prev) => toggleInSet(prev, card.id))}
    >
      <Box role="table" aria-label={card.title} sx={{ display: 'flex', flexDirection: 'column', gap: FIELD_GAP }}>
        {card.rows.map((row) => (
          <CompareRow key={row.id} row={row} slots={slots} bundles={bundles} />
        ))}
      </Box>
    </CollapsibleCard>
  ));
}

export function CompareView() {
  const { slots, section, setSlot, setSection } = useCompareParams();
  const bundles = [useCompareItem(slots[0]), useCompareItem(slots[1])];

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Compare Items
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Loaded-item workspace · choose two items from the list
        </Typography>
      </Box>

      {/* The section nav is only as wide as its longest label ("Packaging & Presentation");
          the cards take the rest. Below `lg` the nav stacks above the cards, as on other pages. */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          alignItems: { lg: 'flex-start' },
          gap: PAGE_GRID_SPACING,
        }}
      >
        <Box sx={{ flexShrink: 0, width: { lg: 'max-content' }, alignSelf: { lg: 'stretch' } }}>
          <SectionNav current={section.id} onSelect={setSection} />
        </Box>

        <Box sx={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Keyed so each section opens with its first card expanded. */}
          <SectionCards key={section.id} section={section} slots={slots} bundles={bundles} onChangeItem={setSlot} />
        </Box>
      </Box>
    </Box>
  );
}
