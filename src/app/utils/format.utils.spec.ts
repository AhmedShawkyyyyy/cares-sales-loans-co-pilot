import { parseNumericInput } from './format.utils';

describe('parseNumericInput', () => {
  it('parses decimal rates typed with a dot', () => {
    expect(parseNumericInput('14.5')).toBe(14.5);
    expect(parseNumericInput('14.7')).toBe(14.7);
    expect(parseNumericInput('14.')).toBe(14);
  });

  it('parses decimal rates typed with a comma', () => {
    expect(parseNumericInput('14,5')).toBe(14.5);
    expect(parseNumericInput('14,75')).toBe(14.75);
    expect(parseNumericInput('0,5')).toBe(0.5);
  });

  it('parses Arabic-Indic digits and Arabic separators', () => {
    expect(parseNumericInput('١٤.٥')).toBe(14.5);
    expect(parseNumericInput('14٫5')).toBe(14.5);
    expect(parseNumericInput('14٬5')).toBe(14.5);
  });

  it('keeps thousands grouping separators', () => {
    expect(parseNumericInput('1,000')).toBe(1000);
    expect(parseNumericInput('1,234,567')).toBe(1234567);
    expect(parseNumericInput('1,234.5')).toBe(1234.5);
    expect(parseNumericInput('1.234,5')).toBe(1234.5);
  });

  it('returns null for incomplete input', () => {
    expect(parseNumericInput('')).toBeNull();
    expect(parseNumericInput('.')).toBeNull();
    expect(parseNumericInput('-')).toBeNull();
    expect(parseNumericInput('abc')).toBeNull();
  });
});
