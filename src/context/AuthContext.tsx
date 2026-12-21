import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import type { Profile } from '../lib/types'
type Ctx = { user: any; profile: Profile|null; loading:boolean; signOut:()=>Promise<void>; refresh:()=>Promise<void> }
const AuthContext = createContext<Ctx>({} as Ctx)
export function AuthProvider({children}:{children:ReactNode}) {
  const [user,setUser]=useState<any>(null); const [profile,setProfile]=useState<Profile|null>(null); const [loading,setLoading]=useState(true)
  async function load(u:any){
    setUser(u)
    if(u){ const {data}=await supabase.from('profiles').select('*').eq('id',u.id).single(); setProfile(data as Profile) } else setProfile(null)
    setLoading(false)
  }
  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>load(data.session?.user ?? null))
    const {data:sub}=supabase.auth.onAuthStateChange((_e,session)=>load(session?.user ?? null))
    return ()=>sub.subscription.unsubscribe()
  },[])
  return <AuthContext.Provider value={{user,profile,loading,signOut:async()=>{await supabase.auth.signOut()},refresh:async()=>load(user)}}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext)
