# Loan EMI calculator

A React and TypeScript component that shows the monthly EMI, total interest and total payable for a fixed-rate loan.

![The calculator showing a ₹25,00,000 loan at 8.5% over 20 years](docs/screenshot.png)

## Run it

Requires Node.js 22.22.2 or later (see `engines` in `package.json`).

```bash
npm ci
npm run dev       # local dev server
npm test          # unit and component tests
npm run lint
npm run build     # type-check and build to dist/
```

## Use the component

Copy `src/EmiCalculator/` into a React project that supports CSS Modules (Vite and Next.js do out of the box).

```tsx
import { EmiCalculator } from './EmiCalculator'

export default function Page() {
  return <EmiCalculator />
}
```

It uses IBM Plex Sans if the page loads it, and the system font otherwise. The calculation is also exported on its own as `calculateEmi(principal, annualRatePercent, months)`.

## Calculation

Reducing-balance method:

```
EMI = P × r / (1 − (1 + r)^−n)
```

`P` is the principal, `r` the annual rate divided by 1200, and `n` the number of months. At 0% interest the EMI is `P / n`.

Total payable is the unrounded EMI × `n`, rounded to paise. Lenders usually round the instalment and adjust the final payment, so their totals can differ slightly.

## Input rules

| Input         | Accepted                                                      |
| ------------- | ------------------------------------------------------------- |
| Loan amount   | Whole rupees from ₹1,000 to ₹100 crore, with or without commas |
| Interest rate | 0% to 50% per year, decimals allowed                          |
| Tenure        | 1 to 360 months in total, entered as years and/or months      |

An invalid input clears the results immediately, so an outdated figure is never shown. Its error message appears once you leave the field.
