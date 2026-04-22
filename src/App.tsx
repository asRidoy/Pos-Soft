/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Settings, 
  LogOut, 
  Menu,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  CreditCard,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import POS from './components/POS';
import Inventory from './components/Inventory';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Customers from './components/Customers';
import Auth from './components/Auth';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { seedDatabase } from './seed';

type View = 'pos' | 'inventory' | 'dashboard' | 'transactions' | 'customers' | 'settings';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('pos');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Check if database is empty, then seed
        const q = query(collection(db, 'products'), limit(1));
        const snap = await getDocs(q);
        if (snap.empty) {
          console.log("Seeding database...");
          await seedDatabase();
        }
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const menuItems = [
    { id: 'pos', label: 'Sale Terminal', icon: ShoppingCart },
    { id: 'dashboard', label: 'Analytics', icon: TrendingUp },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'transactions', label: 'Orders', icon: History },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'settings', label: 'Setup', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50 font-sans overflow-hidden">
      <Toaster position="top-right" richColors />
      
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-slate-900 text-slate-400 flex flex-col border-r border-slate-800 shrink-0 relative z-20"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="bg-primary w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
            <ShoppingCart className="text-white w-5 h-5" />
          </div>
          {isSidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-bold text-white text-xl tracking-tight"
            >
              SwiftPOS
            </motion.span>
          )}
        </div>

        <ScrollArea className="flex-1 px-3">
          <nav className="space-y-1 py-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as View)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                  currentView === item.id 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                    : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {isSidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="font-medium truncate"
                  >
                    {item.label}
                  </motion.span>
                )}
                {!isSidebarOpen && (
                  <div className="absolute left-16 bg-slate-800 text-white px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap">
                    {item.label}
                  </div>
                )}
              </button>
            ))}
          </nav>
        </ScrollArea>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800 hover:text-rose-400 transition-colors group"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span className="font-medium">Sign Out</span>}
          </button>
        </div>

        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-20 bg-slate-800 text-white p-1.5 rounded-full border border-slate-700 hover:bg-slate-700 transition-colors"
        >
          {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative bg-slate-950">
        <header className="h-16 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-8 shrink-0">
          <h2 className="text-xl font-bold text-slate-50 capitalize">
            {menuItems.find(i => i.id === currentView)?.label}
          </h2>
          <div className="flex items-center gap-4">
            <div className="text-right mr-4 hidden sm:block">
              <p className="text-sm font-bold text-slate-200">{user.displayName || 'Staff'}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border-2 border-slate-700 shadow-sm overflow-hidden">
               {user.photoURL ? (
                 <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
               ) : (
                <div className="text-slate-500 font-bold">{user.email?.[0].toUpperCase()}</div>
               )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {currentView === 'pos' && <POS />}
              {currentView === 'inventory' && <Inventory />}
              {currentView === 'dashboard' && <Dashboard />}
              {currentView === 'transactions' && <Transactions />}
              {currentView === 'customers' && <Customers />}
              {currentView === 'settings' && (
                <div className="p-8">
                  <div className="max-w-2xl bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="text-lg font-bold mb-4">System Settings</h3>
                    <p className="text-slate-500 italic">Configuration module is under development.</p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

