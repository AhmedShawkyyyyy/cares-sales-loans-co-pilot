const amountFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const EASTERN_ARABIC_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_INDIC_DIGITS.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(EASTERN_ARABIC_DIGITS.indexOf(digit)))
    .replace(/[٬،]/g, ',')
    .replace(/٫/g, '.');
}

/** Formats a monetary/decimal amount with Latin digits and grouping. */
export function formatAmount(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }

  return amountFormatter.format(Number.isFinite(value) ? value : 0);
}

/** Formats a whole number (installments, etc.) with grouping. */
export function formatInteger(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }

  return integerFormatter.format(value);
}

/** Formats a percentage with up to two decimal places. */
export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }

  return percentFormatter.format(value);
}

/** Formats a value for a thousands-separated text input. */
export function formatThousandsInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return '';
  }

  return integerFormatter.format(Math.round(value));
}

/**
 * Parses user input containing grouping separators, Arabic digits,
 * or a currency suffix into a finite number.
 *
 * Both "." and "," are accepted as decimal separators (e.g. "14.5",
 * "14,5", "14٫5"). When several separators are present, the rightmost
 * one is treated as the decimal separator and the rest as grouping.
 */
export function parseNumericInput(rawValue: string): number | null {
  const normalized = normalizeDigits(rawValue)
    .replace(/[^\d.,-]/g, '')
    .trim();

  if (normalized === '') {
    return null;
  }

  const result = normalizeSeparators(normalized);

  if (result === '' || result === '-' || result === '.') {
    return null;
  }

  const parsed = Number.parseFloat(result);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Resolves decimal vs. grouping separators. Commas are treated as
 * grouping only when they look like thousands groups ("1,234"), so
 * decimal commas such as "14,5" keep working.
 */
function normalizeSeparators(value: string): string {
  const lastDot = value.lastIndexOf('.');
  const lastComma = value.lastIndexOf(',');
  const commaCount = (value.match(/,/g) ?? []).length;

  if (lastDot !== -1 && lastComma !== -1) {
    // The rightmost separator is the decimal one.
    return lastComma > lastDot
      ? `${value.slice(0, lastComma).replace(/[.,]/g, '')}.${value.slice(lastComma + 1).replace(/[.,]/g, '')}`
      : `${value.slice(0, lastDot).replace(/[.,]/g, '')}.${value.slice(lastDot + 1).replace(/[.,]/g, '')}`;
  }

  if (lastComma !== -1) {
    const parts = value.split(',');
    const leadingPart = parts[0].replace('-', '');
    const lastPart = parts[parts.length - 1];
    const isGrouping = commaCount > 1 || (lastPart.length === 3 && leadingPart.length <= 3);

    return isGrouping ? value.replace(/,/g, '') : `${parts.slice(0, -1).join('')}.${lastPart}`;
  }

  return value;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Rounds a percentage input to a sane two-decimal precision. */
export function roundPercent(value: number): number {
  return Math.round(value * 100) / 100;
}
