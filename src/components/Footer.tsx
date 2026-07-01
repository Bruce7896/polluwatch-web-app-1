import { motion } from 'framer-motion'

const PLATFORM_LINKS = ['Live Dashboard', 'AI Forecast', 'Global Map', 'Health Insights', 'API Access']
const DATA_LINKS = ['Air Quality Index', 'PM2.5 Data', 'Sensor Network', 'Historical Data', 'Research Papers']
const COMPANY_LINKS = ['About PolluWatch', 'Careers', 'Press Kit', 'Privacy Policy', 'Terms of Service']

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      {/* Top: 4-column grid */}
      <div className="mx-auto max-w-7xl px-4 md:px-6 py-16 md:py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground font-heading font-bold text-xs">
                PW
              </div>
              <span className="font-heading font-semibold text-lg text-foreground">
                PolluWatch
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-[240px]">
              Global air quality intelligence platform. Monitoring the air you breathe with AI-powered precision.
            </p>
          </motion.div>

          {/* Platform */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
          >
            <span className="text-xs font-semibold text-foreground tracking-wider uppercase">Platform</span>
            <ul className="mt-3 space-y-2">
              {PLATFORM_LINKS.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Data */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <span className="text-xs font-semibold text-foreground tracking-wider uppercase">Data</span>
            <ul className="mt-3 space-y-2">
              {DATA_LINKS.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Company */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <span className="text-xs font-semibold text-foreground tracking-wider uppercase">Company</span>
            <ul className="mt-3 space-y-2">
              {COMPANY_LINKS.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} PolluWatch. All rights reserved.
          </span>
          <span className="text-xs text-muted-foreground font-mono">
            Powered by AI &middot; 2,847 Active Sensors &middot; 194 Countries
          </span>
        </div>
      </div>
    </footer>
  )
}
