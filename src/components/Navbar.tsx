import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon, Menu, X, Search, Plus } from 'lucide-react'
import { Button } from '@blinkdotnew/ui'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'
import { LocationSearch } from './LocationSearch'

interface NavbarProps {
  onCitySearch?: (city: string) => void
  onOpenManual?: () => void
}

const NAV_LINKS = [
  { label: 'Search', href: '#search' },
  { label: 'Dashboard', href: '#dashboard' },
  { label: 'Map', href: '#map' },
  { label: 'AURA AI', href: '#aura' },
  { label: 'Compare', href: '#compare' },
  { label: 'Health', href: '#health' },
]

export function Navbar({ onCitySearch, onOpenManual }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isDark, toggle } = useTheme()
  const { user, isLoading: authLoading, login, logout } = useAuth()

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-border/50 backdrop-blur-xl bg-background/70"
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 md:px-6">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground font-heading font-bold text-xs shadow-sm group-hover:scale-105 transition-transform duration-200">
            PW
          </div>
          <span className="font-heading font-semibold text-lg text-foreground tracking-tight">
            PolluWatch
          </span>
        </a>

        {/* Desktop nav links */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded-md transition-colors duration-150 hover:bg-muted/50"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop right: search + theme + auth */}
        <div className="hidden lg:flex items-center gap-3">
          {onCitySearch && (
            <LocationSearch
              onSearch={onCitySearch}
              placeholder="Search city..."
              className="w-44"
            />
          )}
          <button
            onClick={toggle}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted transition-colors duration-150"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {authLoading ? (
            <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-2">
              {onOpenManual && (
                <Button variant="ghost" size="sm" onClick={onOpenManual}>
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Submit
                </Button>
              )}
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold font-mono">
                {user.email?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <Button variant="ghost" size="sm" onClick={logout}>
                Sign Out
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={login}>
              Sign In
            </Button>
          )}
        </div>

        {/* Mobile hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="lg:hidden border-t border-border bg-background/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {onCitySearch && (
                <LocationSearch
                  onSearch={(city) => {
                    onCitySearch(city)
                    setMobileOpen(false)
                  }}
                  className="mb-3"
                />
              )}
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-md hover:bg-muted/50 transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 border-t border-border mt-3">
                {authLoading ? (
                  <div className="h-9 w-full rounded-lg bg-muted animate-pulse" />
                ) : user ? (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground font-mono">
                      {user.email}
                    </span>
                    <Button variant="ghost" size="sm" onClick={logout}>
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <Button className="w-full" size="sm" onClick={login}>
                    Sign In
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
