import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductCategory } from "@shared/schema";

export default function HeroSection() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"services" | "products">("services");
  const [serviceQuery, setServiceQuery] = useState("");
  const [serviceLocation, setServiceLocation] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [productCategory, setProductCategory] = useState("");

  const { data: productCategories } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  const handleSearchServices = () => {
    const params = new URLSearchParams();
    if (serviceQuery) params.set("search", serviceQuery);
    if (serviceLocation) params.set("location", serviceLocation);
    setLocation(`/services?${params.toString()}`);
  };

  const handleSearchProducts = () => {
    const params = new URLSearchParams();
    if (productQuery) params.set("search", productQuery);
    if (productCategory && productCategory !== "all") params.set("category", productCategory);
    setLocation(`/marketplace?${params.toString()}`);
  };

  return (
    <section className="text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, hsl(207, 69%, 22%) 0%, hsl(207, 69%, 30%) 50%, hsl(180, 58%, 51%) 100%)' }}>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, hsl(207, 69%, 18%, 0.2) 0%, hsl(180, 58%, 41%, 0.2) 100%)' }}></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
        <div className="text-center">
          <h1 className="text-5xl sm:text-7xl font-bold mb-8 leading-tight">
            Find Local Services & 
            <span style={{ background: 'linear-gradient(135deg, hsl(180, 58%, 80%) 0%, hsl(28, 95%, 70%) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}> Great Products</span>
          </h1>
          <p className="text-2xl mb-16 max-w-4xl mx-auto leading-relaxed" style={{ color: 'hsl(210, 40%, 90%)' }}>
            Connect with trusted service providers in your area and discover amazing products from local businesses and community members.
          </p>

          {/* Tabbed Search Interface */}
          <div className="max-w-5xl mx-auto">
            <div className="flex bg-white/10 backdrop-blur-sm rounded-2xl p-2 mb-8">
              <button
                className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  activeTab === "services"
                    ? "bg-white shadow-lg scale-105"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
                style={activeTab === "services" ? { color: 'hsl(207, 69%, 22%)' } : {}}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveTab("services");
                }}
                type="button"
              >
                <i className="fas fa-wrench mr-3"></i>Services
              </button>
              <button
                className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  activeTab === "products"
                    ? "bg-white shadow-lg scale-105"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
                style={activeTab === "products" ? { color: 'hsl(207, 69%, 22%)' } : {}}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveTab("products");
                }}
                type="button"
              >
                <i className="fas fa-shopping-bag mr-3"></i>Products
              </button>
            </div>

            {/* Services Search */}
            {activeTab === "services" && (
              <div className="glass-card p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-2">What service do you need?</label>
                    <Input
                      placeholder="e.g., Pool cleaning, Dog walking, House cleaning"
                      value={serviceQuery}
                      onChange={(e) => setServiceQuery(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSearchServices()}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                    <Input
                      placeholder="City, State"
                      value={serviceLocation}
                      onChange={(e) => setServiceLocation(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSearchServices()}
                    />
                  </div>
                </div>
                <Button
                  onClick={handleSearchServices}
                  className="w-full mt-6 btn-primary text-lg py-4"
                >
                  <i className="fas fa-search mr-2"></i>Search Services
                </Button>
              </div>
            )}

            {/* Products Search */}
            {activeTab === "products" && (
              <div className="glass-card p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-2">What are you looking for?</label>
                    <Input
                      placeholder="e.g., MacBook, vintage furniture, workout equipment"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSearchProducts()}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                    <Select value={productCategory} onValueChange={setProductCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="1">Electronics</SelectItem>
                        <SelectItem value="2">Furniture</SelectItem>
                        <SelectItem value="3">Appliances</SelectItem>
                        <SelectItem value="4">Clothing</SelectItem>
                        <SelectItem value="5">Sports & Fitness</SelectItem>
                        <SelectItem value="6">Collectibles</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button
                  onClick={handleSearchProducts}
                  className="w-full mt-6 text-lg py-4"
                  style={{ background: 'hsl(28, 95%, 56%)', color: 'white' }}
                >
                  <i className="fas fa-search mr-2"></i>Search Products
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
