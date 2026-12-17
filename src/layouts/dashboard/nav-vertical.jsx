import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import Snackbar from '@mui/material/Snackbar';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink, matchPath, useLocation, useNavigate } from 'react-router';

import { ITEMS } from 'src/_mock/items';
import { VIEWERS } from 'src/_mock/viewers';
import { Logo } from 'src/components/logo/logo';
import { Iconify } from 'src/components/iconify/iconify';
import { formatPrice } from 'src/components/overview/status';
import { useGroups } from 'src/store/groups';
import { useMissingCounts } from 'src/store/use-missing-counts';

import {
  SEASONS,
  itemPath,
  CATEGORIES,
  itemNavData,
  subcategoriesFor,
  formatCollection,
} from '../nav-config';
import { darkFocusSurface } from 'src/theme/core/components';

import { useCollection } from '../collection-context';
import { useShortcuts } from '../components/shortcuts/shortcuts-provider';
import { useItemSectionKeys } from './use-item-section-keys';

export const NAV_WIDTH = 280;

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

// iOS-style navigation-stack timing: the incoming panel slides fully across,
// the outgoing one drifts a third of the way and dims (parallax).
const STACK_DURATION = 400;
const STACK_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';
const STACK_PARALLAX = '-30%';

function SelectArrow(props) {
  return <Iconify icon="eva:arrow-ios-downward-fill" width={18} {...props} />;
}

// Dark outlined field, for selects on the nav's dark background.
const darkFieldSx = (theme) => ({
  '& .MuiOutlinedInput-root': {
    color: 'common.white',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: alpha(theme.palette.grey[500], 0.2) },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: alpha(theme.palette.grey[500], 0.48) },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'common.white' },
  },
  '& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused': { color: 'grey.400' },
  '& .MuiSelect-select': { pr: '36px !important' },
  '& .MuiSelect-icon': { color: 'grey.500', right: 10, top: 'calc(50% - 9px)' },
});

// `options` are strings, or { value, label } when the shown text differs from the value.
function DarkSelect({ label, value, options, onChange, helperText }) {
  return (
    <TextField
      select
      fullWidth
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      helperText={helperText}
      slotProps={{
        select: { IconComponent: SelectArrow, displayEmpty: true },
        inputLabel: { shrink: true },
        formHelperText: { sx: { mx: 0, color: 'grey.400' } },
      }}
      sx={darkFieldSx}
    >
      {options.map((option) => {
        const { value: optionValue, label: optionLabel } = typeof option === 'string' ? { value: option, label: option } : option;
        return (
          <MenuItem key={optionValue} value={optionValue}>
            {optionLabel}
          </MenuItem>
        );
      })}
    </TextField>
  );
}

const ALL_ITEMS = '';

// "SS26 • AA • AA02" button that opens Season / Category / Sub-category / Group pickers beside
// the nav. Picks are a draft until Apply; closing the popover discards them. A chosen group
// shows under the collection and narrows every items list to that group.
function CollectionSelect({ value, onChange, groups, activeGroup, onGroupChange }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [draft, setDraft] = useState(value);
  const [draftGroup, setDraftGroup] = useState(ALL_ITEMS);
  const popoverId = `${useId()}-collection`;

  const groupOptions = [
    { value: ALL_ITEMS, label: 'All items' },
    ...groups.map((group) => ({ value: group.id, label: `${group.name} (${group.itemIds.length})` })),
  ];

  const open = (event) => {
    setDraft(value);
    setDraftGroup(activeGroup?.id ?? ALL_ITEMS);
    setAnchorEl(event.currentTarget);
  };

  const set = (key) => (next) =>
    setDraft((prev) => {
      const updated = { ...prev, [key]: next };
      // Sub-categories belong to a category, so a new category starts at its first one.
      if (key === 'category') [updated.subcategory] = subcategoriesFor(next);
      return updated;
    });

  const apply = () => {
    onChange(draft);
    onGroupChange(draftGroup);
    setAnchorEl(null);
  };

  const summary = formatCollection(value) + (activeGroup ? `, group ${activeGroup.name}` : '');

  return (
    <>
      <ButtonBase
        aria-label={`Collection: ${summary}. Change collection`}
        aria-haspopup="dialog"
        aria-expanded={Boolean(anchorEl)}
        aria-controls={anchorEl ? popoverId : undefined}
        onClick={open}
        sx={(theme) => ({
          width: 1,
          minHeight: 56,
          py: 0.75,
          pl: 1.75,
          pr: 1.25,
          gap: 1,
          justifyContent: 'space-between',
          borderRadius: 1,
          color: 'common.white',
          typography: 'body1',
          border: `1px solid ${alpha(theme.palette.grey[500], anchorEl ? 0.48 : 0.2)}`,
          '&:hover': { borderColor: alpha(theme.palette.grey[500], 0.48) },
          '&.Mui-focusVisible': { borderColor: 'common.white' },
        })}
      >
        <Box sx={{ minWidth: 0, textAlign: 'left' }}>
          <Box component="span" sx={{ display: 'block' }}>
            {formatCollection(value)}
          </Box>
          {activeGroup && (
            <Box
              component="span"
              sx={{ display: 'flex', alignItems: 'center', gap: 0.5, typography: 'caption', color: 'grey.400' }}
            >
              <Iconify icon="lucide:group" width={14} />
              <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activeGroup.name}
              </Box>
            </Box>
          )}
        </Box>
        <SelectArrow sx={{ color: 'grey.500' }} />
      </ButtonBase>

      <Popover
        id={popoverId}
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Choose collection',
            sx: (theme) => ({
              ml: 1.5,
              mt: -1.5,
              p: 2.5,
              width: 252,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              borderRadius: 2,
              bgcolor: theme.palette.grey[900],
              boxShadow: theme.customShadows.dropdown,
              ...darkFocusSurface(theme),
            }),
          },
        }}
      >
        <DarkSelect label="Season" value={draft.season} options={SEASONS} onChange={set('season')} />
        <DarkSelect label="Category" value={draft.category} options={CATEGORIES} onChange={set('category')} />
        <DarkSelect
          label="Sub-category"
          value={draft.subcategory}
          options={subcategoriesFor(draft.category)}
          onChange={set('subcategory')}
        />
        <DarkSelect
          label="Group"
          value={draftGroup}
          options={groupOptions}
          onChange={setDraftGroup}
          helperText={groups.length ? undefined : 'Make groups on the Group screen'}
        />

        <Button
          fullWidth
          size="large"
          variant="contained"
          onClick={apply}
          sx={{
            height: 48,
            bgcolor: 'common.white',
            color: 'common.black',
            fontSize: 16,
            '&:hover': { bgcolor: 'grey.200' },
          }}
        >
          Apply
        </Button>
      </Popover>
    </>
  );
}

const navButtonSx = (theme) => ({
  width: 1,
  minHeight: 44,
  py: 0.5,
  pl: 1.5,
  pr: 1,
  borderRadius: 1,
  justifyContent: 'flex-start',
  color: theme.palette.nav.text,
  ...theme.typography.body2,
  fontWeight: theme.typography.fontWeightMedium,
  '&:hover': { bgcolor: theme.palette.nav.hoverBg },
});

function NavItem({ title, path, icon, badge, badgeLabel, active }) {
  return (
    <ButtonBase
      component={RouterLink}
      to={path}
      aria-current={active ? 'page' : undefined}
      sx={(theme) => ({
        ...navButtonSx(theme),
        ...(active && {
          color: theme.palette.nav.textActive,
          fontWeight: theme.typography.fontWeightSemiBold,
          bgcolor: theme.palette.nav.activeBg,
          '&:hover': { bgcolor: theme.palette.nav.activeBg },
        }),
      })}
    >
      <Box
        component="span"
        sx={(theme) => ({
          mr: 1.5,
          display: 'inline-flex',
          color: active ? theme.palette.nav.iconActive : theme.palette.nav.icon,
        })}
      >
        <Iconify icon={icon} width={24} />
      </Box>
      <Box
        component="span"
        sx={{
          flex: '1 1 auto',
          minWidth: 0,
          pr: badge ? 2 : 0,
          textAlign: 'left',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {title}
      </Box>
      {badge && (
        <Box
          component="span"
          sx={(theme) => ({
            height: 24,
            px: 0.75,
            display: 'inline-flex',
            alignItems: 'center',
            borderRadius: 0.75,
            bgcolor: 'warning.lighter',
            color: 'warning.darker',
            ...theme.typography.caption,
            fontWeight: theme.typography.fontWeightBold,
          })}
        >
          {badge}
          {badgeLabel && (
            <Box component="span" sx={visuallyHidden}>
              {` ${badgeLabel}`}
            </Box>
          )}
        </Box>
      )}
    </ButtonBase>
  );
}

function NavList({ items, isActive }) {
  return (
    <Stack spacing={0.5} component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {items.map((item) => (
        <li key={item.title}>
          <NavItem {...item} active={isActive(item.path)} />
        </li>
      ))}
    </Stack>
  );
}

// ----------------------------------------------------------------------

function ItemSummary({ item }) {
  return (
    <Box
      sx={(theme) => ({
        p: 1.25,
        gap: 1.5,
        display: 'flex',
        alignItems: 'center',
        borderRadius: 2,
        bgcolor: alpha(theme.palette.common.white, 0.06),
      })}
    >
      <Box
        sx={{
          width: 68,
          height: 68,
          flexShrink: 0,
          borderRadius: 0.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'common.white',
          color: 'grey.400',
          overflow: 'hidden',
        }}
      >
        {item.image ? (
          <Box component="img" src={item.image} alt="" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
        ) : (
          <Iconify icon="lucide:shirt" width={32} />
        )}
      </Box>

      <Box sx={{ minWidth: 0, typography: 'body2', lineHeight: '19px' }}>
        <Typography sx={{ font: 'inherit', color: 'nav.text', wordBreak: 'break-word' }}>
          {item.name}
        </Typography>
        <Box sx={{ color: 'grey.400' }}>
          <div>{item.id}</div>
          <div>{item.colour}</div>
          <div>{formatPrice(item.retailPrice)}</div>
        </Box>
      </Box>
    </Box>
  );
}

function ItemNav({ itemId, pathname }) {
  const missingByTab = useMissingCounts(itemId);

  const items = itemNavData.map((nav) => {
    const missing = missingByTab[nav.path] ?? 0;
    return {
      ...nav,
      path: itemPath(itemId, nav.path),
      ...(missing > 0 && { badge: missing, badgeLabel: `required ${missing === 1 ? 'field' : 'fields'} missing` }),
    };
  });

  return <NavList items={items} isActive={(path) => pathname.startsWith(path)} />;
}

function ItemPanelContent({ item, backLabel, onBack, pathname }) {
  if (!item) return null;

  return (
    <>
      <ButtonBase onClick={onBack} aria-label={`Back to ${backLabel}`} sx={navButtonSx}>
        <Box component="span" sx={{ mr: 1.5, display: 'inline-flex', color: 'nav.icon' }}>
          <Iconify icon="lucide:chevron-left" width={24} />
        </Box>
        <Box component="span" sx={{ typography: 'body1', fontWeight: 500 }}>
          {backLabel}
        </Box>
      </ButtonBase>

      <ItemSummary item={item} />

      <ItemNav itemId={item.id} pathname={pathname} />
    </>
  );
}

// One screen of the nav stack. Hidden panels are `inert` so they can't take
// focus or be read out while off-screen.
function StackPanel({ visible, offset, children }) {
  return (
    <Box
      inert={!visible}
      sx={(theme) => ({
        position: 'absolute',
        inset: 0,
        px: 2,
        pt: 2,
        pb: 5,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        bgcolor: theme.palette.nav.bg,
        transform: visible ? 'none' : `translateX(${offset})`,
        opacity: visible ? 1 : offset === '100%' ? 1 : 0,
        visibility: visible ? 'visible' : 'hidden',
        transition: [
          `transform ${STACK_DURATION}ms ${STACK_EASING}`,
          `opacity ${STACK_DURATION}ms ${STACK_EASING}`,
          // Hide only once the slide-out has finished.
          `visibility 0s linear ${visible ? 0 : STACK_DURATION}ms`,
        ].join(', '),
        '@media (prefers-reduced-motion: reduce)': {
          transform: 'none',
          transition: `opacity 150ms linear, visibility 0s linear ${visible ? 0 : 150}ms`,
          opacity: visible ? 1 : 0,
        },
      })}
    >
      {children}
    </Box>
  );
}

// ----------------------------------------------------------------------

// Footer: who else has this selection open, and a save for everything edited.
function SharedFooter({ viewers }) {
  const [saved, setSaved] = useState(false);

  return (
    <Box
      sx={(theme) => ({
        mx: 2,
        mb: 2.5,
        p: 1,
        pt: 1.25,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        borderRadius: 1.5,
        bgcolor: alpha(theme.palette.grey[500], 0.12),
        border: `1px solid ${alpha(theme.palette.grey[500], 0.32)}`,
      })}
    >
      {viewers.length > 0 && (
        <>
          <Typography variant="body2" sx={{ color: 'grey.400' }}>
            Also viewing selection:
          </Typography>
          {/* Overlapping, left to right; each later avatar sits on top of the one before. */}
          <Box
            role="list"
            aria-label="Also viewing"
            sx={{ display: 'flex', '& > :not(:first-of-type)': { ml: -1 } }}
          >
            {viewers.map((viewer) => (
              <Tooltip key={viewer.id} title={viewer.name}>
                <Avatar
                  role="listitem"
                  aria-label={viewer.name}
                  sx={{
                    width: 40,
                    height: 40,
                    fontSize: 15,
                    fontWeight: 600,
                    border: '2px solid white',
                    // Bright fills by default; High contrast uses darker ones (7:1+ behind white).
                    bgcolor: (theme) => theme.palette[viewer.color][theme.palette.contrast.avatar],
                    color: 'common.white',
                  }}
                >
                  {viewer.initials}
                </Avatar>
              </Tooltip>
            ))}
          </Box>
        </>
      )}

      <Button
        fullWidth
        variant="contained"
        startIcon={<Iconify icon="lucide:save" width={20} />}
        onClick={() => setSaved(true)}
        sx={{
          height: 36,
          bgcolor: 'common.white',
          color: 'common.black',
          fontSize: 15,
          '&:hover': { bgcolor: 'grey.200' },
        }}
      >
        Save All Changes
      </Button>

      <Snackbar
        open={saved}
        autoHideDuration={3000}
        onClose={() => setSaved(false)}
        message="All changes saved"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

export function NavVertical({ data }) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  const [collection, setCollection] = useCollection();
  const { groups, activeGroup, setActiveGroup } = useGroups();

  const itemMatch = matchPath('/items/:itemId/:section', pathname);
  const itemId = matchPath('/items/:itemId/*', pathname)?.params.itemId;
  const inItem = Boolean(itemId);

  // Ctrl + Up / Down (Cmd on a Mac) steps through the item's sections (not while the command palette is open).
  const { active: paletteOpen } = useShortcuts();
  useItemSectionKeys({ itemId, section: itemMatch?.params.section, disabled: paletteOpen });

  // Keep the last item rendered while the item panel slides out on "back",
  // and remember where the user came from so "back" returns there.
  const [shownItemId, setShownItemId] = useState(itemId);
  if (itemId && itemId !== shownItemId) setShownItemId(itemId);

  const [returnTo, setReturnTo] = useState('/');
  const currentRoot = pathname + search;
  if (!inItem && currentRoot !== returnTo) setReturnTo(currentRoot);

  const item = ITEMS.find((entry) => entry.id === shownItemId);
  const backLabel = `${collection.season} Items`;

  return (
    <Box
      component="nav"
      sx={(theme) => ({
        ...darkFocusSurface(theme),
        width: NAV_WIDTH,
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: theme.palette.nav.bg,
        borderRight: `1px solid ${theme.palette.nav.border}`,
      })}
    >
      <Box sx={{ pt: 3, pb: 1, px: 3.5 }}>
        <Logo />
      </Box>

      <Box sx={{ position: 'relative', flex: '1 1 auto', overflow: 'hidden' }}>
        <StackPanel visible={!inItem} offset={STACK_PARALLAX}>
          <CollectionSelect
            value={collection}
            onChange={setCollection}
            groups={groups}
            activeGroup={activeGroup}
            onGroupChange={setActiveGroup}
          />

          <Stack spacing={4}>
            {data.map((group, index) => (
              <NavList
                key={index}
                items={group.items}
                isActive={(path) => (path === '/' ? pathname === '/' : pathname.startsWith(path))}
              />
            ))}
          </Stack>
        </StackPanel>

        <StackPanel visible={inItem} offset="100%">
          <ItemPanelContent
            item={item}
            backLabel={backLabel}
            onBack={() => navigate(returnTo)}
            pathname={pathname}
          />
        </StackPanel>
      </Box>

      <SharedFooter viewers={VIEWERS} />
    </Box>
  );
}
