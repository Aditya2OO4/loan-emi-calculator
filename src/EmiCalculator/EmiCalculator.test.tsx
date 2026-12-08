import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { EmiCalculator } from './EmiCalculator'

function setup() {
  const user = userEvent.setup()
  render(<EmiCalculator />)
  return {
    user,
    amount: screen.getByLabelText('Loan amount'),
    rate: screen.getByLabelText('Interest rate (per year)'),
    years: screen.getByLabelText('years'),
    months: screen.getByLabelText('months'),
    emi: screen.getByRole('status', { name: 'Monthly EMI' }),
  }
}

const replace = async (user: ReturnType<typeof userEvent.setup>, el: HTMLElement, text: string) => {
  await user.clear(el)
  if (text) await user.type(el, text)
}

describe('<EmiCalculator />', () => {
  it('shows results for the default loan', () => {
    const { emi } = setup()
    expect(emi).toHaveTextContent('₹21,695.58')
    expect(screen.getByText('₹27,06,939.40')).toBeInTheDocument()
    expect(screen.getByText('₹52,06,939.40')).toBeInTheDocument()
    expect(screen.getByText('for 240 months')).toBeInTheDocument()
  })

  it('recalculates as the inputs change', async () => {
    const { user, amount, rate, years, emi } = setup()
    await replace(user, amount, '1000000')
    await replace(user, rate, '12')
    await replace(user, years, '1')
    expect(emi).toHaveTextContent('₹88,848.79')
  })

  it('groups the amount when the field loses focus', async () => {
    const { user, amount } = setup()
    await replace(user, amount, '7500000')
    await user.tab()
    expect(amount).toHaveValue('75,00,000')
  })

  it('handles an interest-free loan', async () => {
    const { user, amount, rate, years, months, emi } = setup()
    await replace(user, amount, '120000')
    await replace(user, rate, '0')
    await replace(user, years, '1')
    await replace(user, months, '')
    expect(emi).toHaveTextContent('₹10,000.00')
    expect(screen.getByText('₹0.00')).toBeInTheDocument()
  })

  it('hides stale results at once and explains the error after blur', async () => {
    const { user, rate, emi } = setup()
    await replace(user, rate, '75')
    expect(emi).toHaveTextContent('—')
    expect(screen.queryByText('Enter a rate from 0% to 50%.')).not.toBeInTheDocument()

    await user.tab()
    expect(rate).toHaveAttribute('aria-invalid', 'true')
    expect(rate).toHaveAccessibleDescription('Enter a rate from 0% to 50%.')

    await replace(user, rate, '9')
    expect(rate).toHaveAttribute('aria-invalid', 'false')
    expect(emi).not.toHaveTextContent('—')
  })

  it('validates tenure only after focus leaves both fields', async () => {
    const { user, years, months } = setup()
    await user.clear(years)
    await user.clear(months)
    await user.click(years)
    await user.tab()
    expect(months).toHaveFocus()
    expect(screen.queryByText('Enter a tenure.')).not.toBeInTheDocument()

    await user.tab()
    expect(years).toHaveAccessibleDescription('Enter a tenure.')
    expect(months).toHaveAccessibleDescription('Enter a tenure.')
  })

  it('does not clash when rendered twice', () => {
    render(
      <>
        <EmiCalculator />
        <EmiCalculator />
      </>,
    )
    const ids = Array.from(document.querySelectorAll('[id]'), (el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
