export const slugify = (text: string) => {
  return text
    .toString()
    .normalize('NFD') // Normaliza para decompor caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '') // Remove os acentos
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Substitui espaços por dashes
    .replace(/[^\w-]+/g, '') // Remove caracteres não alfanuméricos (exceto dashes)
    .replace(/--+/g, '-') // Remove dashes duplicados
}
