import Header from "../components/header";
import Footer from "../components/footer";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ServiceWithDetails, Review } from "@shared/schema";
import { useState } from "react";
import { MessagePreviewCard } from "@/components/message-button";

export default function ServiceDetail() {
  const [, params] = useRoute("/service/:id");
  const serviceId = parseInt(params?.id || "0");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const { data: service, isLoading } = useQuery<ServiceWithDetails>({
    queryKey: ["/api/services", serviceId],
    enabled: !!serviceId,
  });

  const { data: reviews } = useQuery<Review[]>({
    queryKey: ["/api/services", serviceId, "reviews"],
    enabled: !!serviceId,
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

  if (!service) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-emerald-50/20">
        <Header />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <i className="fas fa-exclamation-triangle text-4xl text-slate-400 mb-4"></i>
            <h2 className="text-2xl font-bold text-slate-700 mb-2">Service not found</h2>
            <p className="text-slate-600 mb-6">The service you're looking for doesn't exist or has been removed.</p>
            <Link href="/services">
              <Button className="btn-primary">Browse All Services</Button>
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
        {/* Breadcrumb */}
        <nav className="flex items-center text-sm text-slate-600 mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-purple-600 transition-colors">Home</Link>
          <i className="fas fa-chevron-right mx-2 text-slate-400"></i>
          <Link href="/services" className="hover:text-purple-600 transition-colors">Services</Link>
          <i className="fas fa-chevron-right mx-2 text-slate-400"></i>
          <span className="text-slate-900">{service.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            <div className="aspect-video rounded-xl overflow-hidden mb-4 bg-white shadow-sm border border-slate-200">
              {service.images && service.images.length > 0 ? (
                <img
                  src={service.images[selectedImageIndex]}
                  alt={service.title}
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
            {service.images && service.images.length > 1 && (
              <div className="flex space-x-2">
                {service.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      index === selectedImageIndex ? "border-purple-500" : "border-slate-200"
                    }`}
                  >
                    <img src={image} alt={`${service.title} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Service Details */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <i className={`${service.category?.icon} text-purple-600 text-xl`}></i>
              <Badge variant="secondary" className="text-purple-700 bg-purple-100">
                {service.category?.name}
              </Badge>
            </div>

            <h1 className="text-3xl font-bold text-slate-900 mb-4">{service.title}</h1>
            
            <div className="flex items-center space-x-6 mb-6">
              <div className="text-3xl font-bold text-emerald-600">
                From ${parseFloat(service.startingPrice).toFixed(0)}
              </div>
              {service.avgRating > 0 && (
                <div className="flex items-center">
                  <div className="flex text-amber-400 mr-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <i
                        key={i}
                        className={`fas fa-star ${i < Math.floor(service.avgRating) ? "" : "opacity-30"}`}
                      ></i>
                    ))}
                  </div>
                  <span className="text-slate-600">
                    {service.avgRating.toFixed(1)} ({service.reviewCount} reviews)
                  </span>
                </div>
              )}
            </div>

            <p className="text-slate-700 text-lg leading-relaxed mb-8">{service.description}</p>

            {/* Service Provider Info */}
            <Card className="mb-8 card-hover">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <i className="fas fa-user-check mr-2 text-purple-600"></i>
                  Service Provider
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Link href={`/profile/${service.user.id}`}>
                  <div className="flex items-center space-x-4 hover:bg-slate-50 rounded-lg p-4 -m-4 transition-colors">
                    <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center">
                      {service.user.profileImage ? (
                        <img
                          src={service.user.profileImage}
                          alt={`${service.user.firstName} ${service.user.lastName}`}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-lg font-medium">
                          {service.user.firstName?.charAt(0)?.toUpperCase()}{service.user.lastName?.charAt(0)?.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">
                        {service.user.firstName} {service.user.lastName}
                      </h3>
                      <div className="flex items-center text-sm text-slate-600 mt-1">
                        <i className="fas fa-map-marker-alt mr-1"></i>
                        {service.location}
                      </div>
                      <div className="flex items-center space-x-3 mt-2">
                        {service.user.isVerified && (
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
                                  i < Math.floor(parseFloat(service.user.rating || "0")) ? "" : "opacity-30"
                                }`}
                              ></i>
                            ))}
                          </div>
                          <span className="text-slate-600">
                            {parseFloat(service.user.rating || "0").toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>

            {/* Qualifications */}
            {service.qualifications && service.qualifications.length > 0 && (
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <i className="fas fa-certificate mr-2 text-purple-600"></i>
                    Qualifications & Certifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {service.qualifications.map((qualification, index) => (
                      <div key={index} className="flex items-center">
                        <i className="fas fa-check-circle text-emerald-500 mr-3"></i>
                        <span className="text-slate-700">{qualification}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Message Card */}
            <MessagePreviewCard
              recipientUser={{
                id: service.user.id,
                firstName: service.user.firstName || "",
                lastName: service.user.lastName || "",
                username: service.user.username,
                profileImage: service.user.profileImage || undefined,
                rating: service.user.rating || undefined,
                isVerified: service.user.isVerified || false,
              }}
              serviceId={service.id}
            />

            {/* Alternative Contact Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <Button 
                variant="outline"
                className="flex-1" 
                size="lg"
                onClick={() => {
                  const subject = `Inquiry about ${service.title}`;
                  const body = `Hi ${service.user.firstName},\n\nI'm interested in your service: ${service.title}\n\nPlease let me know your availability and provide a quote.\n\nThank you!`;
                  window.location.href = `mailto:${service.user.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                }}
              >
                <i className="fas fa-envelope mr-2"></i>
                Email Quote
              </Button>
              {service.user.phone && (
                <Button 
                  variant="outline" 
                  className="flex-1" 
                  size="lg"
                  onClick={() => {
                    window.location.href = `tel:${service.user.phone}`;
                  }}
                >
                  <i className="fas fa-phone mr-2"></i>
                  Call Now
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        {reviews && reviews.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-slate-900 mb-8">Customer Reviews</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reviews.slice(0, 6).map((review) => (
                <Card key={review.id} className="card-hover">
                  <CardContent className="pt-6">
                    <div className="flex items-center mb-4">
                      <div className="flex text-amber-400 mr-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <i
                            key={i}
                            className={`fas fa-star ${i < review.rating ? "" : "opacity-30"}`}
                          ></i>
                        ))}
                      </div>
                      <span className="text-sm text-slate-600">
                        {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="text-slate-700">{review.comment}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}