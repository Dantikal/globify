import { createContext, useContext } from 'react'

export const LeadContext = createContext(null)
export const useLead = () => useContext(LeadContext)
