import { Link } from '@tanstack/react-router'

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/accounts', label: 'Accounts' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/templates', label: 'Templates' },
  { to: '/settings', label: 'Settings' },
] as const

export const Sidebar = () => {
  return (
    <aside className="bg-card w-64 shrink-0 border-r p-4">
      <h2 className="mb-6 text-2xl font-bold">Seeding Tool</h2>
      <nav aria-label="Main navigation" className="space-y-2">
        {navLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="text-muted-foreground hover:bg-accent block rounded-lg px-4 py-2 transition-colors"
            activeProps={{
              className:
                'bg-accent text-accent-foreground font-medium hover:bg-accent block rounded-lg px-4 py-2 transition-colors',
            }}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
