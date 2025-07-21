import { useState } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function HeroSection() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"services" | "products">("services");
  const [serviceQuery, setServiceQuery] = useState("");
  const [serviceLocation, setServiceLocation] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [productCategory, setProductCategory] = useState("");

  const handleSearchServices = () => {
    const params = new URLSearchParams();
    if (serviceQuery) params.set("search", serviceQuery);
    if (serviceLocation) params.set("location", serviceLocation);
    setLocation(`/services?${params.toString()}`);
  };

  const handleSearchProducts = () => {
    const params = new URLSearchParams();
    if (productQuery) params.set("search", productQuery);
    if (productCategory) params.set("category", productCategory);
    setLocation(`/marketplace?${params.toString()}`);
  };

  return (
    <section className="bg-gradient-to-br from-purple-600 via-purple-700 to-emerald-600 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-800/20 to-emerald-800/20"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
        <div className="text-center">
          <h1 className="text-5xl sm:text-7xl font-bold mb-8 leading-tight">
            Find Local Services & 
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-100 bg-clip-text text-transparent"> Great Products</span>
          </h1>
          <p className="text-2xl text-purple-100 mb-16 max-w-4xl mx-auto leading-relaxed">
            Connect with trusted service providers in your area and discover amazing products from local businesses and community members.
          </p>

          {/* Tabbed Search Interface */}
          <div className="max-w-5xl mx-auto">
            <div className="flex bg-white/10 backdrop-blur-sm rounded-2xl p-2 mb-8">
              <button
                className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  activeTab === "services"
                    ? "bg-white text-purple-700 shadow-lg scale-105"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
                onClick={() => setActiveTab("services")}
              >
                <i className="fas fa-wrench mr-3"></i>Services
              </button>
              <button
                className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  activeTab === "products"
                    ? "bg-white text-purple-700 shadow-lg scale-105"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
                onClick={() => setActiveTab("products")}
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
                      placeholder="Search products, brands, categories"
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
                        <SelectItem value="">All Categories</SelectItem>
                        <SelectItem value="1">Electronics</SelectItem>
                        <SelectItem value="2">Home & Garden</SelectItem>
                        <SelectItem value="3">Clothing</SelectItem>
                        <SelectItem value="4">Sports & Recreation</SelectItem>
                        <SelectItem value="5">Books & Media</SelectItem>
                        <SelectItem value="6">Automotive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button
                  onClick={handleSearchProducts}
                  className="w-full mt-6 btn-emerald text-lg py-4"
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
