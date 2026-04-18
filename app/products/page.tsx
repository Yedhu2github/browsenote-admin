"use client";

import React, { useState, useEffect } from "react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Package,
  Plus,
  Search,
  MoreVertical,
  Edit2,
  Trash2,
  ChevronRight,
  Filter,
  ArrowUpDown,
  CircleDot
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingPreset] = useState<Partial<Product> | null>(null);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveProduct = async () => {
    try {
      const method = editingProduct?.id ? 'PUT' : 'POST';
      const res = await fetch("/api/products", {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct)
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save product");
      }

      await fetchProducts();
      setIsDialogOpen(false);
      setEditingPreset(null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error("Failed to delete product");
      await fetchProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="h-16 border-b flex items-center justify-between px-8 shrink-0 bg-background/60 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="h-9 w-9 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shadow-sm">
            <Package className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-foreground uppercase tracking-[0.1em]">Product Inventory</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="h-1 w-1 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Catalogue</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground transition-colors group-focus-within:text-primary" />
            <Input
              placeholder="Filter products..."
              className="pl-9 h-9 bg-muted/20 border-muted-foreground/10 focus-visible:ring-primary/20 rounded-lg text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Separator orientation="vertical" className="h-4 bg-muted-foreground/20" />
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="sm" 
                className="h-9 text-[10px] uppercase font-bold tracking-wider gap-2 shadow-md shadow-primary/10"
                onClick={() => setEditingPreset({ name: "", description: "", category: "Subscription", price: "0.00", status: "active" })}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-sm font-bold uppercase tracking-widest">{editingProduct?.id ? "Edit Product" : "New Product"}</DialogTitle>
                <DialogDescription className="text-xs">
                  Fill in the details for your product configuration.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Product Name</Label>
                  <Input 
                    id="name" 
                    value={editingProduct?.name || ""} 
                    onChange={(e) => setEditingPreset({ ...editingProduct, name: e.target.value })}
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Category</Label>
                  <select
                    id="category"
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-primary/20"
                    value={editingProduct?.category || ""}
                    onChange={(e) => setEditingPreset({ ...editingProduct, category: e.target.value })}
                  >
                    <option value="Subscription">Subscription</option>
                    <option value="API">API</option>
                    <option value="Service">Service</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Price ($)</Label>
                    <Input 
                      id="price" 
                      type="number"
                      value={editingProduct?.price || ""} 
                      onChange={(e) => setEditingPreset({ ...editingProduct, price: e.target.value })}
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Status</Label>
                    <select
                      id="status"
                      className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-primary/20"
                      value={editingProduct?.status || ""}
                      onChange={(e) => setEditingPreset({ ...editingProduct, status: e.target.value })}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Description</Label>
                  <textarea 
                    id="description" 
                    className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-primary/20 resize-none"
                    value={editingProduct?.description || ""} 
                    onChange={(e) => setEditingPreset({ ...editingProduct, description: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" className="text-[10px] font-bold uppercase tracking-widest" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button className="text-[10px] font-bold uppercase tracking-widest px-6" onClick={handleSaveProduct}>Save Product</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <ScrollArea className="flex-1">
        <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <Card className="bg-muted/10 border-muted-foreground/10 shadow-none">
                <CardHeader className="pb-2">
                   <CardDescription className="text-[9px] font-bold uppercase tracking-widest">Total Products</CardDescription>
                   <CardTitle className="text-2xl font-bold">{products.length}</CardTitle>
                </CardHeader>
             </Card>
             <Card className="bg-muted/10 border-muted-foreground/10 shadow-none">
                <CardHeader className="pb-2">
                   <CardDescription className="text-[9px] font-bold uppercase tracking-widest">Active Items</CardDescription>
                   <CardTitle className="text-2xl font-bold">{products.filter(p => p.status === 'active').length}</CardTitle>
                </CardHeader>
             </Card>
             <Card className="bg-muted/10 border-muted-foreground/10 shadow-none">
                <CardHeader className="pb-2">
                   <CardDescription className="text-[9px] font-bold uppercase tracking-widest">Total Valuation</CardDescription>
                   <CardTitle className="text-2xl font-bold">${products.reduce((acc, p) => acc + parseFloat(p.price || "0"), 0).toLocaleString()}</CardTitle>
                </CardHeader>
             </Card>
          </div>

          <div className="rounded-xl border border-muted-foreground/10 bg-card shadow-sm overflow-hidden text-black dark:text-white">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-muted-foreground/10">
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest h-10">Product Info</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest h-10">Category</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest h-10 text-right">Price</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest h-10">Status</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest h-10">Date Added</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest h-10 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [1, 2, 3].map(i => (
                    <TableRow key={i} className="animate-pulse">
                      <TableCell colSpan={6}><div className="h-10 bg-muted/50 rounded-lg w-full" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-40 text-center text-muted-foreground text-xs italic">
                      No products found in inventory.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product) => (
                    <TableRow key={product.id} className="hover:bg-muted/20 border-muted-foreground/5 transition-colors group">
                      <TableCell className="py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold tracking-tight text-foreground">{product.name}</span>
                          <span className="text-[10px] text-muted-foreground line-clamp-1 max-w-xs">{product.description}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[9px] font-bold uppercase tracking-tighter bg-muted/60">
                          {product.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                        ${parseFloat(product.price).toFixed(2)}
                      </TableCell>
                      <TableCell>
                         <div className="flex items-center gap-1.5">
                            <CircleDot className={`h-2 w-2 ${product.status === 'active' ? 'text-emerald-500' : 'text-amber-500'}`} />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">{product.status}</span>
                         </div>
                      </TableCell>
                      <TableCell className="text-[10px] text-muted-foreground font-medium">
                        {new Date(product.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </TableCell>
                      <TableCell className="text-right">
                         <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-lg" onClick={() => {
                              setEditingPreset(product);
                              setIsDialogOpen(true);
                            }}>
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive rounded-lg text-muted-foreground" onClick={() => handleDeleteProduct(product.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                         </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
