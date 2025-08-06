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
import { db } from "./db";
import { eq, and, desc, sql, like, ilike, between, isNotNull } from "drizzle-orm";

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
  
  // Location-based queries
  getNearbyServices(latitude: number, longitude: number, radiusKm: number, filters?: { categoryId?: number; search?: string }): Promise<ServiceWithDetails[]>;
  getNearbyProducts(latitude: number, longitude: number, radiusKm: number, filters?: { categoryId?: number; condition?: string; search?: string }): Promise<ProductWithDetails[]>;
  getNearbyUsers(latitude: number, longitude: number, radiusKm: number, isServiceProvider?: boolean): Promise<User[]>;
  updateUserLocation(userId: number, latitude: number, longitude: number, location?: string): Promise<User | undefined>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize with sample data if database is empty
    this.initializeData().catch(console.error);
  }

  private async initializeData() {
    try {
      // Check if data already exists
      const existingCategories = await db.select().from(serviceCategories).limit(1);
      if (existingCategories.length > 0) {
        return; // Data already exists
      }

      // Initialize service categories
      const serviceCategs = [
        { name: "Pool Cleaning", icon: "fas fa-swimmer", description: "Professional pool maintenance and cleaning services" },
        { name: "Dog Walking", icon: "fas fa-dog", description: "Pet walking and sitting services" },
        { name: "House Cleaning", icon: "fas fa-home", description: "Residential cleaning services" },
        { name: "Gardening", icon: "fas fa-leaf", description: "Landscaping and garden maintenance" },
        { name: "Handyman", icon: "fas fa-tools", description: "General repairs and maintenance" },
        { name: "Car Detailing", icon: "fas fa-car", description: "Vehicle cleaning and detailing" },
      ];

      await db.insert(serviceCategories).values(serviceCategs);

      // Initialize product categories
      const productCategs = [
        { name: "Electronics", description: "Phones, computers, and gadgets" },
        { name: "Home & Garden", description: "Furniture, decor, and garden items" },
        { name: "Clothing", description: "Fashion and accessories" },
        { name: "Sports & Recreation", description: "Sports equipment and outdoor gear" },
        { name: "Books & Media", description: "Books, movies, and music" },
        { name: "Automotive", description: "Car parts and accessories" },
      ];

      await db.insert(productCategories).values(productCategs);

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

      const insertedUsers = await db.insert(users).values(sampleUsers).returning();

      // Initialize sample services
      const sampleServices = [
        {
          userId: insertedUsers[0].id,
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
          userId: insertedUsers[1].id,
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
          userId: insertedUsers[2].id,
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

      await db.insert(services).values(sampleServices);

      // Initialize sample products
      const sampleProducts = [
        {
          userId: insertedUsers[3].id,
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
          userId: insertedUsers[3].id,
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
          userId: insertedUsers[0].id,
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
          userId: insertedUsers[1].id,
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

      await db.insert(products).values(sampleProducts);

      // Initialize sample reviews
      const sampleReviews = [
        {
          fromUserId: insertedUsers[3].id,
          toUserId: insertedUsers[0].id,
          serviceId: 1,
          productId: null,
          rating: 5,
          comment: "Mike did an amazing job cleaning our pool! Very professional and thorough. Highly recommend!",
        },
        {
          fromUserId: insertedUsers[0].id,
          toUserId: insertedUsers[1].id,
          serviceId: 2,
          productId: null,
          rating: 5,
          comment: "Sarah is fantastic with our dog Max. He's always excited to see her and comes back happy and tired.",
        },
        {
          fromUserId: insertedUsers[1].id,
          toUserId: insertedUsers[2].id,
          serviceId: 3,
          productId: null,
          rating: 4,
          comment: "Great cleaning service! House was spotless and smelled amazing. Will definitely book again.",
        },
        {
          fromUserId: insertedUsers[2].id,
          toUserId: insertedUsers[3].id,
          serviceId: null,
          productId: 1,
          rating: 5,
          comment: "MacBook was exactly as described. Fast shipping and great communication. Thanks Alex!",
        },
      ];

      await db.insert(reviews).values(sampleReviews);

      console.log("Database initialized with sample data");
    } catch (error) {
      console.error("Error initializing database:", error);
    }
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values({
      ...insertUser,
      rating: "0",
      reviewCount: 0,
      joinedAt: new Date(),
    }).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  async getServiceCategories(): Promise<ServiceCategory[]> {
    return await db.select().from(serviceCategories).orderBy(serviceCategories.name);
  }

  async createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory> {
    const [serviceCategory] = await db.insert(serviceCategories).values(category).returning();
    return serviceCategory;
  }

  async getServices(filters?: { categoryId?: number; location?: string; search?: string }): Promise<ServiceWithDetails[]> {
    let query = db
      .select({
        id: services.id,
        title: services.title,
        description: services.description,
        location: services.location,
        categoryId: services.categoryId,
        userId: services.userId,
        startingPrice: services.startingPrice,
        images: services.images,
        qualifications: services.qualifications,
        isActive: services.isActive,
        createdAt: services.createdAt,
        user: {
          id: users.id,
          username: users.username,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImage: users.profileImage,
          bio: users.bio,
          location: users.location,
          phone: users.phone,
          isServiceProvider: users.isServiceProvider,
          isVerified: users.isVerified,
          rating: users.rating,
          reviewCount: users.reviewCount,
          joinedAt: users.joinedAt,
        },
        category: {
          id: serviceCategories.id,
          name: serviceCategories.name,
          description: serviceCategories.description,
          icon: serviceCategories.icon,
        },
        avgRating: sql<number>`COALESCE(AVG(CAST(${reviews.rating} AS FLOAT)), 0)`.as('avgRating'),
        reviewCount: sql<number>`COUNT(${reviews.id})`.as('reviewCount'),
      })
      .from(services)
      .leftJoin(users, eq(services.userId, users.id))
      .leftJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
      .leftJoin(reviews, and(eq(reviews.toUserId, users.id), eq(reviews.serviceId, services.id)))
      .where(eq(services.isActive, true))
      .groupBy(services.id, users.id, serviceCategories.id);

    if (filters?.categoryId) {
      query = query.where(eq(services.categoryId, filters.categoryId));
    }
    
    if (filters?.location) {
      query = query.where(ilike(services.location, `%${filters.location}%`));
    }
    
    if (filters?.search) {
      query = query.where(ilike(services.title, `%${filters.search}%`));
    }

    const results = await query;
    
    return results.map(row => ({
      ...row,
      avgRating: Number(row.avgRating) || 0,
      reviewCount: Number(row.reviewCount) || 0,
    })) as ServiceWithDetails[];
  }

  async getService(id: number): Promise<ServiceWithDetails | undefined> {
    const result = await db
      .select({
        id: services.id,
        title: services.title,
        description: services.description,
        location: services.location,
        categoryId: services.categoryId,
        userId: services.userId,
        startingPrice: services.startingPrice,
        images: services.images,
        qualifications: services.qualifications,
        isActive: services.isActive,
        createdAt: services.createdAt,
        user: {
          id: users.id,
          username: users.username,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImage: users.profileImage,
          bio: users.bio,
          location: users.location,
          phone: users.phone,
          isServiceProvider: users.isServiceProvider,
          isVerified: users.isVerified,
          rating: users.rating,
          reviewCount: users.reviewCount,
          joinedAt: users.joinedAt,
        },
        category: {
          id: serviceCategories.id,
          name: serviceCategories.name,
          description: serviceCategories.description,
          icon: serviceCategories.icon,
        },
        avgRating: sql<number>`COALESCE(AVG(CAST(${reviews.rating} AS FLOAT)), 0)`.as('avgRating'),
        reviewCount: sql<number>`COUNT(${reviews.id})`.as('reviewCount'),
      })
      .from(services)
      .leftJoin(users, eq(services.userId, users.id))
      .leftJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
      .leftJoin(reviews, and(eq(reviews.toUserId, users.id), eq(reviews.serviceId, services.id)))
      .where(eq(services.id, id))
      .groupBy(services.id, users.id, serviceCategories.id)
      .limit(1);

    if (result.length === 0) return undefined;

    const row = result[0];
    return {
      ...row,
      avgRating: Number(row.avgRating) || 0,
      reviewCount: Number(row.reviewCount) || 0,
    } as ServiceWithDetails;
  }

  async getServicesByUser(userId: number): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.userId, userId));
  }

  async createService(insertService: InsertService): Promise<Service> {
    const [service] = await db.insert(services).values({
      ...insertService,
      createdAt: new Date(),
    }).returning();
    return service;
  }

  async updateService(id: number, updates: Partial<Service>): Promise<Service | undefined> {
    const [service] = await db.update(services).set(updates).where(eq(services.id, id)).returning();
    return service || undefined;
  }

  async getProductCategories(): Promise<ProductCategory[]> {
    return await db.select().from(productCategories).orderBy(productCategories.name);
  }

  async createProductCategory(category: InsertProductCategory): Promise<ProductCategory> {
    const [productCategory] = await db.insert(productCategories).values(category).returning();
    return productCategory;
  }

  async getProducts(filters?: { categoryId?: number; condition?: string; search?: string }): Promise<ProductWithDetails[]> {
    let query = db
      .select({
        id: products.id,
        title: products.title,
        description: products.description,
        location: products.location,
        categoryId: products.categoryId,
        userId: products.userId,
        images: products.images,
        isActive: products.isActive,
        createdAt: products.createdAt,
        condition: products.condition,
        price: products.price,
        user: {
          id: users.id,
          username: users.username,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImage: users.profileImage,
          bio: users.bio,
          location: users.location,
          phone: users.phone,
          isServiceProvider: users.isServiceProvider,
          isVerified: users.isVerified,
          rating: users.rating,
          reviewCount: users.reviewCount,
          joinedAt: users.joinedAt,
        },
        category: {
          id: productCategories.id,
          name: productCategories.name,
          description: productCategories.description,
        },
      })
      .from(products)
      .leftJoin(users, eq(products.userId, users.id))
      .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
      .where(eq(products.isActive, true));

    if (filters?.categoryId) {
      query = query.where(eq(products.categoryId, filters.categoryId));
    }
    
    if (filters?.condition) {
      query = query.where(eq(products.condition, filters.condition));
    }
    
    if (filters?.search) {
      query = query.where(ilike(products.title, `%${filters.search}%`));
    }

    return await query as ProductWithDetails[];
  }

  async getProduct(id: number): Promise<ProductWithDetails | undefined> {
    const result = await db
      .select({
        id: products.id,
        title: products.title,
        description: products.description,
        location: products.location,
        categoryId: products.categoryId,
        userId: products.userId,
        images: products.images,
        isActive: products.isActive,
        createdAt: products.createdAt,
        condition: products.condition,
        price: products.price,
        user: {
          id: users.id,
          username: users.username,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImage: users.profileImage,
          bio: users.bio,
          location: users.location,
          phone: users.phone,
          isServiceProvider: users.isServiceProvider,
          isVerified: users.isVerified,
          rating: users.rating,
          reviewCount: users.reviewCount,
          joinedAt: users.joinedAt,
        },
        category: {
          id: productCategories.id,
          name: productCategories.name,
          description: productCategories.description,
        },
      })
      .from(products)
      .leftJoin(users, eq(products.userId, users.id))
      .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
      .where(eq(products.id, id))
      .limit(1);

    return result[0] as ProductWithDetails || undefined;
  }

  async getProductsByUser(userId: number): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.userId, userId));
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values({
      ...insertProduct,
      createdAt: new Date(),
    }).returning();
    return product;
  }

  async updateProduct(id: number, updates: Partial<Product>): Promise<Product | undefined> {
    const [product] = await db.update(products).set(updates).where(eq(products.id, id)).returning();
    return product || undefined;
  }

  async getReviewsForUser(userId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.toUserId, userId)).orderBy(desc(reviews.createdAt));
  }

  async getReviewsForService(serviceId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.serviceId, serviceId)).orderBy(desc(reviews.createdAt));
  }

  async getReviewsForProduct(productId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.productId, productId)).orderBy(desc(reviews.createdAt));
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values({
      ...insertReview,
      createdAt: new Date(),
    }).returning();
    
    // Update user rating
    await this.updateUserRating(insertReview.toUserId);
    
    return review;
  }

  private async updateUserRating(userId: number): Promise<void> {
    const reviewStats = await db
      .select({
        avgRating: sql<string>`AVG(CAST(${reviews.rating} AS FLOAT))`.as('avgRating'),
        count: sql<number>`COUNT(*)`.as('count'),
      })
      .from(reviews)
      .where(eq(reviews.toUserId, userId));

    if (reviewStats.length > 0 && reviewStats[0].count > 0) {
      await db
        .update(users)
        .set({
          rating: Number(reviewStats[0].avgRating).toFixed(1),
          reviewCount: reviewStats[0].count,
        })
        .where(eq(users.id, userId));
    }
  }

  async getUserWithStats(id: number): Promise<UserWithStats | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    if (!user) return undefined;

    const serviceCount = await db.select({ count: sql<number>`COUNT(*)` }).from(services).where(eq(services.userId, id));
    const productCount = await db.select({ count: sql<number>`COUNT(*)` }).from(products).where(eq(products.userId, id));

    return {
      ...user,
      serviceCount: serviceCount[0]?.count || 0,
      productCount: productCount[0]?.count || 0,
    } as UserWithStats;
  }
}

// Use MemStorage for reliable demo functionality
export class MemStorage implements IStorage {
  private users: User[] = [];
  private services: Service[] = [];
  private products: Product[] = [];
  private reviews: Review[] = [];
  private serviceCategories: ServiceCategory[] = [];
  private productCategories: ProductCategory[] = [];
  
  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize service categories
    this.serviceCategories = [
      { id: 1, name: "Pool Cleaning", icon: "fas fa-swimmer", description: "Professional pool maintenance and cleaning services" },
      { id: 2, name: "Dog Walking", icon: "fas fa-dog", description: "Reliable pet care and exercise services" },
      { id: 3, name: "House Cleaning", icon: "fas fa-home", description: "Residential cleaning and maintenance" },
      { id: 4, name: "Landscaping", icon: "fas fa-leaf", description: "Garden design, lawn care, and maintenance" },
      { id: 5, name: "Handyman", icon: "fas fa-tools", description: "General repairs and home improvement" },
      { id: 6, name: "Car Detailing", icon: "fas fa-car", description: "Professional automotive cleaning and detailing" },
    ];

    // Initialize product categories
    this.productCategories = [
      { id: 1, name: "Electronics", description: "Computers, phones, gadgets, and electronic devices" },
      { id: 2, name: "Home & Garden", description: "Furniture, appliances, and home improvement items" },
      { id: 3, name: "Sports & Recreation", description: "Exercise equipment, outdoor gear, and sporting goods" },
      { id: 4, name: "Fashion & Beauty", description: "Clothing, accessories, and personal care items" },
      { id: 5, name: "Books & Media", description: "Books, movies, music, and educational materials" },
      { id: 6, name: "Automotive", description: "Car parts, accessories, and automotive tools" },
    ];

    // Initialize users
    this.users = [
      {
        id: 1,
        username: "mike_pools",
        email: "mike@poolcare.com",
        password: "hashedpassword1",
        firstName: "Mike",
        lastName: "Johnson",
        profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
        bio: "Professional pool technician with 8+ years of experience. Certified in pool chemistry and equipment maintenance.",
        location: "Miami, FL",
        phone: "(305) 555-0123",
        isServiceProvider: true,
        isVerified: true,
        rating: "4.8",
        reviewCount: 47,
        joinedAt: new Date("2023-01-15"),
      },
      {
        id: 2,
        username: "sarah_walker",
        email: "sarah@dogwalk.com",
        password: "hashedpassword2",
        firstName: "Sarah",
        lastName: "Wilson",
        profileImage: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
        bio: "Loving dog walker and pet sitter. Bonded and insured with flexible scheduling options.",
        location: "Austin, TX",
        phone: "(512) 555-0124",
        isServiceProvider: true,
        isVerified: true,
        rating: "4.9",
        reviewCount: 32,
        joinedAt: new Date("2023-02-20"),
      },
      {
        id: 3,
        username: "emma_clean",
        email: "emma@cleanhouse.com",
        password: "hashedpassword3",
        firstName: "Emma",
        lastName: "Davis",
        profileImage: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
        bio: "Eco-friendly house cleaning specialist. Using only non-toxic, environmentally safe products.",
        location: "Seattle, WA",
        phone: "(206) 555-0125",
        isServiceProvider: true,
        isVerified: true,
        rating: "4.7",
        reviewCount: 28,
        joinedAt: new Date("2023-03-10"),
      },
      {
        id: 4,
        username: "alex_seller",
        email: "alex@marketplace.com",
        password: "hashedpassword4",
        firstName: "Alex",
        lastName: "Chen",
        profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        bio: "Tech enthusiast selling quality electronics and gadgets. All items tested and verified.",
        location: "San Francisco, CA",
        phone: "(415) 555-0126",
        isServiceProvider: false,
        isVerified: true,
        rating: "4.6",
        reviewCount: 15,
        joinedAt: new Date("2023-04-05"),
      },
    ];

    // Initialize services
    this.services = [
      {
        id: 1,
        title: "Professional Pool Cleaning & Maintenance",
        description: "Complete pool cleaning service including skimming, vacuuming, chemical balancing, and equipment inspection. Weekly, bi-weekly, or monthly service options available.",
        location: "Miami, FL",
        categoryId: 1,
        userId: 1,
        startingPrice: "75.00",
        images: ["https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=400&fit=crop"],
        qualifications: ["Certified Pool Operator", "8+ Years Experience", "Licensed & Insured"],
        isActive: true,
        createdAt: new Date("2023-05-01"),
      },
      {
        id: 2,
        title: "Daily Dog Walking & Pet Care",
        description: "Reliable dog walking services with flexible scheduling. Perfect for busy professionals who want the best care for their furry friends.",
        location: "Austin, TX",
        categoryId: 2,
        userId: 2,
        startingPrice: "25.00",
        images: ["https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&h=400&fit=crop"],
        qualifications: ["Pet First Aid Certified", "Bonded & Insured", "5+ Years Experience"],
        isActive: true,
        createdAt: new Date("2023-05-15"),
      },
      {
        id: 3,
        title: "Eco-Friendly House Cleaning",
        description: "Deep cleaning services using only environmentally safe, non-toxic products. Perfect for families with children and pets.",
        location: "Seattle, WA",
        categoryId: 3,
        userId: 3,
        startingPrice: "120.00",
        images: ["https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&h=400&fit=crop"],
        qualifications: ["Green Cleaning Certified", "Background Checked", "Eco-Friendly Products"],
        isActive: true,
        createdAt: new Date("2023-06-01"),
      },
    ];

    // Initialize products
    this.products = [
      {
        id: 1,
        title: "MacBook Pro 16-inch (2023)",
        description: "Excellent condition MacBook Pro with M2 Max chip, 32GB RAM, 1TB SSD. Perfect for professionals and creators. Includes original charger and box.",
        location: "San Francisco, CA",
        categoryId: 1,
        userId: 4,
        condition: "like-new",
        price: "2299.00",
        images: ["https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&h=600&fit=crop"],
        isActive: true,
        createdAt: new Date("2023-06-15"),
      },
      {
        id: 2,
        title: "Vintage Leather Sofa",
        description: "Beautiful brown leather sofa in excellent condition. Classic design that fits any living room. Minor wear consistent with age.",
        location: "Austin, TX",
        categoryId: 2,
        userId: 2,
        condition: "used",
        price: "450.00",
        images: ["https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop"],
        isActive: true,
        createdAt: new Date("2023-07-01"),
      },
    ];
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.find(u => u.id === id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return this.users.find(u => u.email === email);
  }

  async createUser(user: InsertUser): Promise<User> {
    const newUser: User = {
      ...user,
      id: this.users.length + 1,
      joinedAt: new Date(),
      rating: "0.0",
      reviewCount: 0,
    };
    this.users.push(newUser);
    return newUser;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return undefined;
    this.users[index] = { ...this.users[index], ...updates };
    return this.users[index];
  }

  async getUserWithStats(id: number): Promise<UserWithStats | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;
    
    const serviceCount = this.services.filter(s => s.userId === id).length;
    const productCount = this.products.filter(p => p.userId === id).length;
    
    return {
      ...user,
      serviceCount,
      productCount,
    } as UserWithStats;
  }

  // Service category methods
  async getServiceCategories(): Promise<ServiceCategory[]> {
    return this.serviceCategories;
  }

  async createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory> {
    const newCategory: ServiceCategory = {
      ...category,
      id: this.serviceCategories.length + 1,
    };
    this.serviceCategories.push(newCategory);
    return newCategory;
  }

  // Service methods
  async getServices(filters?: { categoryId?: number; location?: string; search?: string }): Promise<ServiceWithDetails[]> {
    let filteredServices = this.services.filter(s => s.isActive);
    
    if (filters?.categoryId) {
      filteredServices = filteredServices.filter(s => s.categoryId === filters.categoryId);
    }
    
    if (filters?.location) {
      filteredServices = filteredServices.filter(s => 
        s.location.toLowerCase().includes(filters.location!.toLowerCase())
      );
    }
    
    if (filters?.search) {
      filteredServices = filteredServices.filter(s => 
        s.title.toLowerCase().includes(filters.search!.toLowerCase()) ||
        s.description.toLowerCase().includes(filters.search!.toLowerCase())
      );
    }

    return filteredServices.map(service => {
      const user = this.users.find(u => u.id === service.userId)!;
      const category = this.serviceCategories.find(c => c.id === service.categoryId)!;
      const serviceReviews = this.reviews.filter(r => r.serviceId === service.id);
      const avgRating = serviceReviews.length > 0 
        ? serviceReviews.reduce((sum, r) => sum + r.rating, 0) / serviceReviews.length 
        : 0;

      return {
        ...service,
        user,
        category,
        avgRating,
        reviewCount: serviceReviews.length,
      };
    });
  }

  async getService(id: number): Promise<ServiceWithDetails | undefined> {
    const service = this.services.find(s => s.id === id);
    if (!service) return undefined;

    const user = this.users.find(u => u.id === service.userId)!;
    const category = this.serviceCategories.find(c => c.id === service.categoryId)!;
    const serviceReviews = this.reviews.filter(r => r.serviceId === service.id);
    const avgRating = serviceReviews.length > 0 
      ? serviceReviews.reduce((sum, r) => sum + r.rating, 0) / serviceReviews.length 
      : 0;

    return {
      ...service,
      user,
      category,
      avgRating,
      reviewCount: serviceReviews.length,
    };
  }

  async getServicesByUser(userId: number): Promise<Service[]> {
    return this.services.filter(s => s.userId === userId);
  }

  async createService(service: InsertService): Promise<Service> {
    const newService: Service = {
      ...service,
      id: this.services.length + 1,
      createdAt: new Date(),
    };
    this.services.push(newService);
    return newService;
  }

  async updateService(id: number, updates: Partial<Service>): Promise<Service | undefined> {
    const index = this.services.findIndex(s => s.id === id);
    if (index === -1) return undefined;
    this.services[index] = { ...this.services[index], ...updates };
    return this.services[index];
  }

  // Product category methods
  async getProductCategories(): Promise<ProductCategory[]> {
    return this.productCategories;
  }

  async createProductCategory(category: InsertProductCategory): Promise<ProductCategory> {
    const newCategory: ProductCategory = {
      ...category,
      id: this.productCategories.length + 1,
    };
    this.productCategories.push(newCategory);
    return newCategory;
  }

  // Product methods
  async getProducts(filters?: { categoryId?: number; condition?: string; search?: string }): Promise<ProductWithDetails[]> {
    let filteredProducts = this.products.filter(p => p.isActive);
    
    if (filters?.categoryId) {
      filteredProducts = filteredProducts.filter(p => p.categoryId === filters.categoryId);
    }
    
    if (filters?.condition) {
      filteredProducts = filteredProducts.filter(p => p.condition === filters.condition);
    }
    
    if (filters?.search) {
      filteredProducts = filteredProducts.filter(p => 
        p.title.toLowerCase().includes(filters.search!.toLowerCase()) ||
        p.description.toLowerCase().includes(filters.search!.toLowerCase())
      );
    }

    return filteredProducts.map(product => {
      const user = this.users.find(u => u.id === product.userId)!;
      const category = this.productCategories.find(c => c.id === product.categoryId)!;

      return {
        ...product,
        user,
        category,
      };
    });
  }

  async getProduct(id: number): Promise<ProductWithDetails | undefined> {
    const product = this.products.find(p => p.id === id);
    if (!product) return undefined;

    const user = this.users.find(u => u.id === product.userId)!;
    const category = this.productCategories.find(c => c.id === product.categoryId)!;

    return {
      ...product,
      user,
      category,
    };
  }

  async getProductsByUser(userId: number): Promise<Product[]> {
    return this.products.filter(p => p.userId === userId);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const newProduct: Product = {
      ...product,
      id: this.products.length + 1,
      createdAt: new Date(),
    };
    this.products.push(newProduct);
    return newProduct;
  }

  async updateProduct(id: number, updates: Partial<Product>): Promise<Product | undefined> {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return undefined;
    this.products[index] = { ...this.products[index], ...updates };
    return this.products[index];
  }

  // Review methods
  async getReviewsForUser(userId: number): Promise<Review[]> {
    return this.reviews.filter(r => r.toUserId === userId);
  }

  async getReviewsForService(serviceId: number): Promise<Review[]> {
    return this.reviews.filter(r => r.serviceId === serviceId);
  }

  async getReviewsForProduct(productId: number): Promise<Review[]> {
    return this.reviews.filter(r => r.productId === productId);
  }

  async createReview(review: InsertReview): Promise<Review> {
    const newReview: Review = {
      ...review,
      id: this.reviews.length + 1,
      createdAt: new Date(),
    };
    this.reviews.push(newReview);
    return newReview;
  }
}

export const storage = new MemStorage();