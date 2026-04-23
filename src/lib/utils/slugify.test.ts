import { describe, it, expect } from 'vitest'
import { slugify } from './slugify'

describe('slugify', () => {
  it('should convert text to slug', () => {
    expect(slugify('Vestido Midi Linho')).toBe('vestido-midi-linho')
  })

  it('should remove special characters', () => {
    expect(slugify('Camiseta de Algodão!')).toBe('camiseta-de-algodao')
  })

  it('should handle multiple spaces and dashes', () => {
    expect(slugify('  Calça --- Jeans  ')).toBe('calca-jeans')
  })
})
