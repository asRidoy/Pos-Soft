import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  ExternalLink,
  ChevronRight,
  Package,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  Timestamp,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from 'sonner';

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    sku: '',
    price: 0,
    cost: 0,
    stockQuantity: 0,
    minStockLevel: 5,
    category: 'General'
  });

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    });
    return unsubscribe;
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        cost: Number(formData.cost),
        stockQuantity: Number(formData.stockQuantity),
        minStockLevel: Number(formData.minStockLevel),
        updatedAt: new Date().toISOString()
      };

      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), data);
        toast.success('Product updated');
      } else {
        await addDoc(collection(db, 'products'), {
          ...data,
          createdAt: new Date().toISOString()
        });
        toast.success('Product added');
      }
      setIsAddOpen(false);
      setEditingProduct(null);
      setFormData({ name: '', sku: '', price: 0, cost: 0, stockQuantity: 0, minStockLevel: 5, category: 'General' });
    } catch (error) {
      toast.error('Failed to save product');
    }
  };

  const deleteProduct = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
        toast.success('Product deleted');
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  return (
    <div className="p-8 space-y-8 bg-slate-950 min-h-screen overflow-y-auto">
      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-500 mb-1 uppercase tracking-widest">Total Items</p>
            <p className="text-2xl font-black text-white">{products.length}</p>
          </div>
          <div className="bg-emerald-500/10 p-3 rounded-xl text-emerald-500">
            <Package size={24} />
          </div>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-500 mb-1 uppercase tracking-widest">Low Stock</p>
            <p className="text-2xl font-black text-rose-500">{products.filter(p => p.stockQuantity <= p.minStockLevel).length}</p>
          </div>
          <div className="bg-rose-500/10 p-3 rounded-xl text-rose-500">
            <AlertTriangle size={24} />
          </div>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-500 mb-1 uppercase tracking-widest">Inventory Value</p>
            <p className="text-2xl font-black text-white">${products.reduce((acc, p) => acc + (p.price * p.stockQuantity), 0).toLocaleString()}</p>
          </div>
          <div className="bg-blue-500/10 p-3 rounded-xl text-blue-500">
            <ArrowUpRight size={24} />
          </div>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-500 mb-1 uppercase tracking-widest">Profit Margin</p>
            <p className="text-2xl font-black text-white">
                {products.length > 0 ? (
                    ((products.reduce((acc, p) => acc + p.price, 0) - products.reduce((acc, p) => acc + p.cost, 0)) / products.reduce((acc, p) => acc + p.price, 0) * 100).toFixed(1)
                ) : 0}%
            </p>
          </div>
          <div className="bg-violet-500/10 p-3 rounded-xl text-violet-500">
            <ArrowDownLeft size={24} />
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl shadow-black/20">
        <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <Input 
              placeholder="Search products..." 
              className="pl-9 h-11 bg-slate-950 border-slate-800 rounded-xl text-slate-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
             <Button variant="outline" className="h-11 rounded-xl gap-2 font-bold bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700">
                <Filter size={18} />
                Filters
             </Button>
             <Dialog open={isAddOpen || !!editingProduct} onOpenChange={(open) => {
               if(!open) {
                 setIsAddOpen(false);
                 setEditingProduct(null);
               }
             }}>
               <DialogTrigger asChild>
                 <Button onClick={() => setIsAddOpen(true)} className="h-11 rounded-xl gap-2 font-black px-6 shadow-lg shadow-emerald-500/20 bg-emerald-500 hover:bg-emerald-600 text-white border-none">
                    <Plus size={18} />
                    Add Product
                 </Button>
               </DialogTrigger>
               <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 rounded-3xl p-8 text-slate-100">
                 <DialogHeader>
                   <DialogTitle className="text-2xl font-black tracking-tight">
                     {editingProduct ? 'Edit Product' : 'Add New Product'}
                   </DialogTitle>
                 </DialogHeader>
                 <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6 py-6 font-sans">
                   <div className="col-span-2 space-y-2">
                     <Label className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Product Name</Label>
                     <Input 
                        placeholder="e.g. Wireless Mouse" 
                        required 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="bg-slate-950 border-slate-800 rounded-xl"
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">SKU / Barcode</Label>
                     <Input 
                        placeholder="MOUSE-001" 
                        required 
                        value={formData.sku}
                        onChange={e => setFormData({...formData, sku: e.target.value})}
                        className="bg-slate-950 border-slate-800 rounded-xl"
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Category</Label>
                     <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                        <SelectTrigger className="bg-slate-950 border-slate-800 rounded-xl">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-800">
                          <SelectItem value="Electronics">Electronics</SelectItem>
                          <SelectItem value="Grocery">Grocery</SelectItem>
                          <SelectItem value="Apparel">Apparel</SelectItem>
                          <SelectItem value="Furniture">Furniture</SelectItem>
                          <SelectItem value="General">General</SelectItem>
                        </SelectContent>
                     </Select>
                   </div>
                   <div className="space-y-2">
                     <Label className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Selling Price ($)</Label>
                     <Input 
                        type="number" 
                        step="0.01" 
                        required 
                        value={formData.price}
                        onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                        className="bg-slate-950 border-slate-800 rounded-xl font-mono"
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Cost Price ($)</Label>
                     <Input 
                        type="number" 
                        step="0.01" 
                        required 
                        value={formData.cost}
                        onChange={e => setFormData({...formData, cost: Number(e.target.value)})}
                        className="bg-slate-950 border-slate-800 rounded-xl font-mono"
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Current Stock</Label>
                     <Input 
                        type="number" 
                        required 
                        value={formData.stockQuantity}
                        onChange={e => setFormData({...formData, stockQuantity: Number(e.target.value)})}
                        className="bg-slate-950 border-slate-800 rounded-xl"
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Min. Stock Alert</Label>
                     <Input 
                        type="number" 
                        required 
                        value={formData.minStockLevel}
                        onChange={e => setFormData({...formData, minStockLevel: Number(e.target.value)})}
                        className="bg-slate-950 border-slate-800 rounded-xl"
                     />
                   </div>
                   <div className="col-span-2 space-y-2">
                     <Label className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Image URL (Optional)</Label>
                     <Input 
                        placeholder="https://example.com/item.jpg" 
                        value={formData.imageUrl}
                        onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                        className="bg-slate-950 border-slate-800 rounded-xl"
                     />
                   </div>
                   <div className="col-span-2 pt-4 flex gap-3">
                     <Button type="submit" className="flex-1 h-12 rounded-xl text-lg font-black bg-emerald-500 hover:bg-emerald-600 text-white border-none shadow-lg shadow-emerald-500/10">
                        {editingProduct ? 'Update Product' : 'Add Product'}
                     </Button>
                     <Button type="button" variant="outline" onClick={() => { setIsAddOpen(false); setEditingProduct(null); }} className="h-12 rounded-xl px-6 bg-slate-800 border-slate-700 text-slate-300">
                        Cancel
                     </Button>
                   </div>
                 </form>
               </DialogContent>
             </Dialog>
          </div>
        </div>

        <Table>
          <TableHeader className="bg-slate-950/50">
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="w-[80px] font-bold text-slate-500 uppercase tracking-widest text-[10px]">Image</TableHead>
              <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Product</TableHead>
              <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Category</TableHead>
              <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Pricing</TableHead>
              <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Stock</TableHead>
              <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Status</TableHead>
              <TableHead className="text-right font-bold text-slate-500 uppercase tracking-widest text-[10px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product.id} className="border-slate-800 hover:bg-slate-800/30 group transition-colors">
                <TableCell>
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-700">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Package size={18} className="text-slate-600" />
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-200">{product.name}</span>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">SKU: {product.sku}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-slate-950 border-slate-800 rounded-lg px-2 py-0.5 text-[9px] uppercase tracking-wider font-extrabold text-slate-400">
                    {product.category}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-200 font-mono">${product.price.toFixed(2)}</span>
                    <span className="text-[9px] text-slate-600 uppercase font-black">Cost: ${product.cost.toFixed(2)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className={`font-black ${product.stockQuantity <= product.minStockLevel ? 'text-rose-500' : 'text-slate-300'}`}>
                      {product.stockQuantity}
                    </span>
                    <span className="text-[9px] text-slate-600 uppercase font-black">Min: {product.minStockLevel}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {product.stockQuantity <= 0 ? (
                    <Badge variant="destructive" className="rounded-lg font-bold text-[10px] uppercase">Out of Stock</Badge>
                  ) : product.stockQuantity <= product.minStockLevel ? (
                    <Badge variant="secondary" className="rounded-lg bg-amber-500/10 text-amber-500 border-amber-500/20 font-bold text-[10px] uppercase">Low Stock</Badge>
                  ) : (
                    <Badge variant="secondary" className="rounded-lg bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-bold text-[10px] uppercase">In Stock</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={() => setEditingProduct(product)} className="w-8 h-8 text-slate-500 hover:text-emerald-500 hover:bg-emerald-500/10">
                       <Edit size={14} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteProduct(product.id)} className="w-8 h-8 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10">
                       <Trash2 size={14} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {filteredProducts.length === 0 && (
          <div className="py-32 text-center bg-slate-900">
            <Package size={48} className="mx-auto text-slate-800 mb-4" />
            <p className="text-slate-500 text-lg font-medium italic">Terminal Empty. Add stock to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
}
