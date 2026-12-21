import { FormEvent, useState } from 'react'; import { Link } from 'react-router-dom'; import { supabase } from '../lib/supabase'; import { Button, Input, Label } from '../components/ui'; import { AuthShell } from './Login'
export default function Register(){const [form,setForm]=useState({full_name:'',email:'',password:''}); const [msg,setMsg]=useState(''); const [error,setError]=useState(''); const [loading,setLoading]=useState(false)
 async function submit(e:FormEvent){e.preventDefault();setLoading(true);setError('');const {error}=await supabase.auth.signUp({email:form.email,password:form.password,options:{data:{full_name:form.full_name}}});setLoading(false);if(error)setError(error.message);else setMsg('Account created. Check your email to confirm your address, then sign in.')}
 return <AuthShell title="Create your account" subtitle="Start managing stock with StockPilot"><form onSubmit={submit} className="space-y-4">
  {error&&<p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">{error}</p>}{msg&&<p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{msg}</p>}
  <div><Label>Full name</Label><Input required value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></div>
  <div><Label>Email</Label><Input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
  <div><Label>Password</Label><Input type="password" minLength={6} required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div>
  <Button className="w-full" loading={loading}>Create account</Button><p className="text-center text-sm text-slate-500">Already registered? <Link className="text-indigo-600" to="/login">Sign in</Link></p>
 </form></AuthShell>}