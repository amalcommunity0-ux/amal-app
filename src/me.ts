import { createContext, useContext } from 'react'

export type Me = {
  id: string
  anon: boolean
  name: string
  roles: string[]
  pro: { id: string; status: string } | null
  refresh: () => void
}
export const MeCtx = createContext<Me>({ id: '', anon: true, name: '', roles: [], pro: null, refresh: () => {} })
export const useMe = () => useContext(MeCtx)
export const hasRole = (me: Me, r: string) => me.roles.includes(r) || me.roles.includes('admin')
