import { useState } from 'react'; import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, Tags, Truck, Warehouse, Boxes, ShoppingCart, ReceiptText, BarChart3, Users, Settings, LogOut, Menu, X, ChevronDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
const nav=[['/','Dashboard',LayoutDashboard],['/products','Products',Package],['/categories','Categories',Tags],['/suppliers','Suppliers',Truck],['/warehouses','Warehouses',Warehouse],['/stock','Stock',Boxes],['/purchases','Purchases',ShoppingCart],['/sales','Sales',ReceiptText],['/reports','Reports',BarChart3]] as const
export default function Layout(){const [open,setOpen]=useState(false); const {profile,signOut}=useAuth(); const navi=useNavigate()
 const admin=profile?.role==='admin';
 return <div className="min-h-screen bg-slate-50">
  <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-navy-900 text-slate-300 transition-transform lg:translate-x-0 ${open?'translate-x-0':'-translate-x-full'}`}>
   <div className="flex h-16 items-center justify-between px-5"><div className="flex items-center gap-2"><div className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500 font-bold text-white">S</div><span className="text-lg font-bold text-white">StockPilot</span></div><button className="lg:hidden" onClick={()=>setOpen(false)}><X/></button></div>
   <div className="px-3 py-4"><p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Workspace</p>
    {nav.map(([to,label,Icon])=><NavLink key={to} to={to} end={to==='/'} onClick={()=>setOpen(false)} className={({isActive})=>`mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive?'bg-indigo-500/15 text-white':'hover:bg-white/5 hover:text-white'}`}><Icon size={17}/>{label}</NavLink>)}
    {admin&&<><p className="px-3 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Administration</p>
     <NavLink to="/users" className="mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/5 hover:text-white"><Users size={17}/>Users</NavLink>
     <NavLink to="/settings" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/5 hover:text-white"><Settings size={17}/>Settings</NavLink></>}
   </div>
  </aside>
  {open&&<div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={()=>setOpen(false)}/>}
  <div className="lg:pl-64"><header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:px-7">
   <button className="lg:hidden" onClick={()=>setOpen(true)}><Menu/></button><div className="hidden text-sm text-slate-500 sm:block">Computer Hardware & Electronics</div>
   <div className="flex items-center gap-3"><div className="text-right"><p className="text-sm font-medium">{profile?.full_name||'User'}</p><p className="text-xs capitalize text-slate-500">{profile?.role}</p></div><div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700">{(profile?.full_name||'U')[0]}</div>
   <button title="Sign out" onClick={async()=>{await signOut();navi('/login')}} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><LogOut size={18}/></button></div>
  </header><main className="p-4 md:p-7"><Outlet/></main></div>
 </div>}