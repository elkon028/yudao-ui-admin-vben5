const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
const numbers = '0123456789'
const specials = '!$%^&*()_+|~-=`{}[]:;<>?,./'

interface Options {
  length: number
  numeric?: boolean
  letters?: boolean
  special?: boolean
  exclude?: string[]
}

function _defaults(opts: Partial<Options>): Options {
  return {
    length: opts.length ?? 8,
    numeric: opts.numeric ?? true,
    letters: opts.letters ?? true,
    special: opts.special ?? false,
    exclude: opts.exclude ?? [],
  }
}

function _buildChars(opts: Options): string {
  let chars = ''
  if (opts.numeric) {
    chars += numbers
  }
  if (opts.letters) {
    chars += letters
  }
  if (opts.special) {
    chars += specials
  }

  // 使用Set来高效地排除字符
  const excludeSet = new Set(opts.exclude)
  return [...chars].filter((char) => !excludeSet.has(char)).join('')
}

export function randomString(opts: Options): string {
  const options = _defaults(opts)
  const randomChars = _buildChars(options)
  let rnd = ''

  for (let i = 0; i < options.length; i++) {
    const randomIndex = Math.floor(Math.random() * randomChars.length)
    rnd += randomChars[randomIndex]
  }

  return rnd
}
