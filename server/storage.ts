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
import { eq, and, desc, sql, like, ilike } from "drizzle-orm";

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

export const storage = new DatabaseStorage();