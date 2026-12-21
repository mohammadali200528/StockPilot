import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'; import Register from './pages/Register'; import Forgot from './pages/Forgot'; import Reset from './pages/Reset'
import Dashboard from './pages/Dashboard'; import Products from './pages/Products'; import Categories from './pages/Categories'; import Suppliers from './pages/Suppliers'
import Warehouses from './pages/Warehouses'; import Stock from './pages/Stock'; import Purchases from './pages/Purchases'; import Sales from './pages/Sales'
import Reports from './pages/Reports'; import Users from './pages/Users'; import Settings from './pages/Settings'
function Protected({children}:{children:JSX.Element}){const {user,loading}=useAuth(); if(loading)return <div className="p-10">Loading…</div>; return user?children:<Navigate to="/login" replace/>}
function Admin({children}:{children:JSX.Element}){const {profile}=useAuth(); return profile?.role==='admin'?children:<Navigate to="/" replace/>}
export default function App(){return <Routes>
 <Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/forgot" element={<Forgot/>}/><Route path="/reset" element={<Reset/>}/>
 <Route path="/" element={<Protected><Layout/></Protected>}>
  <Route index element={<Dashboard/>}/><Route path="products" element={<Products/>}/><Route path="categories" element={<Categories/>}/>
  <Route path="suppliers" element={<Suppliers/>}/><Route path="warehouses" element={<Warehouses/>}/><Route path="stock" element={<Stock/>}/>
  <Route path="purchases" element={<Purchases/>}/><Route path="sales" element={<Sales/>}/><Route path="reports" element={<Reports/>}/>
  <Route path="users" element={<Admin><Users/></Admin>}/><Route path="settings" element={<Admin><Settings/></Admin>}/>
 </Route><Route path="*" element={<Navigate to="/" replace/>}/>
</Routes>}