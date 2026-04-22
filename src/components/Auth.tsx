import { useState } from 'react';
import { 
  LogIn, 
  Store, 
  ShieldCheck, 
  Zap, 
  RefreshCcw 
} from 'lucide-react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Button } from "@/components/ui/button";
import { motion } from 'motion/react';
import { toast } from 'sonner';

export default function Auth() {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success('Welcome to SwiftPOS');
    } catch (error) {
      console.error(error);
      toast.error('Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-800">
        <div className="p-12 flex flex-col justify-center">
          <div className="mb-10">
            <div className="bg-emerald-500 w-12 h-12 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
              <Store className="text-white w-7 h-7" />
            </div>
            <h1 className="text-4xl font-bold text-white tracking-tight mb-3">SwiftPOS</h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              Cloud-powered retail management for modern businesses. Fast, secure, and always in sync.
            </p>
          </div>

          <div className="space-y-4">
            <Button 
              size="lg" 
              onClick={handleLogin} 
              disabled={loading}
              className="w-full h-14 text-lg rounded-xl font-bold bg-emerald-500 hover:bg-emerald-600 text-white gap-3 border-none"
            >
              {loading ? (
                <RefreshCcw className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign in with Google
                </>
              )}
            </Button>
            <p className="text-center text-sm text-slate-400">
              Only authorized staff can access the terminal.
            </p>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 grid grid-cols-3 gap-4">
            <div className="text-center group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-5 h-5 mx-auto text-emerald-500 mb-2" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Secure</span>
            </div>
            <div className="text-center">
              <Zap className="w-5 h-5 mx-auto text-emerald-500 mb-2" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Fast</span>
            </div>
            <div className="text-center">
              <RefreshCcw className="w-5 h-5 mx-auto text-emerald-500 mb-2" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Real-time</span>
            </div>
          </div>
        </div>

        <div className="hidden md:block relative bg-slate-950 group">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556742049-13ed7307a19c?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center mix-blend-overlay opacity-20 group-hover:scale-105 transition-transform duration-10000 ease-linear"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-transparent"></div>
          <div className="absolute bottom-12 left-12 right-12 text-white">
            <div className="bg-slate-900/40 backdrop-blur-xl rounded-3xl p-8 border border-slate-700 shadow-2xl">
              <p className="text-xl italic font-medium leading-relaxed">"The fastest sales terminal we've ever used. Stock sync is flawless across our network."</p>
              <div className="mt-6 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-500/20">MC</div>
                <div>
                  <p className="text-sm font-black uppercase tracking-tight">Marcus Chen</p>
                  <p className="text-xs text-emerald-500 font-bold uppercase tracking-widest opacity-80">Operations Lead</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
