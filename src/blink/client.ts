import { createClient } from '@blinkdotnew/sdk'

export const blink = createClient({
  projectId: import.meta.env.VITE_BLINK_PROJECT_ID || 'polluwatch-site-n58axra8',
  publishableKey: import.meta.env.VITE_BLINK_PUBLISHABLE_KEY || 'blnk_pk_vjS7sU1hAdYy5kIHMVMa4DFqQ0nUdVjY',
  authRequired: false,
  auth: { mode: 'managed' },
})
