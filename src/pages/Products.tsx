import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Package } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Product, Category } from '../lib/types'
import { PageHeader, Button, Input, Select, Label, Modal, Confirm, Card, Badge, Empty, Skeleton, SearchBox } from '../components/ui'
import { money, date } from '../lib/utils'
const blank={name:'',sku:'',category_id:'',description:'',unit_price:0,reorder_level:5,is_active:true,expiry_date:''}
export default function Products(){
 const {profile}=useAuth(); const can=profile?.role!=='staff'
 const [rows,setRows]=useState<Product[]>([]); const [cats,setCats]=useState<Category[]>([]); const [loading,setLoading]=useState(true)
 const [search,setSearch]=useState(''); const [cat,setCat]=useState(''); const [active,setActive]=useState(''); const [page,setPage]=useState(1); const per=8
 const [form,setForm]=useState<any>(blank); const [edit,setEdit]=useState<Product|null>(null); const [open,setOpen]=useState(false); const [del,setDel]=useState<Product|null>(null)
 const [saving,setSaving]=useState(false); const [error,setError]=useState('')
 async function load(){setLoading(true); const [{data,error},{data:c}]=await Promise.all([supabase.from('products').select('*,categories(name)').order('created_at',{ascending:false}),supabase.from('categories').select('*')]); if(error)setError(error.message); setRows(data||[]);setCats(c||[]);setLoading(false)}
 useEffect(()=>{load()},[])
 const filtered=rows.filter(r=>(!search||r.name.toLowerCase().includes(search.toLowerCase())||r.sku.toLowerCase().includes(search.toLowerCase()))&&(!cat||r.category_id===cat)&&(active===''||String(r.is_active)===active))
 const pages=Math.max(1,Math.ceil(filtered.length/per)); const visible=filtered.slice((page-1)*per,page*per)
 function add(){setForm(blank);setEdit(null);setError('');setOpen(true)}
 function editRow(p:Product){setForm({...p,category_id:p.category_id||'',expiry_date:p.expiry_date||''});setEdit(p);setError('');setOpen(true)}
 async function save(e:React.FormEvent){e.preventDefault();setSaving(true);setError('')
  const payload={name:form.name.trim(),sku:form.sku.trim().toUpperCase(),category_id:form.category_id||null,description:form.description||null,unit_price:Number(form.unit_price),reorder_level:Number(form.reorder_level),is_active:form.is_active,expiry_date:form.expiry_date||null}
  if(!payload.name||!payload.sku||payload.unit_price<0){setError('Name, SKU and a valid price are required');setSaving(false);return}
  const q=edit?supabase.from('products').update(payload).eq('id',edit.id):supabase.from('products').insert(payload)
  const {error}=await q; setSaving(false); if(error){setError(error.message);return} setOpen(false); load()
 }
 async function remove(){if(!del)return;setSaving(true);const {error}=await supabase.from('products').delete().eq('id',del.id);setSaving(false);if(error)setError(error.message);else{setDel(null);load()}}
 return <div>
  <PageHeader title="Products" subtitle="Manage your hardware catalogue and pricing." action={can&&<Button onClick={add}><Plus size={16}/>Add Product</Button>}/>
  {error&&<p className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-600">{error}</p>}
  <Card className="mb-4 grid gap-3 p-4 md:grid-cols-3"><SearchBox value={search} onChange={v=>{setSearch(v);setPage(1)}} placeholder="Search name or SKU…"/><Select value={cat} onChange={e=>{setCat(e.target.value);setPage(1)}}><option value="">All categories</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</Select><Select value={active} onChange={e=>{setActive(e.target.value);setPage(1)}}><option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></Select></Card>
  <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[820px]"><thead className="bg-slate-50"><tr>{['Product','SKU','Category','Price','Reorder','Status','Created',''].map(h=><th key={h} className="th">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">
   {loading?<tr><td colSpan={8} className="p-5"><Skeleton className="h-40"/></td></tr>:visible.length?visible.map(p=><tr key={p.id} className="hover:bg-slate-50/70"><td className="td"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Package size={17}/></div><div><p className="font-medium text-slate-900">{p.name}</p><p className="text-xs text-slate-500">{p.description?.slice(0,35)||'—'}</p></div></div></td><td className="td font-mono text-xs">{p.sku}</td><td className="td">{p.categories?.name||'—'}</td><td className="td font-medium">{money(p.unit_price)}</td><td className="td">{p.reorder_level}</td><td className="td"><Badge className={p.is_active?'bg-emerald-50 text-emerald-700':'bg-slate-100 text-slate-500'}>{p.is_active?'Active':'Inactive'}</Badge></td><td className="td text-xs text-slate-500">{date(p.created_at)}</td><td className="td"><div className="flex gap-1">{can&&<><button onClick={()=>editRow(p)} className="rounded p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"><Pencil size={15}/></button><button onClick={()=>setDel(p)} className="rounded p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15}/></button></>}</div></td></tr>):<tr><td colSpan={8}><Empty text="No products match your filters"/></td></tr>}
  </tbody></table></div><div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm"><span className="text-slate-500">{filtered.length} products</span><div className="flex items-center gap-2"><Button variant="outline" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</Button><span className="px-2">{page} / {pages}</span><Button variant="outline" disabled={page===pages} onClick={()=>setPage(p=>p+1)}>Next</Button></div></div></Card>
  <Modal open={open} onClose={()=>setOpen(false)} title={edit?'Edit Product':'Add Product'} wide><form onSubmit={save} className="grid gap-4 md:grid-cols-2">
   {error&&<p className="md:col-span-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-600">{error}</p>}
   <div><Label>Product name</Label><Input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
   <div><Label>SKU</Label><Input required value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})}/></div>
   <div><Label>Category</Label><Select value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})}><option value="">Uncategorised</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
   <div><Label>Unit price (PKR)</Label><Input type="number" min={0} step="0.01" required value={form.unit_price} onChange={e=>setForm({...form,unit_price:e.target.value})}/></div>
   <div><Label>Reorder level</Label><Input type="number" min={0} required value={form.reorder_level} onChange={e=>setForm({...form,reorder_level:e.target.value})}/></div>
   <div><Label>Expiry date (optional)</Label><Input type="date" value={form.expiry_date} onChange={e=>setForm({...form,expiry_date:e.target.value})}/></div>
   <div className="md:col-span-2"><Label>Description</Label><textarea className="input" rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
   <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked})}/>Active product</label>
   <div className="md:col-span-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button loading={saving}>Save Product</Button></div>
  </form></Modal>
  <Confirm open={!!del} onClose={()=>setDel(null)} onConfirm={remove} loading={saving} title="Delete product?" message={`Delete ${del?.name}? This will also remove its stock records. This cannot be undone.`}/>
 </div>}