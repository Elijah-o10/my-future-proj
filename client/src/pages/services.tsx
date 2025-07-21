import Header from "../components/header";
import ServiceCard from "../components/service-card";
import Footer from "../components/footer";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceWithDetails, ServiceCategory } from "@shared/schema";

export default function Services() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const { data: serviceCategories } = useQuery<ServiceCategory[]>({
    queryKey: ["/api/service-categories"],
  });

  const queryParams = new URLSearchParams();
  if (search) queryParams.set("search", search);
  if (location) queryParams.set("location", location);
  if (selectedCategory) queryParams.set("categoryId", selectedCategory);

  const { data: services, isLoading } = useQuery<ServiceWithDetails[]>({
    queryKey: ["/api/services", queryParams.toString()],
    queryFn: () => fetch(`/api/services?${queryParams.toString()}`).then(res => res.json()),
  });

  const handleSearch = () => {
    // Search is handled automatically by the query
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Find Services</h1>
          <p className="text-lg text-slate-600 mb-8">Connect with trusted service providers in your area</p>
          
          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Service</label>
                <Input
                  placeholder="What service do you need?"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                <Input
                  placeholder="City, State"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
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
                    {serviceCategories?.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleSearch} className="w-full btn-primary">
                  Search Services
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card-hover p-6">
                <Skeleton className="w-full h-48 rounded-t-xl mb-4" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-4" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))
          ) : services && services.length > 0 ? (
            services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <i className="fas fa-search text-4xl text-slate-400 mb-4"></i>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">No services found</h3>
              <p className="text-slate-600">Try adjusting your search criteria or browse all categories.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
