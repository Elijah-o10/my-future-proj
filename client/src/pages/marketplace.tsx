import Header from "../components/header";
import ProductCard from "../components/product-card";
import Footer from "../components/footer";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductWithDetails, ProductCategory } from "@shared/schema";
import { useLocation } from "wouter";

export default function Marketplace() {
  const [location] = useLocation();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCondition, setSelectedCondition] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");

  const { data: productCategories } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  // Handle URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const categoryId = urlParams.get('categoryId');
    if (categoryId) {
      setSelectedCategory(categoryId);
    }
  }, [location]);

  const queryParams = new URLSearchParams();
  if (search) queryParams.set("search", search);
  if (selectedCategory && selectedCategory !== "all") queryParams.set("categoryId", selectedCategory);
  if (selectedCondition && selectedCondition !== "all") queryParams.set("condition", selectedCondition);

  const { data: products, isLoading } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", queryParams.toString()],
    queryFn: () => fetch(`/api/products?${queryParams.toString()}`).then(res => res.json()),
  });

  // Sort products based on selected option
  const sortedProducts = products ? [...products].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return parseFloat(a.price) - parseFloat(b.price);
      case "price-high":
        return parseFloat(b.price) - parseFloat(a.price);
      case "newest":
      default:
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
    }
  }) : [];

  const handleSearch = () => {
    // Search is handled automatically by the query
  };

  // Get the selected category name for display
  const selectedCategoryName = selectedCategory && selectedCategory !== "all"
    ? productCategories?.find(cat => cat.id.toString() === selectedCategory)?.name
    : null;

  const conditions = [
    { value: "all", label: "All Conditions" },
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
          <h1 className="text-3xl font-bold text-slate-900 mb-4">
            {selectedCategoryName ? `${selectedCategoryName} Products` : 'Marketplace'}
          </h1>
          <p className="text-lg text-slate-600 mb-8">
            {selectedCategoryName 
              ? `Find ${selectedCategoryName.toLowerCase()} products from local businesses and community members`
              : 'Discover great products from local businesses and community members'
            }
          </p>
          
          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                    <SelectItem value="all">All Categories</SelectItem>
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
                    {conditions.map((condition) => (
                      <SelectItem key={condition.value} value={condition.value}>
                        {condition.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleSearch} className="w-full btn-primary">
                  Search Products
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        {!isLoading && sortedProducts.length > 0 && (
          <div className="flex justify-between items-center mb-6">
            <p className="text-slate-600">
              {sortedProducts.length} product{sortedProducts.length !== 1 ? 's' : ''} found
              {selectedCategoryName && ` in ${selectedCategoryName}`}
            </p>
            <div className="text-sm text-slate-500">
              Sorted by: {
                sortBy === "newest" ? "Newest First" :
                sortBy === "price-low" ? "Price: Low to High" :
                sortBy === "price-high" ? "Price: High to Low" : ""
              }
            </div>
          </div>
        )}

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
          ) : sortedProducts && sortedProducts.length > 0 ? (
            sortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <i className="fas fa-shopping-bag text-4xl text-slate-400 mb-4"></i>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">No products found</h3>
              <p className="text-slate-600">
                {selectedCategoryName 
                  ? `No ${selectedCategoryName.toLowerCase()} products available. Try browsing other categories.`
                  : 'Try adjusting your search criteria or browse all categories.'
                }
              </p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
