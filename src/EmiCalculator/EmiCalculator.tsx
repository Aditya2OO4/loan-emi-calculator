import { useId, useState, type InputHTMLAttributes } from 'react'
import { calculateEmi } from './emi'
import { parseAmount, parseRate, parseTenure } from './validation'
import styles from './EmiCalculator.module.css'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const show = (value?: number) => (value === undefined ? '—' : money.format(value))

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & { errorId?: string }

function TextInput({ errorId, ...props }: TextInputProps) {
  return (
    <input
      autoComplete="off"
      inputMode="numeric"
      aria-invalid={Boolean(errorId)}
      aria-describedby={errorId}
      {...props}
    />
  )
}

export function EmiCalculator() {
  const id = useId()
  const [amount, setAmount] = useState('25,00,000')
  const [rate, setRate] = useState('8.5')
  const [years, setYears] = useState('20')
  const [months, setMonths] = useState('0')
  // Errors appear only after the user leaves a field, not on the first keystroke.
  const [touched, setTouched] = useState({ amount: false, rate: false, tenure: false })
  const touch = (field: keyof typeof touched) => setTouched((prev) => ({ ...prev, [field]: true }))

  const principal = parseAmount(amount)
  const annualRate = parseRate(rate)
  const tenure = parseTenure(years, months)

  const result =
    principal.value !== null && annualRate.value !== null && tenure.value !== null
      ? calculateEmi(principal.value, annualRate.value, tenure.value)
      : undefined

  const amountError = touched.amount && principal.error
  const rateError = touched.rate && annualRate.error
  const tenureError = touched.tenure && tenure.error
  const amountErrorId = amountError ? `${id}-amount-error` : undefined
  const rateErrorId = rateError ? `${id}-rate-error` : undefined
  const tenureErrorId = tenureError ? `${id}-tenure-error` : undefined

  return (
    <section className={styles.calculator} aria-labelledby={`${id}-title`}>
      <form className={styles.inputs} noValidate onSubmit={(e) => e.preventDefault()}>
        <h1 id={`${id}-title`} className={styles.title}>
          Loan EMI calculator
        </h1>

        <div className={styles.field}>
          <label htmlFor={`${id}-amount`}>Loan amount</label>
          <div className={styles.control} data-invalid={Boolean(amountError)}>
            <span aria-hidden="true">₹</span>
            <TextInput
              id={`${id}-amount`}
              value={amount}
              errorId={amountErrorId}
              onChange={(e) => setAmount(e.target.value)}
              onBlur={() => {
                touch('amount')
                // Add Indian digit grouping: 2500000 becomes 25,00,000.
                if (principal.value !== null) setAmount(principal.value.toLocaleString('en-IN'))
              }}
            />
          </div>
          {amountError && (
            <p id={amountErrorId} className={styles.error}>
              {amountError}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={`${id}-rate`}>Interest rate (per year)</label>
          <div className={styles.control} data-invalid={Boolean(rateError)}>
            <TextInput
              id={`${id}-rate`}
              inputMode="decimal"
              value={rate}
              errorId={rateErrorId}
              onChange={(e) => setRate(e.target.value)}
              onBlur={() => touch('rate')}
            />
            <span aria-hidden="true">%</span>
          </div>
          {rateError && (
            <p id={rateErrorId} className={styles.error}>
              {rateError}
            </p>
          )}
        </div>

        <fieldset
          className={styles.field}
          onBlur={(e) => {
            // Moving between years and months is not leaving the tenure.
            if (!e.currentTarget.contains(e.relatedTarget)) touch('tenure')
          }}
        >
          <legend>Tenure</legend>
          <div className={styles.pair}>
            <div className={styles.control} data-invalid={Boolean(tenureError)}>
              <TextInput
                id={`${id}-years`}
                value={years}
                errorId={tenureErrorId}
                onChange={(e) => setYears(e.target.value)}
              />
              <label htmlFor={`${id}-years`}>years</label>
            </div>
            <div className={styles.control} data-invalid={Boolean(tenureError)}>
              <TextInput
                id={`${id}-months`}
                value={months}
                errorId={tenureErrorId}
                onChange={(e) => setMonths(e.target.value)}
              />
              <label htmlFor={`${id}-months`}>months</label>
            </div>
          </div>
          {tenureError && (
            <p id={tenureErrorId} className={styles.error}>
              {tenureError}
            </p>
          )}
        </fieldset>
      </form>

      <div className={styles.results}>
        <p className={styles.emiLabel} id={`${id}-emi-label`}>
          Monthly EMI
        </p>
        <output className={styles.emi} aria-labelledby={`${id}-emi-label`}>
          {show(result?.emi)}
        </output>
        <p className={styles.note}>
          {result
            ? `for ${tenure.value} ${tenure.value === 1 ? 'month' : 'months'}`
            : 'Complete the loan details to see your EMI.'}
        </p>

        <div className={styles.bar} aria-hidden="true" data-empty={!result}>
          {result && (
            <>
              <span className={styles.principal} style={{ flexGrow: principal.value! }} />
              <span className={styles.interest} style={{ flexGrow: result.totalInterest }} />
            </>
          )}
        </div>

        <dl className={styles.breakdown}>
          <div>
            <dt>
              <span className={`${styles.key} ${styles.principal}`} aria-hidden="true" />
              Principal
            </dt>
            <dd>{show(result && principal.value!)}</dd>
          </div>
          <div>
            <dt>
              <span className={`${styles.key} ${styles.interest}`} aria-hidden="true" />
              Total interest
            </dt>
            <dd>{show(result?.totalInterest)}</dd>
          </div>
          <div className={styles.total}>
            <dt>Total payable</dt>
            <dd>{show(result?.totalPayment)}</dd>
          </div>
        </dl>

        <p className={styles.disclaimer}>
          Estimate for a fixed rate. Excludes fees and charges; your lender’s rounding may differ.
        </p>
      </div>
    </section>
  )
}
