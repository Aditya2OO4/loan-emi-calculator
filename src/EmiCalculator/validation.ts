export type Parsed = { value: number | null; error: string | null }

// No commas, 2,500,000 or 25,00,000. Misplaced commas are rejected, not stripped.
const AMOUNT = /^(\d+|\d{1,3}(,\d{3})+|\d{1,2}(,\d{2})*,\d{3})$/
const DECIMAL = /^-?(\d+(\.\d*)?|\.\d+)$/
const DIGITS = /^\d*$/

const fail = (error: string): Parsed => ({ value: null, error })

const inRange = (value: number, min: number, max: number, error: string): Parsed =>
  value >= min && value <= max ? { value, error: null } : fail(error)

export function parseAmount(input: string): Parsed {
  const text = input.trim()
  if (!text) return fail('Enter a loan amount.')
  if (!AMOUNT.test(text)) return fail('Enter whole rupees, such as 25,00,000.')

  const value = Number(text.replaceAll(',', ''))
  return inRange(value, 1_000, 1_000_000_000, 'Enter an amount from ₹1,000 to ₹100 crore.')
}

export function parseRate(input: string): Parsed {
  const text = input.trim()
  if (!text) return fail('Enter an interest rate.')
  if (!DECIMAL.test(text)) return fail('Enter a number, such as 8.5.')

  return inRange(Number(text), 0, 50, 'Enter a rate from 0% to 50%.')
}

/** Returns the tenure in months. A blank field counts as zero. */
export function parseTenure(yearsInput: string, monthsInput: string): Parsed {
  const years = yearsInput.trim()
  const months = monthsInput.trim()
  if (!years && !months) return fail('Enter a tenure.')
  if (!DIGITS.test(years) || !DIGITS.test(months)) {
    return fail('Use whole numbers for years and months.')
  }

  const total = Number(years) * 12 + Number(months)
  return inRange(total, 1, 360, 'Enter a tenure from 1 month to 30 years.')
}
