import { FormEvent, useState } from 'react'; import { Link, useNavigate } from 'react-router-dom'; import { supabase } from '../lib/supabase'; import { Button, Input, Label } from '../components/ui'
export default function Login(){const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [loading,setLoading]=useState(false); const nav=useNavigate()
 async function submit(e:FormEvent){e.preventDefault();setError('');setLoading(true);const {error}=await supabase.auth.signInWithPassword({email,password});setLoading(false);if(error)setError(error.message);else nav('/')}
 return <AuthShell title="Welcome back" subtitle="Sign in to manage your inventory"><form onSubmit={submit} className="space-y-4">
  {error&&<p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">{error}</p>}
  <div><Label>Email</Label><Input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></div>
  <div><Label>Password</Label><Input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></div>
  <div className="text-right"><Link className="text-sm text-indigo-600" to="/forgot">Forgot password?</Link></div>
  <Button className="w-full" loading={loading}>Sign in</Button>
  <p className="text-center text-sm text-slate-500">No account? <Link className="font-medium text-indigo-600" to="/register">Create one</Link></p>
 </form></AuthShell>}
export function AuthShell({title,subtitle,children}:{title:string;subtitle:string;children:React.ReactNode}){return <div className="grid min-h-screen place-items-center bg-slate-50 p-4"><div className="w-full max-w-md"><div className="mb-6 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">S</div><h1 className="text-2xl font-bold">{title}</h1><p className="mt-1 text-sm text-slate-500">{subtitle}</p></div><div className="card p-6">{children}</div></div></div>}