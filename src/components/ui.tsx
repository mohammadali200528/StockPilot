import { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { X, Loader2, Search } from 'lucide-react'
export function Button({children,variant='primary',className='',loading,...p}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'outline'|'danger'|'ghost';loading?:boolean}){
 return <button {...p} disabled={p.disabled||loading} className={`btn-${variant} ${className}`}>{loading&&<Loader2 size={15} className="animate-spin"/>}{children}</button>
}
export function Input(p:InputHTMLAttributes<HTMLInputElement>){return <input {...p} className={`input ${p.className||''}`}/>}
export function Select(p:SelectHTMLAttributes<HTMLSelectElement>){return <select {...p} className={`input ${p.className||''}`}/>}
export function Textarea(p:TextareaHTMLAttributes<HTMLTextAreaElement>){return <textarea {...p} className={`input ${p.className||''}`}/>}
export function Label({children}:{children:ReactNode}){return <label className="label">{children}</label>}
export function Card({children,className=''}:{children:ReactNode;className?:string}){return <div className={`card ${className}`}>{children}</div>}
export function Badge({children,className=''}:{children:ReactNode;className?:string}){return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${className}`}>{children}</span>}
export function Skeleton({className=''}:{className?:string}){return <div className={`animate-pulse rounded-lg bg-slate-200 ${className}`}/>}
export function Empty({text='No records found'}:{text?:string}){return <div className="py-14 text-center text-sm text-slate-500">{text}</div>}
export function SearchBox({value,onChange,placeholder='Search...'}:{value:string;onChange:(v:string)=>void;placeholder?:string}){
 return <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="input pl-9"/></div>
}
export function Modal({open,onClose,title,children,wide=false}:{open:boolean;onClose:()=>void;title:string;children:ReactNode;wide?:boolean}){
 if(!open)return null
 return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 md:items-center"><div className={`card my-8 w-full ${wide?'max-w-3xl':'max-w-lg'}`}>
  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h3 className="font-semibold">{title}</h3><button onClick={onClose}><X size={18}/></button></div>
  <div className="p-5">{children}</div></div></div>
}
export function Confirm({open,onClose,onConfirm,title,message,loading}:{open:boolean;onClose:()=>void;onConfirm:()=>void;title:string;message:string;loading?:boolean}){
 return <Modal open={open} onClose={onClose} title={title}><p className="text-sm text-slate-600">{message}</p><div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="danger" loading={loading} onClick={onConfirm}>Delete</Button></div></Modal>
}
export function PageHeader({title,subtitle,action}:{title:string;subtitle?:string;action?:ReactNode}){return <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-bold tracking-tight">{title}</h1>{subtitle&&<p className="mt-1 text-sm text-slate-500">{subtitle}</p>}</div>{action}</div>}
