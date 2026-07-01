import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'

interface LocationSearchProps {
  onSearch: (city: string) => void
  placeholder?: string
  className?: string
}

export function LocationSearch({
  onSearch,
  placeholder = 'Search any city...',
  className = '',
}: LocationSearchProps) {
  const [value, setValue] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (trimmed) {
      onSearch(trimmed)
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      onSubmit={handleSubmit}
      className={`relative ${className}`}
    >
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search city"
        className="w-full h-9 pl-9 pr-3 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </motion.form>
  )
}
