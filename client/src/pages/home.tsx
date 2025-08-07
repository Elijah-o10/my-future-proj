import Header from "../components/header";
import HeroSection from "../components/hero-section";
import ServiceCard from "../components/service-card";
import ProductCard from "../components/product-card";
import UserProfileCard from "../components/user-profile-card";
import Footer from "../components/footer";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { ServiceWithDetails, ProductWithDetails, ServiceCategory, ProductCategory } from "@shared/schema";

export default function Home() {
  const { data: services, isLoading: servicesLoading } = useQuery<ServiceWithDetails[]>({
    queryKey: ["/api/services"],
  });

  const { data: products, isLoading: productsLoading } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products"],
  });

  const { data: serviceCategories } = useQuery<ServiceCategory[]>({
    queryKey: ["/api/service-categories"],
  });

  const { data: productCategories } = useQuery<ProductCategory[]>({
    queryKey: ["/api/product-categories"],
  });

  const featuredServices = services?.slice(0, 3) || [];
  const featuredProducts = products?.slice(0, 4) || [];

  return (
    <div className="min-h-screen" style={{ background: 'hsl(0, 0%, 96%)' /* Light Gray Background */ }}>
      <Header />
      <HeroSection />
      
      {/* Services Section */}
      <section id="services" className="py-20" style={{ background: 'linear-gradient(135deg, hsl(207, 69%, 22%, 0.03) 0%, hsl(180, 58%, 51%, 0.03) 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold gradient-text mb-6">Popular Services</h2>
            <p className="text-xl text-slate-600">Trusted professionals ready to help with your needs</p>
          </div>

          {/* Service Categories */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
            {serviceCategories?.map((category) => (
              <Link key={category.id} href={`/services?categoryId=${category.id}`}>
                <div className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer text-center min-h-[100px] flex flex-col justify-center">
                  <i className={`${category.icon} text-3xl mb-2`} style={{ color: 'hsl(207, 69%, 22%)' /* Deep Blue */ }}></i>
                  <h3 className="font-medium text-slate-900 text-sm leading-tight">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>

          {/* Featured Service Providers */}
          <h3 className="text-2xl font-bold text-slate-900 mb-8">Featured Service Providers</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicesLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card-hover p-6">
                  <Skeleton className="w-full h-48 rounded-t-xl mb-4" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))
            ) : (
              featuredServices.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))
            )}
          </div>

          <div className="text-center mt-12">
            <Link href="/services">
              <button className="btn-secondary">View All Services</button>
            </Link>
          </div>
        </div>
      </section>

      {/* Marketplace Section */}
      <section id="marketplace" className="py-20" style={{ background: 'linear-gradient(135deg, hsl(180, 58%, 51%, 0.03) 0%, hsl(207, 69%, 22%, 0.03) 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold gradient-text mb-6">Marketplace</h2>
            <p className="text-xl text-slate-600">Discover great products from local businesses and community members</p>
          </div>

          {/* Product Categories */}
          <div className="flex flex-wrap justify-center gap-3 mb-12 px-4">
            <Link href="/marketplace">
              <button 
                className="px-4 py-2 rounded-full font-medium transition-colors" 
                style={{ 
                  backgroundColor: 'hsl(180, 58%, 90%)', 
                  color: 'hsl(180, 58%, 30%)',
                }}
                onMouseEnter={(e) => { const target = e.target as HTMLElement; target.style.backgroundColor = 'hsl(180, 58%, 85%)'; }} 
                onMouseLeave={(e) => { const target = e.target as HTMLElement; target.style.backgroundColor = 'hsl(180, 58%, 90%)'; }}
              >
                All Products
              </button>
            </Link>
            {productCategories?.slice(0, 5).map((category) => (
              <Link key={category.id} href={`/marketplace?categoryId=${category.id}`}>
                <button className="bg-slate-100 text-slate-700 px-4 py-2 rounded-full font-medium hover:bg-slate-200 transition-colors">
                  {category.name}
                </button>
              </Link>
            ))}
          </div>

          {/* Featured Products */}
          <h3 className="text-2xl font-bold text-slate-900 mb-8">Featured Products</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {productsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card-hover p-4">
                  <Skeleton className="w-full h-48 rounded-t-xl mb-4" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))
            ) : (
              featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>

          <div className="text-center mt-12">
            <Link href="/marketplace">
              <button className="bg-white hover:bg-slate-50 text-emerald-600 px-8 py-3 rounded-lg font-medium border border-emerald-600 transition-colors">
                View All Products
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* User Profile Showcase */}
      <section className="py-20 bg-gradient-to-r from-purple-50/30 to-emerald-50/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold gradient-text mb-6">Trusted Community Members</h2>
            <p className="text-xl text-slate-600">See reviews, ratings, and qualifications that build trust</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Mock user profile cards for demonstration */}
            {[1, 2, 3, 4].map((id) => (
              <UserProfileCard key={id} userId={id} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold gradient-text mb-6">How The Neighborhood Works</h2>
            <p className="text-xl text-slate-600">Your local community marketplace for trusted services and quality products</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-map-marker-alt text-2xl text-blue-600"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-4">1. Local Focus</h3>
              <p className="text-slate-600">The Neighborhood connects you with trusted service providers and sellers in your local area. From pool cleaning and house maintenance to unique products and essentials - find everything you need nearby.</p>
            </div>

            <div className="text-center">
              <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-shield-alt text-2xl text-emerald-600"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-4">2. Trust & Safety</h3>
              <p className="text-slate-600">Every user has a detailed profile with verified reviews, ratings, and qualifications. Our community-driven reputation system helps you make confident decisions based on real experiences.</p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-comments text-2xl text-purple-600"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-4">3. Direct Communication</h3>
              <p className="text-slate-600">Built-in messaging system lets you communicate directly with service providers and sellers. Discuss details, ask questions, and coordinate everything seamlessly within the platform.</p>
            </div>
          </div>

          <div className="mt-16 bg-slate-50 rounded-2xl p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Join Our Community</h3>
                <p className="text-slate-600 mb-6">Whether you're offering services, selling products, or looking for both - The Neighborhood makes it easy to connect with your local community.</p>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <i className="fas fa-check-circle text-emerald-500 mr-3"></i>
                    <span className="text-slate-700">Verified profiles and reviews</span>
                  </div>
                  <div className="flex items-center">
                    <i className="fas fa-check-circle text-emerald-500 mr-3"></i>
                    <span className="text-slate-700">Secure messaging and payments</span>
                  </div>
                  <div className="flex items-center">
                    <i className="fas fa-check-circle text-emerald-500 mr-3"></i>
                    <span className="text-slate-700">24/7 customer support</span>
                  </div>
                </div>
              </div>
              <div className="text-center lg:text-right">
                <Link href="/auth?tab=register">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors inline-flex items-center">
                    Get Started Today
                    <i className="fas fa-arrow-right ml-2"></i>
                  </button>
                </Link>
                <p className="text-sm text-slate-600 mt-3">Free to join • No monthly fees</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
