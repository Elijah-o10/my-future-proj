import Header from "../components/header";
import Footer from "../components/footer";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductWithDetails } from "@shared/schema";
import { useState } from "react";
import { MessagePreviewCard } from "@/components/message-button";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const productId = parseInt(params?.id || "0");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const { data: product, isLoading } = useQuery<ProductWithDetails>({
    queryKey: ["/api/products", productId],
    enabled: !!productId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-emerald-50/20">
        <Header />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <Skeleton className="w-full h-96 rounded-xl mb-4" />
              <div className="flex space-x-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="w-20 h-20 rounded-lg" />
                ))}
              </div>
            </div>
            <div>
              <Skeleton className="h-10 w-3/4 mb-4" />
              <Skeleton className="h-6 w-full mb-6" />
              <Skeleton className="h-32 w-full mb-6" />
              <Skeleton className="h-12 w-48" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-emerald-50/20">
        <Header />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <i className="fas fa-exclamation-triangle text-4xl text-slate-400 mb-4"></i>
            <h2 className="text-2xl font-bold text-slate-700 mb-2">Product not found</h2>
            <p className="text-slate-600 mb-6">The product you're looking for doesn't exist or has been removed.</p>
            <Link href="/marketplace">
              <Button className="btn-emerald">Browse All Products</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case "new": return "bg-green-100 text-green-800";
      case "like-new": return "bg-emerald-100 text-emerald-800";
      case "used": return "bg-blue-100 text-blue-800";
      case "handmade": return "bg-purple-100 text-purple-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const getConditionLabel = (condition: string) => {
    switch (condition) {
      case "new": return "New";
      case "like-new": return "Like New";
      case "used": return "Used";
      case "handmade": return "Handmade";
      default: return condition;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-emerald-50/20">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center text-sm text-slate-600 mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-emerald-600 transition-colors">Home</Link>
          <i className="fas fa-chevron-right mx-2 text-slate-400"></i>
          <Link href="/marketplace" className="hover:text-emerald-600 transition-colors">Marketplace</Link>
          <i className="fas fa-chevron-right mx-2 text-slate-400"></i>
          <span className="text-slate-900">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            <div className="aspect-square rounded-xl overflow-hidden mb-4 bg-white shadow-sm border border-slate-200">
              {product.images && product.images.length > 0 ? (
                <img
                  src={product.images[selectedImageIndex]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                  <div className="text-center">
                    <i className="fas fa-camera text-6xl text-slate-400 mb-4"></i>
                    <p className="text-slate-500 text-lg font-medium">No image uploaded</p>
                  </div>
                </div>
              )}
            </div>
            {product.images && product.images.length > 1 && (
              <div className="flex space-x-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      index === selectedImageIndex ? "border-emerald-500" : "border-slate-200"
                    }`}
                  >
                    <img src={image} alt={`${product.title} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Badge variant="secondary" className="text-emerald-700 bg-emerald-100">
                {product.category?.name}
              </Badge>
              <Badge className={getConditionColor(product.condition)}>
                {getConditionLabel(product.condition)}
              </Badge>
            </div>

            <h1 className="text-3xl font-bold text-slate-900 mb-4">{product.title}</h1>
            
            <div className="mb-6">
              <div className="text-4xl font-bold text-emerald-600 mb-2">
                ${parseFloat(product.price).toFixed(2)}
              </div>
              <div className="flex items-center text-slate-600">
                <i className="fas fa-map-marker-alt mr-2"></i>
                {product.location}
              </div>
            </div>

            <p className="text-slate-700 text-lg leading-relaxed mb-8">{product.description}</p>

            {/* Seller Info */}
            <Card className="mb-8 card-hover">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <i className="fas fa-store mr-2 text-emerald-600"></i>
                  Seller Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Link href={`/profile/${product.user.id}`}>
                  <div className="flex items-center space-x-4 hover:bg-slate-50 rounded-lg p-4 -m-4 transition-colors">
                    <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center">
                      {product.user.profileImage ? (
                        <img
                          src={product.user.profileImage}
                          alt={`${product.user.firstName} ${product.user.lastName}`}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-lg font-medium">
                          {product.user.firstName?.charAt(0)?.toUpperCase()}{product.user.lastName?.charAt(0)?.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">
                        {product.user.firstName} {product.user.lastName}
                      </h3>
                      <div className="flex items-center text-sm text-slate-600 mt-1">
                        <i className="fas fa-map-marker-alt mr-1"></i>
                        {product.user.location}
                      </div>
                      <div className="flex items-center space-x-3 mt-2">
                        {product.user.isVerified && (
                          <Badge className="bg-emerald-100 text-emerald-800 text-xs">
                            <i className="fas fa-shield-alt mr-1"></i>
                            Verified
                          </Badge>
                        )}
                        <div className="flex items-center text-sm">
                          <div className="flex text-amber-400 mr-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <i
                                key={i}
                                className={`fas fa-star text-xs ${
                                  i < Math.floor(parseFloat(product.user.rating || "0")) ? "" : "opacity-30"
                                }`}
                              ></i>
                            ))}
                          </div>
                          <span className="text-slate-600">
                            {parseFloat(product.user.rating || "0").toFixed(1)} ({product.user.reviewCount} reviews)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>

            {/* Product Details */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <i className="fas fa-info-circle mr-2 text-emerald-600"></i>
                  Product Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-slate-600">Category</span>
                    <p className="font-semibold text-slate-900">{product.category?.name}</p>
                  </div>
                  <div>
                    <span className="text-sm text-slate-600">Condition</span>
                    <p className="font-semibold text-slate-900">{getConditionLabel(product.condition)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-slate-600">Location</span>
                    <p className="font-semibold text-slate-900">{product.location}</p>
                  </div>
                  <div>
                    <span className="text-sm text-slate-600">Listed</span>
                    <p className="font-semibold text-slate-900">
                      {product.createdAt ? new Date(product.createdAt).toLocaleDateString() : "Recently"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Message Card */}
            <MessagePreviewCard
              recipientUser={{
                id: product.user.id,
                firstName: product.user.firstName || "",
                lastName: product.user.lastName || "",
                username: product.user.username,
                profileImage: product.user.profileImage || undefined,
                rating: product.user.rating || undefined,
                isVerified: product.user.isVerified || false,
              }}
              productId={product.id}
            />

            {/* Alternative Contact Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <Button 
                variant="outline"
                className="flex-1" 
                size="lg"
                onClick={() => {
                  const subject = `Inquiry about ${product.title}`;
                  const body = `Hi ${product.user.firstName},\n\nI'm interested in purchasing your product: ${product.title}\n\nIs it still available? Please let me know.\n\nThank you!`;
                  window.location.href = `mailto:${product.user.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                }}
              >
                <i className="fas fa-envelope mr-2"></i>
                Email Seller
              </Button>
              <Button 
                variant="outline" 
                className="flex-1" 
                size="lg"
                onClick={() => {
                  const text = `Check out this product: ${product.title} - $${product.price}`;
                  const url = window.location.href;
                  if (navigator.share) {
                    navigator.share({ title: product.title, text, url });
                  } else {
                    navigator.clipboard.writeText(`${text} - ${url}`);
                    // You could add a toast notification here
                  }
                }}
              >
                <i className="fas fa-share mr-2"></i>
                Share Product
              </Button>
            </div>

            {/* Safety Tips */}
            <Card className="mt-8 bg-amber-50 border-amber-200">
              <CardHeader>
                <CardTitle className="flex items-center text-lg text-amber-800">
                  <i className="fas fa-shield-alt mr-2"></i>
                  Safety Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="text-amber-700 text-sm">
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mt-0.5 mr-2 text-amber-600"></i>
                    Meet in a public place for transactions
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mt-0.5 mr-2 text-amber-600"></i>
                    Inspect the item before payment
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mt-0.5 mr-2 text-amber-600"></i>
                    Use secure payment methods
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}