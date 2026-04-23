import { describe, it, expect } from 'vitest'
import { formatPrice } from './format-price'

describe('formatPrice', () => {
  it('should format cents to BRL currency string', () => {
    expect(formatPrice(29990)).toBe('R$\u00a0299,90')
  })

  it('should handle zero cents', () => {
    expect(formatPrice(0)).toBe('R$\u00a00,00')
  })

  it('should handle small amounts', () => {
    expect(formatPrice(50)).toBe('R$\u00a00,50')
  })
})
