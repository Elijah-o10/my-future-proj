import Header from "../components/header";
import ServiceCard from "../components/service-card";
import Footer from "../components/footer";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceWithDetails, ServiceCategory } from "@shared/schema";
import { useLocation } from "wouter";

export default function Services() {
  const [location] = useLocation();
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");

  const { data: serviceCategories } = useQuery<ServiceCategory[]>({
    queryKey: ["/api/service-categories"],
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
  if (locationFilter) queryParams.set("location", locationFilter);
  if (selectedCategory && selectedCategory !== "all") queryParams.set("categoryId", selectedCategory);

  const { data: services, isLoading } = useQuery<ServiceWithDetails[]>({
    queryKey: ["/api/services", queryParams.toString()],
    queryFn: () => fetch(`/api/services?${queryParams.toString()}`).then(res => res.json()),
  });

  // Sort services based on selected option
  const sortedServices = services ? [...services].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return parseFloat(a.startingPrice) - parseFloat(b.startingPrice);
      case "price-high":
        return parseFloat(b.startingPrice) - parseFloat(a.startingPrice);
      case "rating":
        return b.avgRating - a.avgRating;
      case "reviews":
        return b.reviewCount - a.reviewCount;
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
    ? serviceCategories?.find(cat => cat.id.toString() === selectedCategory)?.name
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">
            {selectedCategoryName ? `${selectedCategoryName} Services` : 'Find Services'}
          </h1>
          <p className="text-lg text-slate-600 mb-8">
            {selectedCategoryName 
              ? `Find trusted ${selectedCategoryName.toLowerCase()} providers in your area`
              : 'Connect with trusted service providers in your area'
            }
          </p>
          
          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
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
                    {serviceCategories?.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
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
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="reviews">Most Reviews</SelectItem>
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

        {/* Results Summary */}
        {!isLoading && sortedServices.length > 0 && (
          <div className="flex justify-between items-center mb-6">
            <p className="text-slate-600">
              {sortedServices.length} service{sortedServices.length !== 1 ? 's' : ''} found
              {selectedCategoryName && ` in ${selectedCategoryName}`}
            </p>
            <div className="text-sm text-slate-500">
              Sorted by: {
                sortBy === "newest" ? "Newest First" :
                sortBy === "price-low" ? "Price: Low to High" :
                sortBy === "price-high" ? "Price: High to Low" :
                sortBy === "rating" ? "Highest Rated" :
                sortBy === "reviews" ? "Most Reviews" : ""
              }
            </div>
          </div>
        )}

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
          ) : sortedServices && sortedServices.length > 0 ? (
            sortedServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <i className="fas fa-search text-4xl text-slate-400 mb-4"></i>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">No services found</h3>
              <p className="text-slate-600">
                {selectedCategoryName 
                  ? `No ${selectedCategoryName.toLowerCase()} services available. Try browsing other categories.`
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
