import { createContext, useContext } from 'react'

export const SiteContentContext = createContext(null)

export function useSiteContent() {
  const context = useContext(SiteContentContext)
  if (!context) {
    throw new Error('useSiteContent must be used within a SiteContentProvider')
  }
  return context
}
