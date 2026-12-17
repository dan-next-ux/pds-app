import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify/iconify';
import { SET_PRODUCT_TYPES } from 'src/components/sets/set-logic';
import { MATERIALS, CARE_CODES, CARE_LABELS, COMPONENT_TYPES, INT_FABRIC_TYPES } from 'src/_mock/fabric';
import { ACTION_SIZE, FIELD_GAP, FIELD_MAX_WIDTH, FIELD_HEIGHT, CollapsibleCard, NumberField, SelectField, fieldSx, labelIdFor } from 'src/components/item/item-form';

import { MAX_CARE_CODES, MAX_COMPONENTS, MIN_CARE_CODES, componentTotal } from './fabric-logic';

const LABEL_WIDTH = 220;
const PERCENT_WIDTH = 96;

const toOptions = (values, disabled = new Set()) =>
  values.map((value) => ({ value, label: value, disabled: disabled.has(value) }));

// Every row in a card shares one grid — label | control | % | action — so controls line up.
// The control spans whichever of the % and action cells a row doesn't use.
function GridRow({ label, htmlFor, labelSx, children, percent, action, indent = 0 }) {
  const span = 3 - (percent !== undefined ? 1 : 0) - (action !== undefined ? 1 : 0);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `${LABEL_WIDTH - indent}px minmax(0, ${FIELD_MAX_WIDTH}) ${PERCENT_WIDTH}px ${ACTION_SIZE}px`,
        columnGap: 2,
        alignItems: 'center',
        minHeight: FIELD_HEIGHT,
      }}
    >
      <Box
        component={htmlFor ? 'label' : 'div'}
        id={htmlFor && labelIdFor(htmlFor)}
        htmlFor={htmlFor}
        sx={[
          { typography: 'body1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
          ...(Array.isArray(labelSx) ? labelSx : [labelSx]),
        ]}
      >
        {label}
      </Box>
      <Box sx={{ gridColumn: `span ${span}`, minWidth: 0 }}>{children}</Box>
      {percent}
      {action}
    </Box>
  );
}

// The component box's border + padding, so its rows stay aligned with the card's rows.
const COMPONENT_INSET = 17;

function RemoveButton({ label, onClick, hidden }) {
  return (
    <IconButton
      aria-label={label}
      onClick={onClick}
      sx={{
        width: ACTION_SIZE,
        height: ACTION_SIZE,
        p: 0,
        borderRadius: 1,
        color: 'error.dark',
        bgcolor: 'error.lighter',
        '&:hover': { bgcolor: 'error.light', color: 'error.darker' },
        visibility: hidden ? 'hidden' : 'visible',
      }}
    >
      <Iconify icon="lucide:trash-2" width={18} />
    </IconButton>
  );
}

// "+ Add …" row under a list; disabled at its maximum with an explanation.
function AddRow({ label, onClick, disabled, disabledReason }) {
  const button = (
    <Button
      size="small"
      variant="outlined"
      disabled={disabled}
      onClick={onClick}
      startIcon={<Iconify icon="lucide:plus" width={16} />}
    >
      {label}
    </Button>
  );

  return (
    <Box sx={{ pl: `${LABEL_WIDTH + 16}px`, py: 0.5 }}>
      {disabled ? (
        <Tooltip title={disabledReason}>
          <span>{button}</span>
        </Tooltip>
      ) : (
        button
      )}
    </Box>
  );
}

function SubsectionHeading({ children, actions }) {
  return (
    <Box sx={{ mt: 2, mb: 0.5, display: 'flex', alignItems: 'center', gap: 1, minHeight: ACTION_SIZE }}>
      <Typography variant="subtitle2" component="h3" sx={{ flex: '1 1 auto' }}>
        {children}
      </Typography>
      {actions}
    </Box>
  );
}

// ----------------------------------------------------------------------

function ComponentBlock({ index, component, otherTypes, canRemove, actions }) {
  const baseId = useId();
  const total = componentTotal(component);

  return (
    <Box
      sx={(theme) => ({
        // Inset on the left only; the right edge stays on the card's grid.
        ml: -2,
        pl: `${COMPONENT_INSET - 1}px`,
        py: 1.5,
        borderRadius: 1.5,
        border: `1px dashed ${theme.palette.divider}`,
        borderRight: 0,
        borderTopRightRadius: 0,
        borderBottomRightRadius: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: FIELD_GAP,
      })}
    >
      <GridRow
        label={`Component ${index + 1}`}
        htmlFor={`${baseId}-type`}
        indent={COMPONENT_INSET - 16}
        action={<RemoveButton label={`Remove component ${index + 1}`} onClick={actions.remove} hidden={!canRemove} />}
      >
        <SelectField
          clearable
          id={`${baseId}-type`}
          value={component.type}
          options={toOptions(COMPONENT_TYPES, otherTypes)}
          onChange={actions.setType}
        />
      </GridRow>

      {component.materials.map((row, matIndex) => {
        const usedElsewhere = new Set(
          component.materials.filter((_, i) => i !== matIndex).map((m) => m.material).filter(Boolean)
        );
        const label = `Composition ${matIndex + 1} (%)`;
        return (
          <GridRow
            key={row.key}
            label={label}
            htmlFor={`${baseId}-m${matIndex}`}
            indent={COMPONENT_INSET - 16}
            percent={
              <NumberField
                value={row.percent || ''}
                onCommit={(value) => actions.setPercent(matIndex, value)}
                width={PERCENT_WIDTH}
                max={100}
                inputProps={{ 'aria-label': `Component ${index + 1} ${label}` }}
              />
            }
            action={
              <RemoveButton
                label={`Remove component ${index + 1} composition ${matIndex + 1}`}
                onClick={() => actions.removeMaterial(matIndex)}
              />
            }
          >
            <SelectField
              clearable
              id={`${baseId}-m${matIndex}`}
              value={row.material}
              options={toOptions(MATERIALS, usedElsewhere)}
              onChange={(value) => actions.setMaterial(matIndex, value)}
            />
          </GridRow>
        );
      })}

      <GridRow
        label="Total %"
        labelSx={{ typography: 'subtitle2' }}
        indent={COMPONENT_INSET - 16}
        percent={
          <Box
            role="status"
            aria-label={`Component ${index + 1} total ${total}%`}
            sx={{ textAlign: 'center', typography: 'subtitle2', color: total === 100 ? 'text.primary' : 'error.darker' }}
          >
            {total}%
          </Box>
        }
        action={<span />}
      >
        <span />
      </GridRow>
    </Box>
  );
}

function CareGroup({ index, group, isOnly, actions }) {
  const baseId = useId();

  return (
    <>
      <SubsectionHeading
        actions={
          index === 0 ? (
            <Tooltip title="Add a new Care Label section when a different label or care codes are needed for part of this composition">
              <IconButton aria-label="Add care label section" onClick={actions.addGroup} sx={{ width: ACTION_SIZE, height: ACTION_SIZE, p: 0 }}>
                <Iconify icon="lucide:git-branch-plus" width={18} />
              </IconButton>
            </Tooltip>
          ) : (
            <RemoveButton label={`Remove care label ${index + 1}`} onClick={actions.removeGroup} />
          )
        }
      >
        Care Label{isOnly ? '' : ` ${index + 1}`}
      </SubsectionHeading>

      <GridRow label="Care Label" htmlFor={`${baseId}-label`}>
        <SelectField
          clearable
          id={`${baseId}-label`}
          value={group.label}
          options={toOptions(CARE_LABELS)}
          onChange={actions.setLabel}
        />
      </GridRow>

      {group.codes.map((code, codeIndex) => {
        const usedElsewhere = new Set(group.codes.filter((c, i) => i !== codeIndex && c));
        return (
          <GridRow
            // Codes are positional; the index is the row's identity.
            // eslint-disable-next-line react/no-array-index-key
            key={codeIndex}
            label={`Care Code ${codeIndex + 1}`}
            htmlFor={`${baseId}-code${codeIndex}`}
            action={
              <RemoveButton
                label={`Remove care code ${codeIndex + 1}`}
                onClick={() => actions.removeCode(codeIndex)}
                hidden={codeIndex < MIN_CARE_CODES}
              />
            }
          >
            <SelectField
              clearable
              id={`${baseId}-code${codeIndex}`}
              value={code}
              options={toOptions(CARE_CODES, usedElsewhere)}
              onChange={(value) => actions.setCode(codeIndex, value)}
            />
          </GridRow>
        );
      })}

      <AddRow
        label="Add Care Code"
        onClick={actions.addCode}
        disabled={group.codes.length >= MAX_CARE_CODES}
        disabledReason={`No additional care code can be added because the maximum of ${MAX_CARE_CODES} care codes has been reached.`}
      />
    </>
  );
}

// Header actions: copy from another complete card, and split one piece out.
function CardActions({ sources, canSplit, qty, onCopy, onSplit }) {
  const [anchor, setAnchor] = useState(null);

  const iconSx = { width: ACTION_SIZE, height: ACTION_SIZE, p: 0, color: 'text.secondary' };

  return (
    <>
      {sources.length === 1 && (
        <Tooltip title={sources[0].label}>
          <IconButton aria-label={sources[0].label} onClick={() => onCopy(sources[0].index)} sx={iconSx}>
            <Iconify icon="lucide:copy" width={18} />
          </IconButton>
        </Tooltip>
      )}

      {sources.length > 1 && (
        <>
          <Tooltip title="Copy from other Pieces">
            <IconButton
              aria-label="Copy from other Pieces"
              aria-haspopup="menu"
              aria-expanded={Boolean(anchor)}
              onClick={(event) => setAnchor(event.currentTarget)}
              sx={iconSx}
            >
              <Iconify icon="lucide:copy" width={18} />
            </IconButton>
          </Tooltip>
          <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
            {sources.map((source) => (
              <MenuItem
                key={source.index}
                onClick={() => {
                  setAnchor(null);
                  onCopy(source.index);
                }}
              >
                {source.label}
              </MenuItem>
            ))}
          </Menu>
        </>
      )}

      {canSplit && (
        <Tooltip
          title={`Use Split 1 Piece Out when one piece from this section needs different composition details. This creates a new section with quantity 1 and decreases this section by 1 (currently ${qty} pieces).`}
        >
          <IconButton aria-label="Split 1 Piece Out" onClick={onSplit} sx={iconSx}>
            <Iconify icon="lucide:split" width={18} />
          </IconButton>
        </Tooltip>
      )}
    </>
  );
}

// ----------------------------------------------------------------------

export function FabricPartCard({ part, title, single, multiComp, typeTotal, sources, expanded, onToggle, on }) {
  const baseId = useId();
  const usedComponentTypes = (compIndex) =>
    new Set(part.components.filter((_, i) => i !== compIndex).map((c) => c.type).filter(Boolean));

  return (
    <CollapsibleCard
      title={title}
      expanded={expanded}
      onToggle={onToggle}
      actions={
        <CardActions
          sources={sources}
          canSplit={part.qty > 1}
          qty={part.qty}
          onCopy={on.copyFrom}
          onSplit={on.split}
        />
      }
    >
      {multiComp && (
        <GridRow label="Quantity (this composition)" htmlFor={`${baseId}-qty`}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <NumberField id={`${baseId}-qty`} value={part.qty} onCommit={on.setQty} width={PERCENT_WIDTH} />
            {typeTotal != null && (
              <Typography variant="body2" color="text.secondary">
                of {typeTotal} pieces for {part.type}
              </Typography>
            )}
          </Box>
        </GridRow>
      )}

      <GridRow label="Product Type (Sets)" htmlFor={`${baseId}-type`}>
        {single ? (
          <SelectField
            clearable
            id={`${baseId}-type`}
            value={part.type}
            options={toOptions(SET_PRODUCT_TYPES)}
            onChange={(value) => on.setField('type', value)}
          />
        ) : (
          // Set pieces take their type from Sets & Packs.
          <TextField
            fullWidth
            disabled
            id={`${baseId}-type`}
            value={part.type || 'Not Loaded'}
            sx={[fieldSx, { '& .MuiInputBase-root': { bgcolor: 'background.neutral' } }]}
          />
        )}
      </GridRow>

      <GridRow label="Int. Fabric Type" htmlFor={`${baseId}-fabric`}>
        <SelectField
          clearable
          id={`${baseId}-fabric`}
          value={part.fabricSetType}
          options={toOptions(INT_FABRIC_TYPES)}
          onChange={(value) => on.setField('fabricSetType', value)}
        />
      </GridRow>

      <GridRow label="Include Fastenings Text" htmlFor={`${baseId}-fastening`}>
        <Checkbox
          id={`${baseId}-fastening`}
          checked={part.trimFastening}
          onChange={(event) => on.setField('trimFastening', event.target.checked)}
          sx={{ ml: -1 }}
        />
      </GridRow>

      <SubsectionHeading>Components</SubsectionHeading>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {part.components.map((component, compIndex) => (
          <ComponentBlock
            key={component.key}
            index={compIndex}
            component={component}
            otherTypes={usedComponentTypes(compIndex)}
            canRemove={part.components.length > 1}
            actions={{
              setType: (value) => on.setComponentType(compIndex, value),
              remove: () => on.removeComponent(compIndex),
              setMaterial: (matIndex, value) => on.setMaterial(compIndex, matIndex, value),
              setPercent: (matIndex, value) => on.setPercent(compIndex, matIndex, value),
              removeMaterial: (matIndex) => on.removeMaterial(compIndex, matIndex),
            }}
          />
        ))}
      </Box>
      <AddRow
        label="Add Component"
        onClick={on.addComponent}
        disabled={part.components.length >= MAX_COMPONENTS}
        disabledReason={`No additional component can be added because the maximum of ${MAX_COMPONENTS} components has been reached.`}
      />

      {part.care.map((group, groupIndex) => (
        <CareGroup
          key={group.key}
          index={groupIndex}
          group={group}
          isOnly={part.care.length === 1}
          actions={{
            addGroup: on.addCareGroup,
            removeGroup: () => on.removeCareGroup(groupIndex),
            setLabel: (value) => on.setCareLabel(groupIndex, value),
            setCode: (codeIndex, value) => on.setCareCode(groupIndex, codeIndex, value),
            addCode: () => on.addCareCode(groupIndex),
            removeCode: (codeIndex) => on.removeCareCode(groupIndex, codeIndex),
          }}
        />
      ))}
    </CollapsibleCard>
  );
}
