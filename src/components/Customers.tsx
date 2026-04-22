import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Customer } from '../types';
import { 
  Users, 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  Calendar, 
  DollarSign,
  TrendingUp
} from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'customers'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCustomers(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Customer)));
    });
    return unsubscribe;
  }, []);

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <div className="p-8 space-y-8">
      {/* Search and Action */}
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input 
            placeholder="Search customers by name, email, or phone..." 
            className="pl-9 h-12 bg-white border-slate-200 rounded-2xl shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button className="h-12 px-6 rounded-2xl gap-2 font-bold shadow-lg shadow-primary/20">
          <Plus size={18} />
          Add Customer
        </Button>
      </div>

      {/* Grid Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-3xl border-none shadow-sm bg-white p-6">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
                 <Users size={24} />
              </div>
              <div>
                 <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Total Members</p>
                 <p className="text-2xl font-black text-slate-800">{customers.length}</p>
              </div>
           </div>
        </Card>
        <Card className="rounded-3xl border-none shadow-sm bg-white p-6">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                 <TrendingUp size={24} />
              </div>
              <div>
                 <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">New This Month</p>
                 <p className="text-2xl font-black text-slate-800">4</p>
              </div>
           </div>
        </Card>
        <Card className="rounded-3xl border-none shadow-sm bg-white p-6">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
                 <DollarSign size={24} />
              </div>
              <div>
                 <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Credit Issued</p>
                 <p className="text-2xl font-black text-slate-800">$1,240</p>
              </div>
           </div>
        </Card>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/50 border-none">
              <TableHead className="font-bold text-slate-500">Customer</TableHead>
              <TableHead className="font-bold text-slate-500">Contact</TableHead>
              <TableHead className="font-bold text-slate-500">Member Since</TableHead>
              <TableHead className="font-bold text-slate-500">Store Credit</TableHead>
              <TableHead className="font-bold text-slate-500 text-right">Activity</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(customer => (
              <TableRow key={customer.id} className="hover:bg-slate-50 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-400">
                      {customer.name[0]}
                    </div>
                    <span className="font-bold text-slate-800">{customer.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                       <Mail size={12} /> {customer.email || 'No email'}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                       <Phone size={12} /> {customer.phone || 'No phone'}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-slate-500 text-sm">
                   {format(new Date(customer.createdAt), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell>
                   <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 border-emerald-100 font-bold">
                      ${customer.creditBalance.toFixed(2)}
                   </Badge>
                </TableCell>
                <TableCell className="text-right">
                   <Button variant="ghost" className="text-primary font-bold gap-2">
                      View Profile
                   </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-20 text-center text-slate-400">
                   <Users size={48} className="mx-auto mb-4 opacity-10" />
                   <p>No customers found</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
