import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  Cell,
  PieChart,
  Pie,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  ArrowUpRight, 
  Package,
  Calendar
} from 'lucide-react';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Transaction, Product } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, subDays, startOfDay, endOfDay, isSameDay } from 'date-fns';

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const tQuery = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
    const pQuery = query(collection(db, 'products'));

    const unsubT = onSnapshot(tQuery, (snapshot) => {
      setTransactions(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
    });

    const unsubP = onSnapshot(pQuery, (snapshot) => {
      setProducts(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    });

    return () => { unsubT(); unsubP(); };
  }, []);

  // KPIs
  const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
  const salesToday = transactions
    .filter(t => isSameDay(new Date(t.createdAt), new Date()))
    .reduce((sum, t) => sum + t.total, 0);
  
  const avgOrderValue = transactions.length > 0 ? totalSales / transactions.length : 0;
  
  // Data for Charts
  const last7Days = [...Array(7)].map((_, i) => {
    const date = subDays(new Date(), i);
    const dayTransactions = transactions.filter(t => isSameDay(new Date(t.createdAt), date));
    return {
      date: format(date, 'MMM dd'),
      sales: dayTransactions.reduce((sum, t) => sum + t.total, 0),
      count: dayTransactions.length
    };
  }).reverse();

  const topProducts = products
    .sort((a, b) => b.stockQuantity - a.stockQuantity) // Simulation for top products
    .slice(0, 5)
    .map(p => ({ name: p.name, value: p.price * 10 })); // Simulation weight

  return (
    <div className="p-8 space-y-8 overflow-y-auto h-full bg-slate-950">
      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="rounded-3xl border border-slate-800 shadow-sm bg-slate-900 overflow-hidden group">
          <CardContent className="p-6 relative">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
               <DollarSign size={80} className="text-white" />
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
                <DollarSign size={20} />
              </div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest text-[10px]">Total Revenue</p>
            </div>
            <p className="text-3xl font-black text-white">${totalSales.toLocaleString()}</p>
            <div className="mt-4 flex items-center gap-1 text-emerald-500 text-xs font-bold">
               <TrendingUp size={14} />
               <span>Growth: +14.2%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-slate-800 shadow-sm bg-slate-900 overflow-hidden group">
          <CardContent className="p-6 relative">
             <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
               <ShoppingCart size={80} className="text-white" />
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500">
                <ShoppingCart size={20} />
              </div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest text-[10px]">Total Orders</p>
            </div>
            <p className="text-3xl font-black text-white">{transactions.length}</p>
            <div className="mt-4 flex items-center gap-1 text-emerald-500 text-xs font-bold">
               <TrendingUp size={14} />
               <span>{salesToday > 0 ? `+${transactions.filter(t => isSameDay(new Date(t.createdAt), new Date())).length} today` : 'Operational'}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-slate-800 shadow-sm bg-slate-900 overflow-hidden group">
          <CardContent className="p-6 relative">
             <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
               <Users size={80} className="text-white" />
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-violet-500/10 rounded-xl text-violet-500">
                <Users size={20} />
              </div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest text-[10px]">Avg Order</p>
            </div>
            <p className="text-3xl font-black text-white">${avgOrderValue.toFixed(2)}</p>
            <div className="mt-4 flex items-center gap-1 text-slate-400 text-xs font-bold uppercase tracking-widest">
               <span>Baseline stable</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-none shadow-lg shadow-emerald-500/10 bg-emerald-500 text-white overflow-hidden group">
          <CardContent className="p-6 relative text-white">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
               <TrendingUp size={80} />
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-white/20 rounded-xl">
                <Calendar size={20} />
              </div>
              <p className="text-sm font-bold opacity-80 uppercase tracking-widest text-[10px]">Sales Today</p>
            </div>
            <p className="text-3xl font-black">${salesToday.toLocaleString()}</p>
            <div className="mt-4 flex items-center gap-1 text-white text-xs font-bold bg-white/10 px-2 py-1 rounded w-fit uppercase text-[9px] tracking-tighter">
               Real-time update active
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 rounded-3xl border border-slate-800 shadow-sm bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-white tracking-tight uppercase">Revenue Trends</h3>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-500 border border-slate-800">
                 Market Analysis
              </div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last7Days}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a',
                    borderRadius: '16px', 
                    border: '1px solid #1e293b', 
                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    color: '#f8fafc'
                  }} 
                  itemStyle={{ color: '#10b981' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#10b981" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-3xl border border-slate-800 shadow-sm bg-slate-900 p-6 flex flex-col">
          <h3 className="text-lg font-black text-white mb-8 mt-4 uppercase tracking-tight">Stock Weights</h3>
          <div className="flex-1 flex flex-col justify-between">
             <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={topProducts}
                        innerRadius={65}
                        outerRadius={85}
                        paddingAngle={8}
                        dataKey="value"
                      >
                        {topProducts.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316'][index % 5]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                            backgroundColor: '#0f172a',
                            borderRadius: '12px', 
                            border: '1px solid #1e293b',
                            fontSize: '10px'
                        }}
                      />
                    </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="space-y-4 pb-4">
                {topProducts.map((item, index) => (
                  <div key={index} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                       <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: ['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316'][index % 5] }}></div>
                       <span className="text-[11px] font-bold text-slate-400 group-hover:text-slate-200 transition-colors uppercase tracking-wider truncate max-w-[140px]">{item.name}</span>
                    </div>
                    <span className="text-xs font-black text-white font-mono">${item.value.toLocaleString()}</span>
                  </div>
                ))}
             </div>
          </div>
        </Card>
      </div>

      {/* Recent Activity Table */}
      <Card className="rounded-3xl border border-slate-800 shadow-sm bg-slate-900 p-8">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-black text-white uppercase tracking-tight">Recent Terminal Log</h3>
          <Button variant="ghost" className="text-emerald-500 font-black uppercase text-[10px] tracking-widest hover:bg-emerald-500/10">Full Archive</Button>
        </div>
        <div className="space-y-4">
          {transactions.slice(0, 5).map(t => (
            <div key={t.id} className="flex items-center justify-between p-5 bg-slate-950 rounded-2xl border border-slate-800 hover:border-emerald-500/30 transition-all group overflow-hidden relative">
              <div className="absolute inset-y-0 left-0 w-1 bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="flex items-center gap-4">
                 <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 shadow-inner text-slate-600 transition-colors group-hover:text-emerald-500">
                    <History size={20} />
                 </div>
                 <div>
                    <p className="font-black text-slate-100 uppercase tracking-tight">Order #{t.id.slice(-6).toUpperCase()}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{format(new Date(t.createdAt), 'MMM dd | hh:mm a')} • {t.staffName}</p>
                 </div>
              </div>
              <div className="text-right">
                <p className="font-black text-emerald-500 font-mono text-lg">${t.total.toFixed(2)}</p>
                <div className="flex items-center gap-1.5 justify-end">
                   <div className={`w-1.5 h-1.5 rounded-full ${t.status === 'completed' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500'}`}></div>
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{t.status}</p>
                </div>
              </div>
            </div>
          ))}
          {transactions.length === 0 && (
            <div className="py-20 text-center text-slate-600 font-bold italic">Log silent. Processing pending...</div>
          )}
        </div>
      </Card>
    </div>
  );
}

// Minimal missing component for layout
function History(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>
}
