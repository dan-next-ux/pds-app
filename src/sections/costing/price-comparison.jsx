import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify/iconify';

import { SoftLabel } from './soft-label';
import { MODE_ICONS } from './costing-grid';
import { fixed, money, marginDelta, setMainSupplier, comparisonSummaries } from './costing-logic';

function Delta({ delta }) {
  if (!delta) return null;
  return (
    <Tooltip title={delta.title}>
      <SoftLabel
        tabIndex={0}
        color={delta.good ? 'success' : 'error'}
        startIcon={<Iconify icon={delta.up ? 'lucide:arrow-up' : 'lucide:arrow-down'} width={14} />}
        sx={{ mt: 0.5 }}
      >
        {delta.text}
      </SoftLabel>
    </Tooltip>
  );
}

function Stat({ label, value, delta }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" component="div">
        {label}
      </Typography>
      <Box sx={(theme) => ({ fontFamily: theme.typography.fontMonoFamily, fontSize: 18, fontWeight: 600 })}>{value}</Box>
      <Delta delta={delta} />
    </Box>
  );
}

function TermsPopover({ supplier, anchorEl, onClose, onChangeSupplier }) {
  const terms = supplier
    ? [
        ['Country of Despatch', supplier.cod],
        ['Point of Despatch', supplier.pod],
        ['Commission (%)', fixed(supplier.comm, 2)],
        ['Agent Commission (%)', fixed(supplier.agComm, 2)],
        ['Commission Discount (%)', fixed(supplier.commDisc, 2)],
        ['Royalty Type', supplier.royType],
        ['Landed Transport', supplier.land],
      ]
    : [];

  return (
    <Popover
      open={Boolean(supplier && anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      slotProps={{ paper: { sx: { p: 2, width: 320 }, 'aria-label': 'Supplier terms' } }}
    >
      {supplier && (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="subtitle1" sx={{ flex: '1 1 auto' }}>
              {supplier.name}
            </Typography>
            <IconButton size="small" aria-label="Close supplier terms" onClick={onClose}>
              <Iconify icon="lucide:x" width={18} />
            </IconButton>
          </Box>
          <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 2, rowGap: 0.75, typography: 'body2' }}>
            {terms.map(([label, value]) => (
              <Box key={label} sx={{ display: 'contents' }}>
                <Box component="dt" sx={{ color: 'text.secondary' }}>
                  {label}
                </Box>
                <Box component="dd" sx={{ m: 0, textAlign: 'right' }}>
                  {value === '' || value === undefined || value === null ? '—' : value}
                </Box>
              </Box>
            ))}
          </Box>
          <Button
            fullWidth
            variant="outlined"
            sx={{ mt: 2 }}
            startIcon={<Iconify icon="lucide:square-arrow-out-up-right" width={18} />}
            onClick={onChangeSupplier}
          >
            Change on Supplier tab
          </Button>
        </>
      )}
    </Popover>
  );
}

export function PriceComparison({ state, apply, onViewBreakdown, onChangeSupplier }) {
  const [terms, setTerms] = useState({ key: null, anchorEl: null });
  const summaries = comparisonSummaries(state);

  if (!summaries.length) {
    return (
      <Box sx={{ py: 5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, color: 'text.disabled' }}>
        <Iconify icon="lucide:circle-help" width={40} />
        <Typography variant="subtitle1" color="text.secondary">
          No suppliers confirmed yet
        </Typography>
      </Box>
    );
  }

  const mainSupplier = state.suppliers.find((supplier) => supplier.key === state.mainSupplier);
  const termsSupplier = state.suppliers.find((supplier) => supplier.key === terms.key);

  return (
    <>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))' }} aria-label="Confirmed supplier price comparison">
        {summaries.map(({ supplier, mode, avgMargin, avgCost }) => {
          const main = state.mainSupplier === supplier.key;
          const locked = state.mainSupplier !== null && !main;
          const mainTitle = locked
            ? 'Clear the current main cost before choosing another supplier'
            : main
              ? 'Clear main cost'
              : `Set ${supplier.name} as main cost`;

          return (
            <Paper
              key={supplier.key}
              variant="outlined"
              sx={(theme) => ({
                p: 2.5,
                borderRadius: 2,
                ...(main && { borderColor: theme.palette.success.dark, boxShadow: `0 0 0 1px ${theme.palette.success.dark}` }),
              })}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
                <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="subtitle1" noWrap>
                      {supplier.name}
                    </Typography>
                    {supplier.code && <SoftLabel>{supplier.code}</SoftLabel>}
                  </Box>
                  <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center', gap: 0.5, typography: 'body2', color: 'text.secondary' }}>
                    <Iconify icon="lucide:map-pin" width={16} />
                    {[supplier.cod, supplier.pod].filter(Boolean).join(' · ') || '—'}
                    {mode && (
                      <Tooltip title={`Preferred transport: ${mode}`}>
                        <Box component="span" sx={{ ml: 1, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                          <Iconify icon={MODE_ICONS[mode]} width={16} />
                          {mode}
                        </Box>
                      </Tooltip>
                    )}
                  </Box>
                  <Button
                    size="small"
                    variant="text"
                    sx={{ mt: 0.5, ml: -0.5, color: 'text.secondary' }}
                    startIcon={<Iconify icon="lucide:info" width={16} />}
                    aria-haspopup="dialog"
                    aria-expanded={terms.key === supplier.key}
                    onClick={(event) => setTerms({ key: supplier.key, anchorEl: event.currentTarget })}
                  >
                    View Terms
                  </Button>
                </Box>

                <Tooltip title={mainTitle}>
                  <span>
                    <Button
                      size="small"
                      variant={main ? 'contained' : 'outlined'}
                      color={main ? 'success' : 'inherit'}
                      disabled={locked}
                      aria-pressed={main}
                      startIcon={main ? <Iconify icon="lucide:check" width={16} /> : undefined}
                      onClick={() => apply((prev) => setMainSupplier(prev, supplier.key))}
                      sx={{ whiteSpace: 'nowrap', ...(main && { color: 'common.white' }) }}
                    >
                      {main ? 'Main Cost' : 'Set Main Cost'}
                    </Button>
                  </span>
                </Tooltip>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 2 }}>
                <Stat
                  label="Avg Margin"
                  value={avgMargin === null ? '—' : `${fixed(avgMargin, 2)}%`}
                  delta={marginDelta(avgMargin, state.targetMargin, false)}
                />
                <Stat label="Avg Cost" value={money(avgCost)} />
                <Stat
                  label="Vs. Last Season"
                  value={money(supplier.lastSeasonPrice)}
                  delta={marginDelta(avgCost, supplier.lastSeasonPrice, true)}
                />
              </Box>
            </Paper>
          );
        })}
      </Box>

      <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', gap: 1, typography: 'body2' }}>
          {mainSupplier ? (
            <>
              <Iconify icon="lucide:circle-check" width={18} sx={{ color: 'success.dark' }} />
              {mainSupplier.name} is the main cost
            </>
          ) : (
            <Box component="span" sx={{ color: 'text.secondary' }}>
              No main cost chosen yet.
            </Box>
          )}
        </Box>
        <Button variant="text" onClick={onViewBreakdown}>
          View Cost Breakdown
        </Button>
      </Box>

      <TermsPopover
        supplier={termsSupplier}
        anchorEl={terms.anchorEl}
        onClose={() => setTerms({ key: null, anchorEl: null })}
        onChangeSupplier={onChangeSupplier}
      />
    </>
  );
}
