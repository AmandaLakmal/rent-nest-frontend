const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 font-semibold transition duration-150 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100'

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  brand: 'bg-brand text-white hover:bg-brand-deep',
  accent: 'bg-accent text-on-accent hover:bg-accent-hover',
  soft: 'bg-soft text-primary hover:bg-primary hover:text-on-primary',
  ghost: 'text-white hover:bg-white/10',
}

export const buttonClass = (variant = 'primary', extra = '') => `${base} ${variants[variant]} ${extra}`
