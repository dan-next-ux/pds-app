import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink, useParams } from 'react-router';

import { useItemSets } from 'src/store/item-sets';
import { useItemFabric } from 'src/store/item-fabric';
import { itemPath } from 'src/layouts/nav-config';
import { setPartUniqueComps } from 'src/components/sets/set-logic';

import * as F from 'src/components/fabric/fabric-logic';
import { FabricPartCard } from 'src/components/fabric/fabric-part-card';

// "3x Tops", or "2x Tops - Composition 1" when a type has several compositions.
function cardTitle(part, typeCount, typeIndex) {
  const type = part.type || 'Unspecified';
  return typeCount > 1 ? `${part.qty}x ${type} - Composition ${typeIndex}` : `${part.qty}x ${type}`;
}

function CompositionFooter({ parts }) {
  const { valid, text } = F.summarise(parts);
  const message = !valid ? 'Incomplete - all components must equal 100%' : text || 'No composition generated.';

  return (
    <Box
      component="footer"
      aria-label="Fabric and Material summary"
      sx={(theme) => ({
        position: 'sticky',
        bottom: 0,
        mt: 'auto',
        px: 4,
        py: 2,
        backdropFilter: 'blur(6px)',
        bgcolor: alpha(theme.palette.background.neutral, 0.8),
      })}
    >
      <Card sx={{ px: 3, py: 2, display: 'flex', gap: 2, alignItems: 'baseline' }}>
        <Typography variant="subtitle2" sx={{ flexShrink: 0 }}>
          Full Composition
        </Typography>
        <Typography
          variant="body2"
          aria-live="polite"
          sx={{ color: valid && text ? 'text.primary' : valid ? 'text.secondary' : 'warning.darker' }}
        >
          {message}
        </Typography>
      </Card>
    </Box>
  );
}

function DuplicateDialog({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Duplicate Composition</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 1 }}>
          A Product Type already has the same composition loaded.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Change Composition or remove the duplicate Product Type in Sets &amp; Packs and update Pieces.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={onClose} sx={{ bgcolor: 'text.primary', color: 'background.paper', '&:hover': { bgcolor: 'text.secondary' } }}>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function FabricForm({ itemId }) {
  const [sets, updateSets] = useItemSets(itemId);
  const [fabric, updateFabric] = useItemFabric(itemId);
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [duplicate, setDuplicate] = useState(false);

  // Cards reconciled with the current Sets & Packs rows.
  const parts = useMemo(() => F.resolveParts(sets, fabric), [sets, fabric]);

  const single = F.isSingleItem(sets);
  const loaded = single || F.allSetTypesLoaded(sets);
  const mismatches = loaded && !single ? F.quantityMismatches(sets, parts) : [];

  // Apply an edit to the rendered cards (so rows keep their identity) and store the result.
  // Composition edits that would duplicate another card of the same type are rejected.
  const edit = (change) => {
    const result = change(parts);
    if (result.duplicate) {
      setDuplicate(true);
      return;
    }
    updateFabric((prev) => ({ ...prev, parts: result.parts ?? result, signature: F.setsSignature(sets) }));
  };

  const typeCounts = {};
  parts.forEach((p) => {
    const type = p.type || 'Unspecified';
    typeCounts[type] = (typeCounts[type] || 0) + 1;
  });
  const typeSeen = {};

  return (
    <Box sx={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 4, pb: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
          <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
            Fabric &amp; Material
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage item composition details.
          </Typography>
        </Box>

        {!loaded && (
          <Alert
            severity="warning"
            action={
              <Button component={RouterLink} to={itemPath(itemId, 'sets-packs')} color="inherit" size="small">
                Go to Sets &amp; Packs
              </Button>
            }
          >
            <strong>Product Type, Composition Not Loaded:</strong> Please load Product Type (Pieces) in Sets &amp;
            Packs.
          </Alert>
        )}

        {mismatches.length > 0 && (
          <Alert severity="warning">
            Composition quantities don’t total the pieces set in Sets &amp; Packs: {mismatches.join(', ')}.
          </Alert>
        )}

        {loaded &&
          parts.map((part, index) => {
            const type = part.type || 'Unspecified';
            typeSeen[type] = (typeSeen[type] || 0) + 1;
            const multiComp = typeCounts[type] > 1;
            const typeRow = sets.parts.find((row) => row.type && row.type === part.type);

            const run = (fn) => (...args) => edit((current) => fn(current, index, ...args));

            return (
              <FabricPartCard
                key={part.key}
                part={part}
                title={cardTitle(part, typeCounts[type], typeSeen[type])}
                single={single}
                multiComp={multiComp}
                typeTotal={typeRow ? Number(typeRow.qty) || null : null}
                sources={parts.length > 1 ? F.copySources(parts, index) : []}
                expanded={!collapsed.has(part.key)}
                onToggle={() =>
                  setCollapsed((prev) => {
                    const next = new Set(prev);
                    if (next.has(part.key)) next.delete(part.key);
                    else next.add(part.key);
                    return next;
                  })
                }
                on={{
                  setField: run(F.setPartField),
                  setQty: run(F.setPartQty),
                  setComponentType: run(F.setComponentType),
                  setMaterial: run(F.setMaterial),
                  setPercent: run(F.setPercent),
                  removeMaterial: run(F.removeMaterial),
                  addComponent: run(F.addComponent),
                  removeComponent: run(F.removeComponent),
                  setCareLabel: run(F.setCareLabel),
                  setCareCode: run(F.setCareCode),
                  addCareCode: run(F.addCareCode),
                  removeCareCode: run(F.removeCareCode),
                  addCareGroup: run(F.addCareGroup),
                  removeCareGroup: run(F.removeCareGroup),
                  copyFrom: (sourceIndex) => edit((current) => F.copyPart(current, index, sourceIndex)),
                  split: () => {
                    // The new card is one more unique composition on its Sets & Packs row.
                    const row = F.owningSetRow(sets, index);
                    edit((current) => F.splitPart(current, index));
                    updateSets((prev) => setPartUniqueComps(prev, row, (Number(prev.parts[row].uniqueComps) || 1) + 1));
                  },
                }}
              />
            );
          })}
      </Box>

      <CompositionFooter parts={loaded ? parts : []} />
      <DuplicateDialog open={duplicate} onClose={() => setDuplicate(false)} />
    </Box>
  );
}

export function FabricView() {
  const { itemId } = useParams();

  // Keyed so switching item resets which cards are collapsed.
  return <FabricForm key={itemId} itemId={itemId} />;
}
