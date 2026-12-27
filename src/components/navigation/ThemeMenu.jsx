import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

const choices = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'device', label: 'Same as device', Icon: Monitor },
]

export default function ThemeMenu() {
  const { choice, theme, setChoice } = useTheme()
  const Current = theme === 'dark' ? Moon : Sun
  return (
    <Menu>
      <MenuButton aria-label="Change theme" className="grid size-11 place-items-center rounded-control transition hover:bg-white/10">
        <Current size={20} aria-hidden="true" />
      </MenuButton>
      <MenuItems
        transition
        anchor={{ to: 'bottom end', gap: 8, padding: 12 }}
        className="z-50 w-52 rounded-control border border-line bg-surface p-1.5 text-ink shadow-dialog transition duration-150 focus:outline-none data-closed:scale-95 data-closed:opacity-0"
      >
        {choices.map(({ value, label, Icon }) => (
          <MenuItem key={value}>
            <button
              type="button"
              onClick={() => setChoice(value)}
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left data-focus:bg-soft"
            >
              <Icon size={18} aria-hidden="true" />
              {label}
              {choice === value && <Check size={18} className="ml-auto" aria-label="Selected" />}
            </button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  )
}
