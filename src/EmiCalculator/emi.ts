export interface EmiResult {
  emi: number
  totalInterest: number
  totalPayment: number
}

/**
 * Reducing-balance EMI: P × r / (1 − (1 + r)^−n), where r is the monthly rate.
 * Expects validated inputs: principal > 0, annualRate >= 0 (percent), months >= 1.
 */
export function calculateEmi(principal: number, annualRate: number, months: number): EmiResult {
  const r = annualRate / 12 / 100
  // At 0% the formula divides by zero. expm1/log1p stay accurate for very small rates.
  const emi =
    r === 0 ? principal / months : (principal * r) / -Math.expm1(-months * Math.log1p(r))
  // Rounded to paise, so floating-point noise never shows up as interest.
  const totalPayment = Math.round(emi * months * 100) / 100

  return { emi, totalPayment, totalInterest: totalPayment - principal }
}
