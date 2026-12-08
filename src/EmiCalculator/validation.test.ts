import { describe, expect, it } from 'vitest'
import { parseAmount, parseRate, parseTenure } from './validation'

describe('parseAmount', () => {
  it.each([
    ['2500000', 2_500_000],
    ['25,00,000', 2_500_000],
    ['2,500,000', 2_500_000],
    [' 1000 ', 1_000],
    ['1000000000', 1_000_000_000],
  ])('accepts %j', (input, value) => {
    expect(parseAmount(input)).toEqual({ value, error: null })
  })

  it.each([
    '', '   ', 'abc', '-5000', '1e6', '0x1000', '5000.50', '25,0000', '1,5', '12,,000',
    '999', '0', '1000000001', 'Infinity',
  ])('rejects %j', (input) => {
    expect(parseAmount(input).value).toBeNull()
    expect(parseAmount(input).error).toBeTruthy()
  })
})

describe('parseRate', () => {
  it.each([['0', 0], ['8.5', 8.5], ['.5', 0.5], ['9.', 9], ['50', 50]])(
    'accepts %j',
    (input, value) => {
      expect(parseRate(input)).toEqual({ value, error: null })
    },
  )

  it.each(['', '.', '-1', '50.01', '8,5', '8.5%', '1e1', 'NaN'])('rejects %j', (input) => {
    expect(parseRate(input).value).toBeNull()
  })
})

describe('parseTenure', () => {
  it.each([
    ['20', '0', 240],
    ['20', '', 240],
    ['', '18', 18],
    ['2', '6', 30],
    ['0', '1', 1],
    ['30', '0', 360],
    ['0', '360', 360],
  ])('%j years and %j months', (years, months, value) => {
    expect(parseTenure(years, months).value).toBe(value)
  })

  it.each([['', ''], ['0', '0'], ['30', '1'], ['31', ''], ['1.5', ''], ['-1', ''], ['5', 'x']])(
    'rejects %j years and %j months',
    (years, months) => {
      expect(parseTenure(years, months).value).toBeNull()
    },
  )
})
