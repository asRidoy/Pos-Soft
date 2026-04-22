import { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  Banknote, 
  Smartphone,
  UserPlus,
  PackageX,
  X,
  CheckCircle2,
  Receipt
} from 'lucide-react';
import { collection, query, onSnapshot, addDoc, updateDoc, doc, runTransaction, Timestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Product, CartItem, Transaction as TransactionType, Customer } from '../types';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger,
  SheetFooter
} from "@/components/ui/sheet";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogTrigger 
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export default function POS() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'idle' | 'processing' | 'success'>('idle');
  const [lastTransaction, setLastTransaction] = useState<TransactionType | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'products'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
      setProducts(items);
    });
    return unsubscribe;
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: Product) => {
    if (product.stockQuantity <= 0) {
      toast.error('Product out of stock!');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockQuantity) {
          toast.error('Insufficient stock!');
          return prev;
        }
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        const product = products.find(p => p.id === id);
        if (product && newQty > product.stockQuantity) {
          toast.error('Insufficient stock!');
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartTax = cartSubtotal * 0.1; // 10% tax example
  const cartTotal = cartSubtotal + cartTax;

  const processSale = async (paymentMethod: TransactionType['paymentMethod']) => {
    if (cart.length === 0) return;
    setCheckoutStep('processing');
    setLoading(true);

    try {
      await runTransaction(db, async (txn) => {
        // 1. Verify stock for all items
        for (const item of cart) {
          const productRef = doc(db, 'products', item.id);
          const productSnap = await txn.get(productRef);
          
          if (!productSnap.exists()) throw new Error(`Product ${item.name} not found`);
          
          const currentStock = productSnap.data().stockQuantity;
          if (currentStock < item.quantity) {
             throw new Error(`Insufficient stock for ${item.name}`);
          }
          
          // 2. Adjust stock
          txn.update(productRef, {
            stockQuantity: currentStock - item.quantity,
            updatedAt: Timestamp.now()
          });
        }

        // 3. Create Transaction record
        const transactionData: Omit<TransactionType, 'id'> = {
          items: cart,
          subtotal: cartSubtotal,
          tax: cartTax,
          discount: 0,
          total: cartTotal,
          paymentMethod,
          staffId: auth.currentUser?.uid || 'unknown',
          staffName: auth.currentUser?.displayName || 'Staff',
          status: 'completed',
          createdAt: new Date().toISOString()
        };

        const txRef = doc(collection(db, 'transactions'));
        txn.set(txRef, transactionData);
        setLastTransaction({ id: txRef.id, ...transactionData } as TransactionType);
      });

      setCheckoutStep('success');
      setCart([]);
      toast.success('Sale Completed!');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Payment processing failed');
      setCheckoutStep('idle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row p-6 gap-6 relative bg-slate-950">
      {/* Products Side */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-950 rounded-3xl overflow-hidden">
        <div className="p-6 pb-0 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <Input 
              placeholder="Search items by name or SKU..." 
              className="pl-10 h-12 bg-slate-900 border-slate-800 text-lg rounded-xl focus-visible:ring-primary/20 text-slate-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="w-12 h-12 rounded-2xl">
              <UserPlus className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <motion.button
                whileTap={{ scale: 0.95 }}
                key={product.id}
                onClick={() => addToCart(product)}
                disabled={product.stockQuantity <= 0}
                className="group relative bg-slate-900 border border-slate-800 p-3 rounded-2xl flex flex-col items-start gap-2 hover:border-primary/50 hover:bg-slate-900/80 transition-all text-left overflow-hidden disabled:opacity-50 disabled:grayscale"
              >
                <div className="aspect-square w-full rounded-xl bg-slate-800 overflow-hidden relative">
                   {product.imageUrl ? (
                     <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center">
                       <ShoppingCart className="text-slate-700 w-8 h-8" />
                     </div>
                   )}
                   {product.stockQuantity <= 5 && product.stockQuantity > 0 && (
                     <Badge variant="destructive" className="absolute top-2 right-2 text-[10px]">Low Stock</Badge>
                   )}
                </div>
                <div className="w-full">
                  <p className="font-bold text-slate-200 line-clamp-1 text-sm">{product.name}</p>
                  <p className="text-primary font-black text-lg product-price">${product.price.toFixed(2)}</p>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">SKU: {product.sku}</span>
                    <span className="text-[10px] font-bold text-slate-600">{product.stockQuantity} in stock</span>
                  </div>
                </div>
              </motion.button>
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-full py-20 text-center">
                <PackageX className="w-16 h-16 mx-auto text-slate-200 mb-4" />
                <p className="text-slate-500">No products match your search.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Cart Side */}
      <div className="w-full md:w-[420px] bg-slate-900 rounded-3xl border border-slate-800 flex flex-col overflow-hidden shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-xl flex items-center gap-2 text-slate-100">
            Current Order
            <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 border-none rounded-full w-6 h-6 flex items-center justify-center p-0">{cart.length}</Badge>
          </h3>
          <Button variant="ghost" size="sm" onClick={() => setCart([])} className="text-slate-500 hover:text-rose-400 hover:bg-rose-400/10">
            Clear
          </Button>
        </div>

        <ScrollArea className="flex-1 px-6">
          <AnimatePresence initial={false}>
            {cart.map((item) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="py-4 border-b border-slate-800 last:border-none flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden border border-slate-700">
                   {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" /> : <ShoppingCart size={20} className="text-slate-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-slate-200 truncate">{item.name}</p>
                  <p className="text-xs text-slate-500 font-mono">${item.price.toFixed(2)} / unit</p>
                </div>
                <div className="flex items-center gap-1 bg-slate-950 rounded-xl p-1 shrink-0 border border-slate-800">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="w-7 h-7 hover:bg-slate-800 rounded-lg text-slate-400"
                    onClick={() => updateQuantity(item.id, -1)}
                  >
                    <Minus size={14} />
                  </Button>
                  <span className="w-6 text-center font-bold text-sm text-slate-300">{item.quantity}</span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="w-7 h-7 hover:bg-slate-800 rounded-lg text-slate-400"
                    onClick={() => updateQuantity(item.id, 1)}
                  >
                    <Plus size={14} />
                  </Button>
                </div>
                <div className="text-right w-20">
                  <p className="font-bold text-emerald-500 text-sm font-mono">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {cart.length === 0 && (
            <div className="py-20 text-center text-slate-300 flex flex-col items-center">
              <ShoppingCart size={48} className="mb-4 opacity-10" />
              <p className="text-slate-600 font-medium italic">Terminal ready. Scan items...</p>
            </div>
          )}
        </ScrollArea>

        <div className="p-6 bg-slate-800 space-y-3 rounded-t-[32px]">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Subtotal</span>
            <span className="font-medium text-slate-200">${cartSubtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Tax (10%)</span>
            <span className="font-medium text-slate-200">${cartTax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-3xl font-black pt-4 border-t border-slate-700">
            <span className="text-slate-100">Total</span>
            <span className="text-emerald-500 font-mono">${cartTotal.toFixed(2)}</span>
          </div>
          
          <div className="pt-6">
            <Button 
              size="lg" 
              className="w-full h-18 rounded-2xl text-xl font-bold shadow-lg shadow-emerald-500/20 bg-emerald-500 hover:bg-emerald-600 text-white"
              disabled={cart.length === 0 || loading}
              onClick={() => setCheckoutStep('processing')}
            >
              Pay Now
            </Button>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <Button variant="outline" className="h-12 bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600 rounded-xl font-bold">Hold</Button>
              <Button variant="outline" className="h-12 bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600 rounded-xl font-bold">Discount</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Dialog */}
      <Dialog open={checkoutStep !== 'idle'} onOpenChange={(open) => !open && setCheckoutStep('idle')}>
        <DialogContent className="max-w-md p-0 overflow-hidden rounded-3xl border-none">
          {checkoutStep === 'processing' && (
            <div className="p-8 space-y-6">
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-2xl font-black text-slate-900">Payment</h2>
                <p className="text-slate-500 text-sm">Select a payment method for <span className="font-bold text-primary">${cartTotal.toFixed(2)}</span></p>
              </div>
              <div className="grid gap-3">
                <Button 
                  onClick={() => processSale('cash')} 
                  variant="outline" 
                  className="h-20 justify-start gap-4 rounded-2xl border-2 hover:border-emerald-500 hover:bg-emerald-50 group transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                    <Banknote />
                  </div>
                  <div className="text-left font-bold text-lg text-slate-700">Cash Payment</div>
                </Button>
                <Button 
                  onClick={() => processSale('card')} 
                  variant="outline" 
                  className="h-20 justify-start gap-4 rounded-2xl border-2 hover:border-blue-500 hover:bg-blue-50 group transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                    <CreditCard />
                  </div>
                  <div className="text-left font-bold text-lg text-slate-700">Credit/Debit Card</div>
                </Button>
                <Button 
                  onClick={() => processSale('mobile')} 
                  variant="outline" 
                  className="h-20 justify-start gap-4 rounded-2xl border-2 hover:border-violet-500 hover:bg-violet-50 group transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center text-violet-600 group-hover:scale-110 transition-transform">
                    <Smartphone />
                  </div>
                  <div className="text-left font-bold text-lg text-slate-700">Mobile Wallet</div>
                </Button>
              </div>
              <Button variant="ghost" onClick={() => setCheckoutStep('idle')} className="w-full h-12 text-slate-400">Cancel</Button>
            </div>
          )}

          {checkoutStep === 'success' && lastTransaction && (
            <div className="p-10 text-center space-y-6 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-2">
                <CheckCircle2 size={48} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-slate-900">Sale Confirmed!</h2>
                <p className="text-slate-500 text-sm">Receipt #{lastTransaction.id.slice(-6).toUpperCase()}</p>
              </div>
              <div className="w-full bg-slate-50 rounded-2xl p-6 space-y-3">
                <div className="flex justify-between text-base font-bold">
                  <span className="text-slate-500">Amount Paid</span>
                  <span className="text-emerald-600">${lastTransaction.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Payment</span>
                  <span className="font-bold text-slate-700 capitalize">{lastTransaction.paymentMethod}</span>
                </div>
              </div>
              <div className="flex gap-3 w-full">
                <Button className="flex-1 h-12 rounded-xl gap-2 font-bold" variant="outline">
                   <Receipt size={18} />
                   Print Receipt
                </Button>
                <Button className="flex-1 h-12 rounded-xl font-bold" onClick={() => setCheckoutStep('idle')}>
                   Continue
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
