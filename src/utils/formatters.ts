import type { BenchmarkUnit } from '../types/workbook';

export function formatCurrency(value: number, currency = 'USD'): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactCurrency(value: number, currency = 'USD'): string {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const symbol = currency === 'USD' ? '$' : `${currency} `;
  if (abs >= 1_000_000) {
    return `${sign}${symbol}${(abs / 1_000_000).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${symbol}${(abs / 1_000).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    })}K`;
  }
  return formatCurrency(value, currency);
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '—';
  return `${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function formatSignedPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '—';
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${formatPercent(value, decimals)}`;
}

export function formatSignedCurrency(value: number, currency = 'USD'): string {
  if (!Number.isFinite(value)) return '—';
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${formatCurrency(value, currency)}`;
}

export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatTimestamp(isoString: string | null): string {
  if (!isoString) return 'Not saved yet';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Not saved yet';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatMetricByUnit(
  value: number | null,
  unit: BenchmarkUnit,
  currency = 'USD'
): string {
  if (value === null || !Number.isFinite(value)) return '—';
  switch (unit) {
    case '%':
      return formatPercent(value, 1);
    case 'Currency':
      return formatCurrency(value, currency);
    case 'Days':
      return `${formatNumber(value, 0)} days`;
    case 'Ratio':
      return `${formatNumber(value, 2)}x`;
    case 'Qualitative':
      return formatNumber(value, 1);
    default:
      return formatNumber(value, 1);
  }
}
