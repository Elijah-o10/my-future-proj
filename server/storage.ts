import {
  users,
  services,
  products,
  reviews,
  serviceCategories,
  productCategories,
  type User,
  type InsertUser,
  type Service,
  type InsertService,
  type Product,
  type InsertProduct,
  type Review,
  type InsertReview,
  type ServiceCategory,
  type InsertServiceCategory,
  type ProductCategory,
  type InsertProductCategory,
  type ServiceWithDetails,
  type ProductWithDetails,
  type UserWithStats,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;
  
  // Service Categories
  getServiceCategories(): Promise<ServiceCategory[]>;
  createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory>;
  
  // Services
  getServices(filters?: { categoryId?: number; location?: string; search?: string }): Promise<ServiceWithDetails[]>;
  getService(id: number): Promise<ServiceWithDetails | undefined>;
  getServicesByUser(userId: number): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, updates: Partial<Service>): Promise<Service | undefined>;
  
  // Product Categories
  getProductCategories(): Promise<ProductCategory[]>;
  createProductCategory(category: InsertProductCategory): Promise<ProductCategory>;
  
  // Products
  getProducts(filters?: { categoryId?: number; condition?: string; search?: string }): Promise<ProductWithDetails[]>;
  getProduct(id: number): Promise<ProductWithDetails | undefined>;
  getProductsByUser(userId: number): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, updates: Partial<Product>): Promise<Product | undefined>;
  
  // Reviews
  getReviewsForUser(userId: number): Promise<Review[]>;
  getReviewsForService(serviceId: number): Promise<Review[]>;
  getReviewsForProduct(productId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  // User stats
  getUserWithStats(id: number): Promise<UserWithStats | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private services: Map<number, Service>;
  private products: Map<number, Product>;
  private reviews: Map<number, Review>;
  private serviceCategories: Map<number, ServiceCategory>;
  private productCategories: Map<number, ProductCategory>;
  private currentUserId: number;
  private currentServiceId: number;
  private currentProductId: number;
  private currentReviewId: number;
  private currentServiceCategoryId: number;
  private currentProductCategoryId: number;

  constructor() {
    this.users = new Map();
    this.services = new Map();
    this.products = new Map();
    this.reviews = new Map();
    this.serviceCategories = new Map();
    this.productCategories = new Map();
    this.currentUserId = 1;
    this.currentServiceId = 1;
    this.currentProductId = 1;
    this.currentReviewId = 1;
    this.currentServiceCategoryId = 1;
    this.currentProductCategoryId = 1;
    
    this.initializeData();
  }

  private initializeData() {
    // Initialize service categories
    const serviceCategs = [
      { name: "Pool Cleaning", icon: "fas fa-swimmer", description: "Professional pool maintenance and cleaning services" },
      { name: "Dog Walking", icon: "fas fa-dog", description: "Pet walking and sitting services" },
      { name: "House Cleaning", icon: "fas fa-home", description: "Residential cleaning services" },
      { name: "Gardening", icon: "fas fa-leaf", description: "Landscaping and garden maintenance" },
      { name: "Handyman", icon: "fas fa-tools", description: "General repairs and maintenance" },
      { name: "Car Detailing", icon: "fas fa-car", description: "Vehicle cleaning and detailing" },
    ];

    serviceCategs.forEach(categ => {
      const id = this.currentServiceCategoryId++;
      this.serviceCategories.set(id, { id, ...categ });
    });

    // Initialize product categories
    const productCategs = [
      { name: "Electronics", description: "Phones, computers, and gadgets" },
      { name: "Home & Garden", description: "Furniture, decor, and garden items" },
      { name: "Clothing", description: "Fashion and accessories" },
      { name: "Sports & Recreation", description: "Sports equipment and outdoor gear" },
      { name: "Books & Media", description: "Books, movies, and music" },
      { name: "Automotive", description: "Car parts and accessories" },
    ];

    productCategs.forEach(categ => {
      const id = this.currentProductCategoryId++;
      this.productCategories.set(id, { id, ...categ });
    });

    // Initialize sample users
    const sampleUsers = [
      {
        username: "mike_pools",
        email: "mike@poolpro.com",
        password: "hashed_password",
        firstName: "Mike",
        lastName: "Johnson",
        profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
        bio: "Professional pool cleaner with 10+ years experience. Licensed and insured.",
        location: "Miami, FL",
        phone: "(555) 123-4567",
        isServiceProvider: true,
        isVerified: true,
        rating: "4.8",
        reviewCount: 127,
      },
      {
        username: "sarah_walker",
        email: "sarah@dogwalks.com",
        password: "hashed_password",
        firstName: "Sarah",
        lastName: "Davis",
        profileImage: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
        bio: "Reliable dog walker and pet sitter. Your pets are in loving hands!",
        location: "Austin, TX",
        phone: "(555) 234-5678",
        isServiceProvider: true,
        isVerified: true,
        rating: "4.9",
        reviewCount: 89,
      },
      {
        username: "emma_clean",
        email: "emma@sparkleshine.com",
        password: "hashed_password",
        firstName: "Emma",
        lastName: "Wilson",
        profileImage: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
        bio: "Detail-oriented house cleaner with eco-friendly products. Your home will sparkle!",
        location: "Denver, CO",
        phone: "(555) 345-6789",
        isServiceProvider: true,
        isVerified: true,
        rating: "4.7",
        reviewCount: 156,
      },
      {
        username: "alex_seller",
        email: "alex@marketplace.com",
        password: "hashed_password",
        firstName: "Alex",
        lastName: "Chen",
        profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        bio: "Tech enthusiast selling quality electronics and gadgets.",
        location: "San Francisco, CA",
        phone: "(555) 456-7890",
        isServiceProvider: false,
        isVerified: true,
        rating: "4.6",
        reviewCount: 43,
      },
    ];

    sampleUsers.forEach(userData => {
      const id = this.currentUserId++;
      const user: User = {
        ...userData,
        id,
        joinedAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Random date within last year
      };
      this.users.set(id, user);
    });

    // Initialize sample services
    const sampleServices = [
      {
        userId: 1,
        categoryId: 1,
        title: "Professional Pool Cleaning & Maintenance",
        description: "Complete pool cleaning service including skimming, vacuuming, chemical balancing, and equipment inspection. Weekly, bi-weekly, or monthly service available.",
        startingPrice: "85.00",
        location: "Miami, FL",
        images: ["https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop"],
        qualifications: ["Licensed Pool Contractor", "Insured", "10+ Years Experience"],
        isActive: true,
      },
      {
        userId: 2,
        categoryId: 2,
        title: "Reliable Dog Walking & Pet Sitting",
        description: "Professional dog walking and pet sitting services. I'll treat your furry friends like family! Available for daily walks, overnight sitting, and pet care.",
        startingPrice: "25.00",
        location: "Austin, TX",
        images: ["https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800&h=600&fit=crop"],
        qualifications: ["Pet First Aid Certified", "Bonded & Insured", "Background Checked"],
        isActive: true,
      },
      {
        userId: 3,
        categoryId: 3,
        title: "Eco-Friendly House Cleaning",
        description: "Deep cleaning service using only eco-friendly, non-toxic products. Perfect for families with children and pets. Standard and deep cleaning options available.",
        startingPrice: "120.00",
        location: "Denver, CO",
        images: ["https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&h=600&fit=crop"],
        qualifications: ["Green Cleaning Certified", "Bonded & Insured", "5+ Years Experience"],
        isActive: true,
      },
    ];

    sampleServices.forEach(serviceData => {
      const id = this.currentServiceId++;
      const service: Service = {
        ...serviceData,
        id,
        createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000), // Random date within last 3 months
      };
      this.services.set(id, service);
    });

    // Initialize sample products
    const sampleProducts = [
      {
        userId: 4,
        categoryId: 1,
        title: "MacBook Pro 16-inch (2023)",
        description: "Excellent condition MacBook Pro with M2 chip, 16GB RAM, 512GB SSD. Perfect for professional work and creative projects. Includes original charger and box.",
        price: "1899.00",
        condition: "like-new",
        images: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&h=600&fit=crop"],
        location: "San Francisco, CA",
        isActive: true,
      },
      {
        userId: 4,
        categoryId: 1,
        title: "iPhone 14 Pro - Space Black",
        description: "Mint condition iPhone 14 Pro, 128GB. No scratches, always used with case and screen protector. Includes original packaging and accessories.",
        price: "849.00",
        condition: "like-new",
        images: ["https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=600&fit=crop"],
        location: "San Francisco, CA",
        isActive: true,
      },
      {
        userId: 1,
        categoryId: 2,
        title: "Vintage Teak Dining Table",
        description: "Beautiful mid-century modern teak dining table, seats 6-8 people. Some minor wear consistent with age, but very sturdy and functional.",
        price: "450.00",
        condition: "used",
        images: ["https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop"],
        location: "Miami, FL",
        isActive: true,
      },
      {
        userId: 2,
        categoryId: 4,
        title: "Professional Tennis Racket Set",
        description: "Wilson Pro Staff racket set with carrying case, extra strings, and grip tape. Great for intermediate to advanced players.",
        price: "180.00",
        condition: "used",
        images: ["https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800&h=600&fit=crop"],
        location: "Austin, TX",
        isActive: true,
      },
    ];

    sampleProducts.forEach(productData => {
      const id = this.currentProductId++;
      const product: Product = {
        ...productData,
        id,
        createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000), // Random date within last 2 months
      };
      this.products.set(id, product);
    });

    // Initialize sample reviews
    const sampleReviews = [
      {
        fromUserId: 4,
        toUserId: 1,
        serviceId: 1,
        productId: null,
        rating: 5,
        comment: "Mike did an amazing job cleaning our pool! Very professional and thorough. Highly recommend!",
      },
      {
        fromUserId: 1,
        toUserId: 2,
        serviceId: 2,
        productId: null,
        rating: 5,
        comment: "Sarah is fantastic with our dog Max. He's always excited to see her and comes back happy and tired.",
      },
      {
        fromUserId: 2,
        toUserId: 3,
        serviceId: 3,
        productId: null,
        rating: 4,
        comment: "Great cleaning service! House was spotless and smelled amazing. Will definitely book again.",
      },
      {
        fromUserId: 3,
        toUserId: 4,
        serviceId: null,
        productId: 1,
        rating: 5,
        comment: "MacBook was exactly as described. Fast shipping and great communication. Thanks Alex!",
      },
    ];

    sampleReviews.forEach(reviewData => {
      const id = this.currentReviewId++;
      const review: Review = {
        ...reviewData,
        id,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date within last month
      };
      this.reviews.set(id, review);
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      ...insertUser,
      id,
      rating: "0",
      reviewCount: 0,
      joinedAt: new Date(),
      location: insertUser.location || null,
      profileImage: insertUser.profileImage || null,
      bio: insertUser.bio || null,
      phone: insertUser.phone || null,
      isServiceProvider: insertUser.isServiceProvider || false,
      isVerified: insertUser.isVerified || false,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getServiceCategories(): Promise<ServiceCategory[]> {
    return Array.from(this.serviceCategories.values());
  }

  async createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory> {
    const id = this.currentServiceCategoryId++;
    const serviceCategory: ServiceCategory = { 
      id, 
      ...category,
      description: category.description || null
    };
    this.serviceCategories.set(id, serviceCategory);
    return serviceCategory;
  }

  async getServices(filters?: { categoryId?: number; location?: string; search?: string }): Promise<ServiceWithDetails[]> {
    let servicesList = Array.from(this.services.values());
    
    if (filters?.categoryId) {
      servicesList = servicesList.filter(s => s.categoryId === filters.categoryId);
    }
    
    if (filters?.location) {
      servicesList = servicesList.filter(s => s.location.toLowerCase().includes(filters.location!.toLowerCase()));
    }
    
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      servicesList = servicesList.filter(s => 
        s.title.toLowerCase().includes(searchTerm) ||
        s.description.toLowerCase().includes(searchTerm)
      );
    }

    return servicesList.map(service => this.enrichServiceWithDetails(service));
  }

  private enrichServiceWithDetails(service: Service): ServiceWithDetails {
    const user = this.users.get(service.userId)!;
    const category = this.serviceCategories.get(service.categoryId)!;
    const serviceReviews = Array.from(this.reviews.values()).filter(r => r.serviceId === service.id);
    const reviewCount = serviceReviews.length;
    const avgRating = reviewCount > 0 ? serviceReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : 0;
    
    return {
      ...service,
      user,
      category,
      reviewCount,
      avgRating,
    };
  }

  async getService(id: number): Promise<ServiceWithDetails | undefined> {
    const service = this.services.get(id);
    if (!service) return undefined;
    return this.enrichServiceWithDetails(service);
  }

  async getServicesByUser(userId: number): Promise<Service[]> {
    return Array.from(this.services.values()).filter(s => s.userId === userId);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = this.currentServiceId++;
    const service: Service = {
      ...insertService,
      id,
      createdAt: new Date(),
      images: insertService.images || null,
      qualifications: insertService.qualifications || null,
      isActive: insertService.isActive !== false,
    };
    this.services.set(id, service);
    return service;
  }

  async updateService(id: number, updates: Partial<Service>): Promise<Service | undefined> {
    const service = this.services.get(id);
    if (!service) return undefined;
    
    const updatedService = { ...service, ...updates };
    this.services.set(id, updatedService);
    return updatedService;
  }

  async getProductCategories(): Promise<ProductCategory[]> {
    return Array.from(this.productCategories.values());
  }

  async createProductCategory(category: InsertProductCategory): Promise<ProductCategory> {
    const id = this.currentProductCategoryId++;
    const productCategory: ProductCategory = { 
      id, 
      ...category,
      description: category.description || null
    };
    this.productCategories.set(id, productCategory);
    return productCategory;
  }

  async getProducts(filters?: { categoryId?: number; condition?: string; search?: string }): Promise<ProductWithDetails[]> {
    let productsList = Array.from(this.products.values());
    
    if (filters?.categoryId) {
      productsList = productsList.filter(p => p.categoryId === filters.categoryId);
    }
    
    if (filters?.condition) {
      productsList = productsList.filter(p => p.condition === filters.condition);
    }
    
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      productsList = productsList.filter(p => 
        p.title.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm)
      );
    }

    return productsList.map(product => this.enrichProductWithDetails(product));
  }

  private enrichProductWithDetails(product: Product): ProductWithDetails {
    const user = this.users.get(product.userId)!;
    const category = this.productCategories.get(product.categoryId)!;
    
    return {
      ...product,
      user,
      category,
    };
  }

  async getProduct(id: number): Promise<ProductWithDetails | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    return this.enrichProductWithDetails(product);
  }

  async getProductsByUser(userId: number): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => p.userId === userId);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = this.currentProductId++;
    const product: Product = {
      ...insertProduct,
      id,
      createdAt: new Date(),
      location: insertProduct.location || null,
      images: insertProduct.images || null,
      isActive: insertProduct.isActive !== false,
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: number, updates: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async getReviewsForUser(userId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(r => r.toUserId === userId);
  }

  async getReviewsForService(serviceId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(r => r.serviceId === serviceId);
  }

  async getReviewsForProduct(productId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(r => r.productId === productId);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = this.currentReviewId++;
    const review: Review = {
      ...insertReview,
      id,
      createdAt: new Date(),
      serviceId: insertReview.serviceId || null,
      productId: insertReview.productId || null,
      comment: insertReview.comment || null,
    };
    this.reviews.set(id, review);
    
    // Update user rating
    await this.updateUserRating(insertReview.toUserId);
    
    return review;
  }

  private async updateUserRating(userId: number): Promise<void> {
    const userReviews = await this.getReviewsForUser(userId);
    const user = this.users.get(userId);
    
    if (user && userReviews.length > 0) {
      const avgRating = userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length;
      await this.updateUser(userId, {
        rating: avgRating.toFixed(2),
        reviewCount: userReviews.length,
      });
    }
  }

  async getUserWithStats(id: number): Promise<UserWithStats | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const userServices = await this.getServicesByUser(id);
    const userProducts = await this.getProductsByUser(id);
    
    return {
      ...user,
      services: userServices,
      products: userProducts,
      totalServices: userServices.length,
      totalProducts: userProducts.length,
    };
  }
}

export const storage = new MemStorage();
