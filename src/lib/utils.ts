export const money = (n:number)=> new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(Number(n||0))
export const date = (s?:string)=> s ? new Date(s).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '-'
export const statusColor = (s:string)=> ({
 in_stock:'bg-emerald-50 text-emerald-700', low_stock:'bg-amber-50 text-amber-700', out_of_stock:'bg-rose-50 text-rose-700',
 confirmed:'bg-emerald-50 text-emerald-700', draft:'bg-slate-100 text-slate-600', cancelled:'bg-rose-50 text-rose-700',
 paid:'bg-emerald-50 text-emerald-700', unpaid:'bg-rose-50 text-rose-700', partial:'bg-amber-50 text-amber-700', active:'bg-emerald-50 text-emerald-700', inactive:'bg-slate-100 text-slate-500'
}[s] || 'bg-slate-100 text-slate-600')
