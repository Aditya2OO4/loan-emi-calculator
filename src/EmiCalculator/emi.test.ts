import { describe, expect, it } from 'vitest'
import { calculateEmi } from './emi'

describe('calculateEmi', () => {
  // Reference values calculated separately with high-precision decimal arithmetic.
  it.each([
    [2_500_000, 8.5, 240, 21695.58, 2706939.4],
    [1_000_000, 12, 12, 88848.79, 66185.46],
    [500_000, 10.5, 60, 10746.95, 144817.01],
    [100_000, 12, 1, 101000, 1000],
    [1_000_000_000, 50, 360, 41666683.94, 14000006219.21],
  ])('principal %d at %d%% for %d months', (principal, rate, months, emi, interest) => {
    const result = calculateEmi(principal, rate, months)
    expect(result.emi).toBeCloseTo(emi, 2)
    expect(result.totalInterest).toBeCloseTo(interest, 2)
    expect(result.totalPayment).toBeCloseTo(principal + interest, 2)
  })

  it('splits the principal evenly at 0%', () => {
    expect(calculateEmi(120_000, 0, 12)).toEqual({
      emi: 10_000,
      totalInterest: 0,
      totalPayment: 120_000,
    })
  })

  it('stays accurate at a near-zero rate', () => {
    const result = calculateEmi(120_000, 1e-9, 12)
    expect(result.emi).toBeCloseTo(10_000, 4)
    expect(result.totalInterest).toBeCloseTo(0, 2)
  })

  it('repays the balance exactly over the tenure', () => {
    for (const principal of [1_000, 75_000, 2_500_000, 50_000_000]) {
      for (const rate of [0, 0.1, 7.35, 18, 50]) {
        for (const months of [1, 7, 84, 360]) {
          const { emi } = calculateEmi(principal, rate, months)
          // Work backwards: the principal is the present value of the payments.
          let presentValue = 0
          for (let k = 1; k <= months; k++) presentValue += emi / (1 + rate / 1200) ** k
          expect(presentValue / principal).toBeCloseTo(1, 9)
        }
      }
    }
  })
})
