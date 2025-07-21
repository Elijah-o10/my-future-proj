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
    const serviceCategory: ServiceCategory = { id, ...category };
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
    const productCategory: ProductCategory = { id, ...category };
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
