import { useState, useEffect } from "react";
import Header from "../components/header";
import Footer from "../components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { UserWithStats, Service, Product, insertServiceSchema, insertProductSchema, ServiceCategory, ProductCategory } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from "@uppy/core";

// Create form-specific schemas to handle string inputs for numbers
const serviceFormSchema = z.object({
  userId: z.number(),
  categoryId: z.number().min(1, "Please select a category"),
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  startingPrice: z.string().min(1, "Starting price is required"),
  location: z.string().min(1, "Location is required"),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  images: z.array(z.string()).optional(),
  qualifications: z.array(z.string()).optional(),
  isActive: z.boolean(),
});

const productFormSchema = z.object({
  userId: z.number(),
  categoryId: z.number().min(1, "Please select a category"),
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  price: z.string().min(1, "Price is required"),
  condition: z.string().min(1, "Please select condition"),
  images: z.array(z.string()).optional(),
  location: z.string().min(1, "Location is required"),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  isActive: z.boolean(),
});

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    bio: '',
    location: '',
    phone: '',
    education: '',
    university: '',
    gpa: '',
    currentJob: '',
    workExperience: '',
    certifications: '',
    skills: ''
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();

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

  const { data: serviceCategories } = useQuery<ServiceCategory[]>({
    queryKey: ["/api/service-categories"],
  });

  const { data: productCategories } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  const serviceForm = useForm<z.infer<typeof serviceFormSchema>>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      userId: currentUser?.id || 0,
      categoryId: 0,
      title: "",
      description: "",
      startingPrice: "",
      location: "",
      latitude: null,
      longitude: null,
      images: [],
      qualifications: [],
      isActive: true,
    },
  });

  // State for uploaded image URLs
  const [serviceImageUrls, setServiceImageUrls] = useState<string[]>([]);
  const [productImageUrls, setProductImageUrls] = useState<string[]>([]);

  const productForm = useForm<z.infer<typeof productFormSchema>>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      userId: currentUser?.id || 0,
      categoryId: 0,
      title: "",
      description: "",
      price: "",
      condition: "",
      images: [],
      location: "",
      latitude: null,
      longitude: null,
      isActive: true,
    },
  });

  const createServiceMutation = useMutation({
    mutationFn: async (data: z.infer<typeof serviceFormSchema>) => {
      const response = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          ...data, 
          userId: currentUser.id,
          images: serviceImageUrls // Include uploaded images
        }),
      });
      if (!response.ok) throw new Error("Failed to create service");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Service created!",
        description: "Your service has been listed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      setServiceDialogOpen(false);
      serviceForm.reset();
      setServiceImageUrls([]);
    },
    onError: () => {
      toast({
        title: "Failed to create service",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle image upload for services
  const handleServiceImageUpload = async () => {
    const response = await fetch("/api/objects/upload", { method: "POST" });
    const { uploadURL } = await response.json();
    return {
      method: "PUT" as const,
      url: uploadURL,
    };
  };

  const handleServiceImageComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL;
      
      // Set ACL policy for the uploaded image
      const response = await fetch("/api/objects/acl", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploadURL,
          userId: currentUser.id,
        }),
      });
      
      if (response.ok) {
        const { objectPath } = await response.json();
        setServiceImageUrls(prev => [...prev, objectPath]);
        toast({
          title: "Image uploaded!",
          description: "Your service image has been uploaded successfully.",
        });
      }
    }
  };

  const createProductMutation = useMutation({
    mutationFn: async (data: z.infer<typeof productFormSchema>) => {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          ...data, 
          userId: currentUser.id,
          images: productImageUrls // Include uploaded images
        }),
      });
      if (!response.ok) throw new Error("Failed to create product");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Product listed!",
        description: "Your product has been listed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setProductDialogOpen(false);
      productForm.reset();
      setProductImageUrls([]);
    },
    onError: () => {
      toast({
        title: "Failed to list product",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle image upload for products
  const handleProductImageUpload = async () => {
    const response = await fetch("/api/objects/upload", { method: "POST" });
    const { uploadURL } = await response.json();
    return {
      method: "PUT" as const,
      url: uploadURL,
    };
  };

  const handleProductImageComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL;
      
      // Set ACL policy for the uploaded image
      const response = await fetch("/api/objects/acl", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploadURL,
          userId: currentUser.id,
        }),
      });
      
      if (response.ok) {
        const { objectPath } = await response.json();
        setProductImageUrls(prev => [...prev, objectPath]);
        toast({
          title: "Image uploaded!",
          description: "Your product image has been uploaded successfully.",
        });
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: any) => {
      const response = await fetch(`/api/users/${currentUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error("Failed to update profile");
      return response.json();
    },
    onSuccess: (updatedUser) => {
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser.id] });
      toast({
        title: "Profile updated",
        description: "Your profile and qualifications have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to update profile",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/users/${currentUser.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete account");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Account deleted",
        description: "Your account has been successfully deleted.",
      });
      localStorage.removeItem("user");
      navigate("/");
    },
    onError: () => {
      toast({
        title: "Failed to delete account",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteAccount = () => {
    deleteAccountMutation.mutate();
    setDeleteDialogOpen(false);
  };

  const handleSaveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const updates = {
      bio: formData.get('bio') as string,
      location: formData.get('location') as string,
      phone: formData.get('phone') as string,
      education: formData.get('education') as string,
      university: formData.get('university') as string,
      gpa: formData.get('gpa') as string,
      currentJob: formData.get('currentJob') as string,
      workExperience: formData.get('workExperience') as string,
      certifications: formData.get('certifications') as string,
      skills: formData.get('skills') as string,
    };

    updateProfileMutation.mutate(updates);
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
              <i className="fas fa-user mr-2"></i>Profile & Qualifications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Your Services</h2>
              <Dialog open={serviceDialogOpen} onOpenChange={setServiceDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="btn-primary">
                    <i className="fas fa-plus mr-2"></i>Add New Service
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Service</DialogTitle>
                  </DialogHeader>
                  <Form {...serviceForm}>
                    <form onSubmit={serviceForm.handleSubmit((data) => createServiceMutation.mutate(data))} className="space-y-4">
                      <FormField
                        control={serviceForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Service Title</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Professional Pool Cleaning" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={serviceForm.control}
                        name="categoryId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {serviceCategories?.map((category) => (
                                  <SelectItem key={category.id} value={category.id.toString()}>
                                    {category.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={serviceForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Describe your service..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={serviceForm.control}
                        name="startingPrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Starting Price ($)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={serviceForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input placeholder="City, State" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {/* Image Upload Section */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Service Images</label>
                        <div className="flex items-center space-x-4">
                          <ObjectUploader
                            maxNumberOfFiles={3}
                            onGetUploadParameters={handleServiceImageUpload}
                            onComplete={handleServiceImageComplete}
                            buttonClassName="btn-secondary"
                          >
                            <i className="fas fa-camera mr-2"></i>Upload Images
                          </ObjectUploader>
                          <span className="text-sm text-slate-500">
                            {serviceImageUrls.length}/3 images uploaded
                          </span>
                        </div>
                        {serviceImageUrls.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 mt-2">
                            {serviceImageUrls.map((url, index) => (
                              <div key={index} className="relative">
                                <img
                                  src={url}
                                  alt={`Service image ${index + 1}`}
                                  className="w-full h-16 object-cover rounded border"
                                />
                                <button
                                  type="button"
                                  onClick={() => setServiceImageUrls(prev => prev.filter((_, i) => i !== index))}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setServiceDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createServiceMutation.isPending}>
                          {createServiceMutation.isPending ? "Creating..." : "Create Service"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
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
                  <Button className="btn-primary" onClick={() => setServiceDialogOpen(true)}>
                    <i className="fas fa-plus mr-2"></i>Add Your First Service
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="products" className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Your Products</h2>
              <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="btn-emerald">
                    <i className="fas fa-plus mr-2"></i>List New Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>List New Product</DialogTitle>
                  </DialogHeader>
                  <Form {...productForm}>
                    <form onSubmit={productForm.handleSubmit((data) => createProductMutation.mutate(data))} className="space-y-4">
                      <FormField
                        control={productForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Product Title</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Barely Used iPhone 14" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={productForm.control}
                        name="categoryId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {productCategories?.map((category) => (
                                  <SelectItem key={category.id} value={category.id.toString()}>
                                    {category.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={productForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Describe your product..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={productForm.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price ($)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="299" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={productForm.control}
                        name="condition"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Condition</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select condition" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="New">New</SelectItem>
                                <SelectItem value="Like New">Like New</SelectItem>
                                <SelectItem value="Good">Good</SelectItem>
                                <SelectItem value="Fair">Fair</SelectItem>
                                <SelectItem value="Poor">Poor</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={productForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input placeholder="City, State" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Product Image Upload Section */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Product Images</label>
                        <div className="flex items-center space-x-4">
                          <ObjectUploader
                            maxNumberOfFiles={5}
                            onGetUploadParameters={handleProductImageUpload}
                            onComplete={handleProductImageComplete}
                            buttonClassName="btn-secondary"
                          >
                            <i className="fas fa-camera mr-2"></i>Upload Images
                          </ObjectUploader>
                          <span className="text-sm text-slate-500">
                            {productImageUrls.length}/5 images uploaded
                          </span>
                        </div>
                        {productImageUrls.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 mt-2">
                            {productImageUrls.map((url, index) => (
                              <div key={index} className="relative">
                                <img
                                  src={url}
                                  alt={`Product image ${index + 1}`}
                                  className="w-full h-16 object-cover rounded border"
                                />
                                <button
                                  type="button"
                                  onClick={() => setProductImageUrls(prev => prev.filter((_, i) => i !== index))}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setProductDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createProductMutation.isPending}>
                          {createProductMutation.isPending ? "Listing..." : "List Product"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
            
            {myProducts && myProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {myProducts.map((product) => (
                  <Card key={product.id} className="card-hover">
                    <div className="aspect-square rounded-t-lg overflow-hidden">
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                          <div className="text-center">
                            <i className="fas fa-camera text-2xl text-slate-400 mb-1"></i>
                            <p className="text-slate-500 text-xs">No image</p>
                          </div>
                        </div>
                      )}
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
                  
                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Bio</label>
                        <textarea
                          name="bio"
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
                            name="location"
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

                  {/* Qualifications Section */}
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <i className="fas fa-graduation-cap mr-2 text-blue-600"></i>
                        Qualifications & Experience
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Education Level</label>
                            <select
                              name="education"
                              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                              defaultValue={userStats?.education || ""}
                            >
                              <option value="">Select education level</option>
                              <option value="high-school">High School Diploma</option>
                              <option value="ged">GED</option>
                              <option value="associate">Associate Degree</option>
                              <option value="bachelor">Bachelor's Degree</option>
                              <option value="master">Master's Degree</option>
                              <option value="phd">PhD/Doctorate</option>
                              <option value="trade">Trade School/Certification</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">University/College</label>
                            <input
                              name="university"
                              type="text"
                              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                              placeholder="Name of institution"
                              defaultValue={userStats?.university || ""}
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">GPA (Optional)</label>
                            <input
                              name="gpa"
                              type="text"
                              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                              placeholder="e.g. 3.5, 3.5/4.0, or A average"
                              defaultValue={userStats?.gpa || ""}
                            />
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Current Job</label>
                            <input
                              name="currentJob"
                              type="text"
                              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                              placeholder="Current job title or profession"
                              defaultValue={userStats?.currentJob || ""}
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Work Experience</label>
                            <textarea
                              name="workExperience"
                              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                              rows={3}
                              placeholder="Previous jobs, years of experience (one per line)"
                              defaultValue={userStats?.workExperience?.join('\n') || ""}
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Certifications</label>
                            <textarea
                              name="certifications"
                              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                              rows={3}
                              placeholder="Professional certifications, licenses (one per line)"
                              defaultValue={userStats?.certifications?.join('\n') || ""}
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Skills</label>
                        <textarea
                          name="skills"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                          rows={3}
                          placeholder="Relevant skills (comma-separated, e.g. plumbing, electrical work, dog training)"
                          defaultValue={userStats?.skills?.join(', ') || ""}
                        />
                      </div>
                    </CardContent>
                  </Card>
                  
                  <div className="flex justify-between">
                    <Button 
                      type="button"
                      variant="destructive" 
                      onClick={() => setDeleteDialogOpen(true)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <i className="fas fa-trash mr-2"></i>Delete Account
                    </Button>
                    <Button type="submit" className="btn-primary" disabled={updateProfileMutation.isPending}>
                      <i className="fas fa-save mr-2"></i>
                      {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                  </form>
                </div>
              </CardContent>
            </Card>

            {/* Delete Account Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-red-600">Delete Account</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-red-50 rounded-lg">
                    <i className="fas fa-exclamation-triangle text-red-500 text-2xl"></i>
                    <div>
                      <h4 className="font-semibold text-red-800">This action cannot be undone</h4>
                      <p className="text-red-600 text-sm">All your data will be permanently deleted.</p>
                    </div>
                  </div>
                  
                  <div className="text-slate-700">
                    <p>Deleting your account will permanently remove:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                      <li>Your profile and personal information</li>
                      <li>All your service and product listings</li>
                      <li>All reviews you've given and received</li>
                      <li>All your messages and conversations</li>
                    </ul>
                  </div>
                  
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setDeleteDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={handleDeleteAccount}
                      disabled={deleteAccountMutation.isPending}
                    >
                      {deleteAccountMutation.isPending ? "Deleting..." : "Delete Account"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}