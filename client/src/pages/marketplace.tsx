import Header from "../components/header";
import ProductCard from "../components/product-card";
import Footer from "../components/footer";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductWithDetails, ProductCategory } from "@shared/schema";

export default function Marketplace() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedCondition, setSelectedCondition] = useState<string>("");

  const { data: productCategories } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  const queryParams = new URLSearchParams();
  if (search) queryParams.set("search", search);
  if (selectedCategory) queryParams.set("categoryId", selectedCategory);
  if (selectedCondition) queryParams.set("condition", selectedCondition);

  const { data: products, isLoading } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", queryParams.toString()],
    queryFn: () => fetch(`/api/products?${queryParams.toString()}`).then(res => res.json()),
  });

  const handleSearch = () => {
    // Search is handled automatically by the query
  };

  const conditions = [
    { value: "new", label: "New" },
    { value: "like-new", label: "Like New" },
    { value: "used", label: "Used" },
    { value: "handmade", label: "Handmade" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Marketplace</h1>
          <p className="text-lg text-slate-600 mb-8">Discover great products from local businesses and community members</p>
          
          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Product</label>
                <Input
                  placeholder="Search products, brands, categories"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Categories</SelectItem>
                    {productCategories?.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Condition</label>
                <Select value={selectedCondition} onValueChange={setSelectedCondition}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Conditions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Conditions</SelectItem>
                    {conditions.map((condition) => (
                      <SelectItem key={condition.value} value={condition.value}>
                        {condition.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleSearch} className="w-full btn-emerald">
                  Search Products
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card-hover p-4">
                <Skeleton className="w-full h-48 rounded-t-xl mb-4" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-4" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))
          ) : products && products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <i className="fas fa-shopping-bag text-4xl text-slate-400 mb-4"></i>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">No products found</h3>
              <p className="text-slate-600">Try adjusting your search criteria or browse all categories.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
