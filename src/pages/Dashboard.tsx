import { useEffect, useState } from 'react'
import { Package, Boxes, AlertTriangle, XCircle, Wallet, Truck, Warehouse, BadgeCheck, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { supabase } from '../lib/supabase'
import { Card, Skeleton } from '../components/ui'
import { money, date, statusColor } from '../lib/utils'

type Stats = { products: number; active: number; units: number; low: number; out: number; value: number; suppliers: number; warehouses: number }
const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#64748b', '#ec4899']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function Dashboard() {
    const [s, setS] = useState<Stats | null>(null)
    const [prods, setProds] = useState<any[]>([])
    const [cats, setCats] = useState<any[]>([])
    const [sales, setSales] = useState<any[]>([])
    const [purchases, setPurchases] = useState<any[]>([])
    const [recent, setRecent] = useState<any[]>([])
    const [low, setLow] = useState<any[]>([])
    const [top, setTop] = useState<any[]>([])
    const [error, setError] = useState('')

    useEffect(() => {
        (async () => {
            const [p, st, sup, wh, cat, sa, pu, mv, si] = await Promise.all([
                supabase.from('products').select('id,name,is_active,unit_price,category_id'),
                supabase.from('warehouse_stock').select('quantity,product_id,warehouse_id,products(name,reorder_level,unit_price)'),
                supabase.from('suppliers').select('id'),
                supabase.from('warehouses').select('id'),
                supabase.from('categories').select('id,name'),
                supabase.from('sales').select('id,total_amount,sale_date,status').eq('status', 'confirmed'),
                supabase.from('purchases').select('id,total_amount,purchase_date,status').eq('status', 'confirmed'),
                supabase.from('stock_movements').select('id,movement_type,quantity,created_at,products(name),warehouses(name)').order('created_at', { ascending: false }).limit(6),
                supabase.from('sale_items').select('quantity,products(name)').limit(200),
            ])
            const firstError = [p, st, sup, wh, cat, sa, pu, mv, si].find(r => r.error)
            if (firstError?.error) setError(firstError.error.message)

            const products = p.data || []
            const stock: any[] = st.data || []
            const units = stock.reduce((a, x) => a + x.quantity, 0)
            const value = stock.reduce((a, x) => a + x.quantity * Number(x.products?.unit_price || 0), 0)
            const lowRows = stock.filter(x => x.quantity > 0 && x.quantity <= (x.products?.reorder_level || 0))
            const outRows = stock.filter(x => x.quantity === 0)

            setProds(products)
            setCats(cat.data || [])
            setSales(sa.data || [])
            setPurchases(pu.data || [])
            setRecent(mv.data || [])
            setLow(lowRows.slice(0, 5))

            const agg: Record<string, number> = {}
                ; (si.data || []).forEach((x: any) => {
                    const n = x.products?.name || 'Unknown'
                    agg[n] = (agg[n] || 0) + x.quantity
                })
            setTop(Object.entries(agg).map(([name, qty]) => ({ name, qty })).sort((a, b) => b.qty - a.qty).slice(0, 5))

            setS({
                products: products.length,
                active: products.filter((x: any) => x.is_active).length,
                units,
                low: lowRows.length,
                out: outRows.length,
                value,
                suppliers: sup.data?.length || 0,
                warehouses: wh.data?.length || 0,
            })
        })()
    }, [])

    const monthly = (rows: any[], key: string) =>
        MONTHS.map((m, i) => ({
            month: m,
            amount: rows.filter(r => new Date(r[key]).getMonth() === i).reduce((a, r) => a + Number(r.total_amount), 0),
        }))

    const catData = cats
        .map(c => ({ name: c.name, value: prods.filter(x => x.category_id === c.id).length }))
        .filter(x => x.value > 0)

    if (!s) {
        return (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-28" />)}
            </div>
        )
    }

    const cards: [string, string | number, any, string][] = [
        ['Total Products', s.products, Package, 'bg-indigo-50 text-indigo-600'],
        ['Active Products', s.active, BadgeCheck, 'bg-emerald-50 text-emerald-600'],
        ['Units in Stock', s.units, Boxes, 'bg-sky-50 text-sky-600'],
        ['Low Stock Items', s.low, AlertTriangle, 'bg-amber-50 text-amber-600'],
        ['Out of Stock', s.out, XCircle, 'bg-rose-50 text-rose-600'],
        ['Inventory Value', money(s.value), Wallet, 'bg-violet-50 text-violet-600'],
        ['Suppliers', s.suppliers, Truck, 'bg-cyan-50 text-cyan-600'],
        ['Warehouses', s.warehouses, Warehouse, 'bg-slate-100 text-slate-600'],
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <p className="mt-1 text-sm text-slate-500">Live overview of your inventory operations.</p>
            </div>
            {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">{error}</p>}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map(([label, val, Icon, color]) => (
                    <Card key={label} className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
                                <p className="mt-2 text-2xl font-bold">{val}</p>
                            </div>
                            <div className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}><Icon size={20} /></div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <Card className="p-5">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold">Monthly Sales</h3>
                            <p className="text-xs text-slate-500">Confirmed revenue by month</p>
                        </div>
                        <TrendingUp size={18} className="text-indigo-500" />
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={monthly(sales, 'sale_date')}>
                                <defs>
                                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0" stopColor="#4f46e5" stopOpacity={0.3} />
                                        <stop offset="1" stopColor="#4f46e5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v / 1000}k`} />
                                <Tooltip formatter={(v: any) => money(v)} />
                                <Area type="monotone" dataKey="amount" stroke="#4f46e5" fill="url(#salesGrad)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-5">
                    <div className="mb-5">
                        <h3 className="font-semibold">Monthly Purchases</h3>
                        <p className="text-xs text-slate-500">Confirmed purchase cost by month</p>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthly(purchases, 'purchase_date')}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v / 1000}k`} />
                                <Tooltip formatter={(v: any) => money(v)} />
                                <Bar dataKey="amount" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-5">
                    <div className="mb-5">
                        <h3 className="font-semibold">Inventory by Category</h3>
                        <p className="text-xs text-slate-500">Products per category</p>
                    </div>
                    <div className="h-64">
                        {catData.length ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={catData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
                                        {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <p className="pt-20 text-center text-sm text-slate-400">No data</p>}
                    </div>
                </Card>

                <Card className="p-5">
                    <div className="mb-5">
                        <h3 className="font-semibold">Top Selling Products</h3>
                        <p className="text-xs text-slate-500">By units sold</p>
                    </div>
                    <div className="space-y-3">
                        {top.length ? top.map((t, i) => (
                            <div key={t.name} className="flex items-center gap-3">
                                <span className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 text-xs font-semibold">{i + 1}</span>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{t.name}</p>
                                    <div className="mt-1 h-1.5 rounded bg-slate-100">
                                        <div className="h-1.5 rounded bg-indigo-500" style={{ width: `${Math.max(10, (t.qty / (top[0]?.qty || 1)) * 100)}%` }} />
                                    </div>
                                </div>
                                <span className="text-xs text-slate-500">{t.qty} sold</span>
                            </div>
                        )) : <p className="text-sm text-slate-400">No sales yet</p>}
                    </div>
                </Card>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <Card className="overflow-hidden">
                    <div className="border-b border-slate-100 p-5"><h3 className="font-semibold">Recent Transactions</h3></div>
                    <div className="divide-y divide-slate-100">
                        {recent.length ? recent.map(r => (
                            <div key={r.id} className="flex items-center justify-between px-5 py-3">
                                <div>
                                    <p className="text-sm font-medium">{r.products?.name}</p>
                                    <p className="text-xs text-slate-500">{r.warehouses?.name} · {date(r.created_at)}</p>
                                </div>
                                <span className={`flex items-center gap-1 text-sm font-semibold ${r.quantity < 0 || r.movement_type === 'out' || r.movement_type === 'transfer_out' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                    {r.quantity < 0 || r.movement_type === 'out' || r.movement_type === 'transfer_out' ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
                                    {r.quantity}
                                </span>
                            </div>
                        )) : <p className="p-5 text-sm text-slate-400">No movements yet</p>}
                    </div>
                </Card>

                <Card className="overflow-hidden">
                    <div className="border-b border-slate-100 p-5"><h3 className="font-semibold">Low Stock Alerts</h3></div>
                    <div className="divide-y divide-slate-100">
                        {low.length ? low.map(r => (
                            <div key={r.product_id + r.warehouse_id} className="flex items-center justify-between px-5 py-3">
                                <div>
                                    <p className="text-sm font-medium">{r.products?.name}</p>
                                    <p className="text-xs text-slate-500">Reorder at {r.products?.reorder_level}</p>
                                </div>
                                <span className={statusColor('low_stock') + ' rounded-full px-2 py-1 text-xs'}>{r.quantity} left</span>
                            </div>
                        )) : <p className="p-5 text-sm text-slate-400">All stock levels healthy</p>}
                    </div>
                </Card>
            </div>
        </div>
    )
}