import Header from "../components/header";
import Footer from "../components/footer";
import ServiceCard from "../components/service-card";
import ProductCard from "../components/product-card";
import ReviewForm from "../components/review-form";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserWithStats, Review } from "@shared/schema";

export default function Profile() {
  const [, params] = useRoute("/profile/:id");
  const userId = parseInt(params?.id || "0");

  const { data: user, isLoading: userLoading } = useQuery<UserWithStats>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery<Review[]>({
    queryKey: ["/api/users", userId, "reviews"],
    enabled: !!userId,
  });

  if (userLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm p-8 border border-slate-200">
            <div className="flex items-center space-x-6 mb-6">
              <Skeleton className="w-24 h-24 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-8 w-64 mb-2" />
                <Skeleton className="h-4 w-32 mb-4" />
                <Skeleton className="h-6 w-48" />
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <i className="fas fa-user-slash text-4xl text-slate-400 mb-4"></i>
            <h2 className="text-2xl font-bold text-slate-700 mb-2">User not found</h2>
            <p className="text-slate-600">The user profile you're looking for doesn't exist.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const getConditionBadgeColor = (condition: string) => {
    switch (condition) {
      case "new": return "bg-green-100 text-green-800";
      case "like-new": return "bg-emerald-100 text-emerald-800";
      case "used": return "bg-blue-100 text-blue-800";
      case "handmade": return "bg-purple-100 text-purple-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-xl shadow-sm p-8 border border-slate-200 mb-8">
          <div className="flex items-center space-x-6 mb-6">
            <div className="w-24 h-24 rounded-full bg-slate-900 flex items-center justify-center">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={`${user.firstName} ${user.lastName}`}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-medium">
                  {user.firstName?.charAt(0)?.toUpperCase()}{user.lastName?.charAt(0)?.toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                {user.firstName} {user.lastName}
              </h1>
              {user.location && (
                <p className="text-slate-600 mb-4">
                  <i className="fas fa-map-marker-alt mr-2"></i>
                  {user.location}
                </p>
              )}
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <div className="flex text-amber-400 mr-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <i
                        key={i}
                        className={`fas fa-star ${i < Math.floor(parseFloat(user.rating || "0")) ? "" : "opacity-30"}`}
                      ></i>
                    ))}
                  </div>
                  <span className="text-slate-600">
                    {parseFloat(user.rating || "0").toFixed(1)} ({user.reviewCount} reviews)
                  </span>
                </div>
                {user.isVerified && (
                  <Badge className="bg-emerald-100 text-emerald-800">
                    <i className="fas fa-shield-alt mr-1"></i>
                    Verified
                  </Badge>
                )}
                {user.isServiceProvider && (
                  <Badge className="bg-blue-100 text-blue-800">
                    <i className="fas fa-tools mr-1"></i>
                    Service Provider
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {user.bio && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">About</h3>
              <p className="text-slate-600">{user.bio}</p>
            </div>
          )}

          {/* Qualifications Section */}
          {(user.education || user.university || user.currentJob || user.workExperience?.length || user.certifications?.length || user.skills?.length) && (
            <div className="mb-6 p-4 bg-slate-50 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center">
                <i className="fas fa-graduation-cap mr-2 text-blue-600"></i>
                Qualifications & Experience
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {user.education && (
                  <div>
                    <span className="font-medium text-slate-700">Education:</span>
                    <span className="text-slate-600 ml-2">{user.education}</span>
                  </div>
                )}
                {user.university && (
                  <div>
                    <span className="font-medium text-slate-700">Institution:</span>
                    <span className="text-slate-600 ml-2">{user.university}</span>
                  </div>
                )}
                {user.gpa && (
                  <div>
                    <span className="font-medium text-slate-700">GPA:</span>
                    <span className="text-slate-600 ml-2">{user.gpa}</span>
                  </div>
                )}
                {user.currentJob && (
                  <div>
                    <span className="font-medium text-slate-700">Current Job:</span>
                    <span className="text-slate-600 ml-2">{user.currentJob}</span>
                  </div>
                )}
                {user.workExperience && user.workExperience.length > 0 && (
                  <div className="md:col-span-2">
                    <span className="font-medium text-slate-700">Work Experience:</span>
                    <div className="text-slate-600 ml-2">
                      {user.workExperience.map((exp, idx) => (
                        <div key={idx}>• {exp}</div>
                      ))}
                    </div>
                  </div>
                )}
                {user.certifications && user.certifications.length > 0 && (
                  <div className="md:col-span-2">
                    <span className="font-medium text-slate-700">Certifications:</span>
                    <div className="text-slate-600 ml-2">
                      {user.certifications.map((cert, idx) => (
                        <div key={idx}>• {cert}</div>
                      ))}
                    </div>
                  </div>
                )}
                {user.skills && user.skills.length > 0 && (
                  <div className="md:col-span-2">
                    <span className="font-medium text-slate-700">Skills:</span>
                    <div className="text-slate-600 ml-2 flex flex-wrap gap-1">
                      {user.skills.map((skill, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-slate-900">{user.totalServices}</div>
              <div className="text-slate-600">Services</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{user.totalProducts}</div>
              <div className="text-slate-600">Products</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{user.reviewCount}</div>
              <div className="text-slate-600">Reviews</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="services" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="services">Services ({user.totalServices})</TabsTrigger>
            <TabsTrigger value="products">Products ({user.totalProducts})</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({user.reviewCount})</TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {user.services && user.services.length > 0 ? (
                user.services.map((service) => (
                  <ServiceCard key={service.id} service={{
                    ...service,
                    user,
                    category: { id: service.categoryId, name: "Service", icon: "fas fa-tools", description: "" },
                    reviewCount: 0,
                    avgRating: 0,
                  }} />
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <i className="fas fa-tools text-4xl text-slate-400 mb-4"></i>
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">No services yet</h3>
                  <p className="text-slate-600">This user hasn't listed any services.</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="products" className="mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {user.products && user.products.length > 0 ? (
                user.products.map((product) => (
                  <ProductCard key={product.id} product={{
                    ...product,
                    user,
                    category: { id: product.categoryId, name: "Product", description: "" },
                  }} />
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <i className="fas fa-shopping-bag text-4xl text-slate-400 mb-4"></i>
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">No products yet</h3>
                  <p className="text-slate-600">This user hasn't listed any products.</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <div className="space-y-6">
              {/* Review Form */}
              <ReviewForm 
                toUserId={userId}
                onSuccess={() => {
                  // Reviews will be refetched automatically by the form component
                }}
              />

              {/* Reviews List */}
              {reviewsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-lg p-6 border border-slate-200">
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                ))
              ) : reviews && reviews.length > 0 ? (
                reviews.map((review) => (
                  <div key={review.id} className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className="flex text-amber-400 mr-3">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <i
                              key={i}
                              className={`fas fa-star ${i < review.rating ? "" : "opacity-30"}`}
                            ></i>
                          ))}
                        </div>
                        <span className="text-sm text-slate-600">
                          {review.rating}/5 stars
                        </span>
                      </div>
                      <span className="text-sm text-slate-500">
                        {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="text-slate-700 leading-relaxed">{review.comment}</p>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <i className="fas fa-comment-alt text-4xl text-slate-400 mb-4"></i>
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">No reviews yet</h3>
                  <p className="text-slate-600">This user hasn't received any reviews yet.</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}
