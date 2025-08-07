import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "../components/header";
import Footer from "../components/footer";
import LocationDetector from "../components/location-detector";
import ServiceCard from "../components/service-card";
import ProductCard from "../components/product-card";
import { useLocation } from "../hooks/useLocation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Navigation } from "lucide-react";
import type { ServiceWithDetails, ProductWithDetails, ServiceCategory, ProductCategory } from "@shared/schema";

export default function Nearby() {
  const { location, updateLocation } = useLocation();
  const [activeTab, setActiveTab] = useState<"services" | "products">("services");
  const [radius, setRadius] = useState("25");
  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceCategory, setServiceCategory] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productCondition, setProductCondition] = useState("");

  // Query for nearby services
  const { data: nearbyServices, isLoading: servicesLoading, error: servicesError } = useQuery<ServiceWithDetails[]>({
    queryKey: ["/api/services/nearby", location?.latitude, location?.longitude, radius, serviceCategory, serviceSearch],
    enabled: !!location?.latitude && !!location?.longitude,
    queryFn: async () => {
      const params = new URLSearchParams({
        latitude: location!.latitude.toString(),
        longitude: location!.longitude.toString(),
        radius,
      });
      
      if (serviceCategory) params.set("categoryId", serviceCategory);
      if (serviceSearch) params.set("search", serviceSearch);
      
      const response = await fetch(`/api/services/nearby?${params}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Services fetch error:", response.status, errorText);
        throw new Error(`Failed to fetch nearby services: ${response.status}`);
      }
      return response.json();
    },
  });

  // Query for nearby products
  const { data: nearbyProducts, isLoading: productsLoading, error: productsError } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products/nearby", location?.latitude, location?.longitude, radius, productCategory, productCondition, productSearch],
    enabled: !!location?.latitude && !!location?.longitude,
    queryFn: async () => {
      const params = new URLSearchParams({
        latitude: location!.latitude.toString(),
        longitude: location!.longitude.toString(),
        radius,
      });
      
      if (productCategory) params.set("categoryId", productCategory);
      if (productCondition) params.set("condition", productCondition);
      if (productSearch) params.set("search", productSearch);
      
      const response = await fetch(`/api/products/nearby?${params}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Products fetch error:", response.status, errorText);
        throw new Error(`Failed to fetch nearby products: ${response.status}`);
      }
      return response.json();
    },
  });

  // Query for service categories
  const { data: serviceCategories } = useQuery<ServiceCategory[]>({
    queryKey: ["/api/service-categories"],
  });

  // Query for product categories
  const { data: productCategories } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  const handleRadiusChange = (newRadius: string) => {
    setRadius(newRadius);
  };

  return (
    <div className="min-h-screen" style={{ background: 'hsl(0, 0%, 96%)' }}>
      <Header />
      
      {/* Hero Section */}
      <section className="py-12" style={{ background: 'linear-gradient(135deg, hsl(207, 69%, 22%, 0.05) 0%, hsl(180, 58%, 51%, 0.05) 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold gradient-text mb-4">Find Nearby Services & Products</h1>
            <p className="text-xl text-slate-600">Discover what's available in your local area</p>
          </div>

          {/* Location Detector */}
          {!location ? (
            <div className="max-w-md mx-auto bg-white rounded-2xl p-6 shadow-lg">
              <div className="text-center mb-4">
                <MapPin className="h-12 w-12 mx-auto mb-2" style={{ color: 'hsl(180, 58%, 51%)' }} />
                <h3 className="text-lg font-semibold text-slate-900">Enable Location</h3>
                <p className="text-sm text-slate-600">We need your location to show nearby services and products</p>
              </div>
              <LocationDetector onLocationUpdate={updateLocation} />
              
              {/* Test locations for debugging */}
              <div className="mt-6 pt-4 border-t border-slate-200">
                <p className="text-xs text-slate-500 mb-3">Or try these test locations:</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateLocation({
                      latitude: 25.7617,
                      longitude: -80.1918,
                      address: "Miami, FL",
                      city: "Miami",
                      state: "FL"
                    })}
                    className="text-xs"
                  >
                    Miami, FL
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateLocation({
                      latitude: 37.7749,
                      longitude: -122.4194,
                      address: "San Francisco, CA",
                      city: "San Francisco",
                      state: "CA"
                    })}
                    className="text-xs"
                  >
                    San Francisco, CA
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateLocation({
                      latitude: 30.2672,
                      longitude: -97.7431,
                      address: "Austin, TX",
                      city: "Austin",
                      state: "TX"
                    })}
                    className="text-xs"
                  >
                    Austin, TX
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateLocation({
                      latitude: 47.6062,
                      longitude: -122.3321,
                      address: "Seattle, WA",
                      city: "Seattle",
                      state: "WA"
                    })}
                    className="text-xs"
                  >
                    Seattle, WA
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <LocationDetector 
                    onLocationUpdate={updateLocation} 
                    currentLocation={location}
                    className="flex-1"
                  />
                  
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-slate-700">Search radius:</label>
                    <Select value={radius} onValueChange={handleRadiusChange}>
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 km</SelectItem>
                        <SelectItem value="10">10 km</SelectItem>
                        <SelectItem value="25">25 km</SelectItem>
                        <SelectItem value="50">50 km</SelectItem>
                        <SelectItem value="100">100 km</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "services" | "products")}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="services" className="flex items-center gap-2">
                      <i className="fas fa-wrench"></i>
                      Services
                    </TabsTrigger>
                    <TabsTrigger value="products" className="flex items-center gap-2">
                      <i className="fas fa-shopping-bag"></i>
                      Products
                    </TabsTrigger>
                  </TabsList>

                  {/* Services Tab */}
                  <TabsContent value="services" className="space-y-4 mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <Input
                          placeholder="Search services..."
                          value={serviceSearch}
                          onChange={(e) => setServiceSearch(e.target.value)}
                        />
                      </div>
                      <Select value={serviceCategory} onValueChange={setServiceCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder="All categories" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All categories</SelectItem>
                          {serviceCategories?.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </TabsContent>

                  {/* Products Tab */}
                  <TabsContent value="products" className="space-y-4 mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <Input
                          placeholder="Search products..."
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                        />
                      </div>
                      <Select value={productCategory} onValueChange={setProductCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder="All categories" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All categories</SelectItem>
                          {productCategories?.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select value={productCondition} onValueChange={setProductCondition}>
                        <SelectTrigger>
                          <SelectValue placeholder="Any condition" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Any condition</SelectItem>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="like-new">Like New</SelectItem>
                          <SelectItem value="used">Used</SelectItem>
                          <SelectItem value="handmade">Handmade</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Results Section */}
      {location && (
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {activeTab === "services" ? (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-bold text-slate-900">
                    Nearby Services
                    {nearbyServices && (
                      <span className="text-lg font-normal text-slate-600 ml-2">
                        ({nearbyServices.length} found)
                      </span>
                    )}
                  </h2>
                </div>

                {servicesError ? (
                  <div className="text-center py-12">
                    <div className="text-red-500 mb-4">
                      <i className="fas fa-exclamation-triangle text-4xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">Error loading services</h3>
                    <p className="text-slate-600 mb-4">
                      {servicesError.message || "Unable to load nearby services"}
                    </p>
                    <Button
                      onClick={() => window.location.reload()}
                      style={{ background: 'hsl(180, 58%, 51%)', color: 'white' }}
                    >
                      Try again
                    </Button>
                  </div>
                ) : servicesLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="card-hover p-6">
                        <Skeleton className="w-full h-48 rounded-t-xl mb-4" />
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full mb-4" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    ))}
                  </div>
                ) : nearbyServices?.length === 0 ? (
                  <div className="text-center py-12">
                    <Navigation className="h-16 w-16 mx-auto text-slate-400 mb-4" />
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">No services found nearby</h3>
                    <p className="text-slate-600 mb-4">
                      Try expanding your search radius or adjusting your filters
                    </p>
                    <Button
                      onClick={() => setRadius("50")}
                      style={{ background: 'hsl(180, 58%, 51%)', color: 'white' }}
                    >
                      Expand to 50km radius
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {nearbyServices?.map((service) => (
                      <ServiceCard key={service.id} service={service} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-bold text-slate-900">
                    Nearby Products
                    {nearbyProducts && (
                      <span className="text-lg font-normal text-slate-600 ml-2">
                        ({nearbyProducts.length} found)
                      </span>
                    )}
                  </h2>
                </div>

                {productsError ? (
                  <div className="text-center py-12">
                    <div className="text-red-500 mb-4">
                      <i className="fas fa-exclamation-triangle text-4xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">Error loading products</h3>
                    <p className="text-slate-600 mb-4">
                      {productsError.message || "Unable to load nearby products"}
                    </p>
                    <Button
                      onClick={() => window.location.reload()}
                      style={{ background: 'hsl(180, 58%, 51%)', color: 'white' }}
                    >
                      Try again
                    </Button>
                  </div>
                ) : productsLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="card-hover p-4">
                        <Skeleton className="w-full h-48 rounded-t-xl mb-4" />
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full mb-4" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    ))}
                  </div>
                ) : nearbyProducts?.length === 0 ? (
                  <div className="text-center py-12">
                    <Navigation className="h-16 w-16 mx-auto text-slate-400 mb-4" />
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">No products found nearby</h3>
                    <p className="text-slate-600 mb-4">
                      Try expanding your search radius or adjusting your filters
                    </p>
                    <Button
                      onClick={() => setRadius("50")}
                      style={{ background: 'hsl(180, 58%, 51%)', color: 'white' }}
                    >
                      Expand to 50km radius
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {nearbyProducts?.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}