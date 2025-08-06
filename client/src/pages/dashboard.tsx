import { useState, useEffect } from "react";
import Header from "../components/header";
import Footer from "../components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { UserWithStats, Service, Product } from "@shared/schema";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      navigate("/auth");
      return;
    }
    setCurrentUser(JSON.parse(user));
  }, [navigate]);

  const { data: userStats, isLoading: userLoading } = useQuery<UserWithStats>({
    queryKey: ["/api/users", currentUser?.id],
    enabled: !!currentUser?.id,
  });

  const { data: myServices } = useQuery<Service[]>({
    queryKey: ["/api/users", currentUser?.id, "services"],
    enabled: !!currentUser?.id,
  });

  const { data: myProducts } = useQuery<Product[]>({
    queryKey: ["/api/users", currentUser?.id, "products"],
    enabled: !!currentUser?.id,
  });

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-emerald-50/20">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <i className="fas fa-lock text-4xl text-slate-400 mb-4"></i>
            <h2 className="text-2xl font-bold text-slate-700 mb-2">Please Sign In</h2>
            <p className="text-slate-600 mb-6">You need to be logged in to access your dashboard.</p>
            <Link href="/auth">
              <Button className="btn-primary">Sign In</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-emerald-50/20">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Welcome back, {currentUser.firstName}!
            </h1>
            <p className="text-slate-600 mt-2">Manage your services, products, and profile</p>
          </div>
          <div className="flex items-center space-x-4">
            <Link href={`/profile/${currentUser.id}`}>
              <Button variant="outline">
                <i className="fas fa-user mr-2"></i>View Profile
              </Button>
            </Link>
            <Button variant="outline" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt mr-2"></i>Sign Out
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center">
                <i className="fas fa-tools text-3xl text-purple-600 mr-4"></i>
                <div>
                  <p className="text-sm text-slate-600">Active Services</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {userLoading ? <Skeleton className="h-6 w-8" /> : myServices?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center">
                <i className="fas fa-shopping-bag text-3xl text-emerald-600 mr-4"></i>
                <div>
                  <p className="text-sm text-slate-600">Listed Products</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {userLoading ? <Skeleton className="h-6 w-8" /> : myProducts?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center">
                <i className="fas fa-star text-3xl text-amber-500 mr-4"></i>
                <div>
                  <p className="text-sm text-slate-600">Rating</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {userLoading ? <Skeleton className="h-6 w-8" /> : userStats?.rating || "0.0"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center">
                <i className="fas fa-comment-alt text-3xl text-blue-600 mr-4"></i>
                <div>
                  <p className="text-sm text-slate-600">Reviews</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {userLoading ? <Skeleton className="h-6 w-8" /> : userStats?.reviewCount || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="services" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="services">
              <i className="fas fa-tools mr-2"></i>My Services
            </TabsTrigger>
            <TabsTrigger value="products">
              <i className="fas fa-shopping-bag mr-2"></i>My Products
            </TabsTrigger>
            <TabsTrigger value="profile">
              <i className="fas fa-user mr-2"></i>Profile Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Your Services</h2>
              <Link href="/services/new">
                <Button className="btn-primary">
                  <i className="fas fa-plus mr-2"></i>Add New Service
                </Button>
              </Link>
            </div>
            
            {myServices && myServices.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myServices.map((service) => (
                  <Card key={service.id} className="card-hover">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{service.title}</CardTitle>
                        <Badge className={service.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                          {service.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-600 mb-4 line-clamp-2">{service.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-emerald-600">
                          ${parseFloat(service.startingPrice).toFixed(0)}
                        </span>
                        <div className="flex space-x-2">
                          <Link href={`/services/edit/${service.id}`}>
                            <Button variant="outline" size="sm">
                              <i className="fas fa-edit mr-1"></i>Edit
                            </Button>
                          </Link>
                          <Link href={`/service/${service.id}`}>
                            <Button variant="outline" size="sm">
                              <i className="fas fa-eye mr-1"></i>View
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <i className="fas fa-tools text-4xl text-slate-400 mb-4"></i>
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">No services yet</h3>
                  <p className="text-slate-600 mb-6">Start offering your services to the community</p>
                  <Link href="/services/new">
                    <Button className="btn-primary">
                      <i className="fas fa-plus mr-2"></i>Add Your First Service
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="products" className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Your Products</h2>
              <Link href="/products/new">
                <Button className="btn-emerald">
                  <i className="fas fa-plus mr-2"></i>List New Product
                </Button>
              </Link>
            </div>
            
            {myProducts && myProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {myProducts.map((product) => (
                  <Card key={product.id} className="card-hover">
                    <div className="aspect-square rounded-t-lg overflow-hidden">
                      <img
                        src={product.images?.[0] || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop"}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-slate-900 mb-2">{product.title}</h3>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-emerald-600">
                          ${parseFloat(product.price).toFixed(2)}
                        </span>
                        <Badge className={product.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                          {product.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="flex justify-between mt-4">
                        <Link href={`/products/edit/${product.id}`}>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-edit mr-1"></i>Edit
                          </Button>
                        </Link>
                        <Link href={`/product/${product.id}`}>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-eye mr-1"></i>View
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <i className="fas fa-shopping-bag text-4xl text-slate-400 mb-4"></i>
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">No products listed</h3>
                  <p className="text-slate-600 mb-6">Start selling your items to the community</p>
                  <Link href="/products/new">
                    <Button className="btn-emerald">
                      <i className="fas fa-plus mr-2"></i>List Your First Product
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="profile" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <img
                      src={currentUser.profileImage || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"}
                      alt={`${currentUser.firstName} ${currentUser.lastName}`}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {currentUser.firstName} {currentUser.lastName}
                      </h3>
                      <p className="text-slate-600">{currentUser.email}</p>
                      <Button variant="outline" className="mt-2">
                        <i className="fas fa-camera mr-2"></i>Change Photo
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Bio</label>
                      <textarea
                        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        rows={4}
                        placeholder="Tell others about yourself..."
                        defaultValue={userStats?.bio || ""}
                      />
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                          placeholder="City, State"
                          defaultValue={userStats?.location || ""}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                        <input
                          type="tel"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                          placeholder="(555) 123-4567"
                          defaultValue={userStats?.phone || ""}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button className="btn-primary">
                      <i className="fas fa-save mr-2"></i>Save Changes
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}