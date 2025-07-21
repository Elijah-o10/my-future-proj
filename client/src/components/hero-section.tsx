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
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-6">
            Find Local Services & 
            <span className="text-blue-600"> Great Products</span>
          </h1>
          <p className="text-xl text-slate-600 mb-12 max-w-3xl mx-auto">
            Connect with trusted service providers in your area and discover amazing products from local businesses and community members.
          </p>

          {/* Tabbed Search Interface */}
          <div className="max-w-4xl mx-auto">
            <div className="flex bg-slate-100 rounded-lg p-1 mb-6">
              <button
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-all ${
                  activeTab === "services"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
                onClick={() => setActiveTab("services")}
              >
                <i className="fas fa-wrench mr-2"></i>Services
              </button>
              <button
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-all ${
                  activeTab === "products"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
                onClick={() => setActiveTab("products")}
              >
                <i className="fas fa-shopping-bag mr-2"></i>Products
              </button>
            </div>

            {/* Services Search */}
            {activeTab === "services" && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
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
                  className="w-full mt-4 btn-primary py-3"
                >
                  Search Services
                </Button>
              </div>
            )}

            {/* Products Search */}
            {activeTab === "products" && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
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
                  className="w-full mt-4 btn-emerald py-3"
                >
                  Search Products
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
