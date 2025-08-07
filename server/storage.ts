import {
  users,
  services,
  products,
  reviews,
  conversations,
  messages,
  helpMessages,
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
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type HelpMessage,
  type InsertHelpMessage,
  type ServiceCategory,
  type InsertServiceCategory,
  type ProductCategory,
  type InsertProductCategory,
  type ServiceWithDetails,
  type ProductWithDetails,
  type UserWithStats,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, like, ilike, between, isNotNull, or, asc, ne } from "drizzle-orm";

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
  
  // Messaging
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversation(user1Id: number, user2Id: number, productId?: number, serviceId?: number): Promise<Conversation | undefined>;
  getUserConversations(userId: number): Promise<(Conversation & { otherUser: User; lastMessage?: Message })[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  getConversationMessages(conversationId: number): Promise<(Message & { fromUser: User })[]>;
  markMessagesAsRead(conversationId: number, userId: number): Promise<void>;
  
  // Help Messages
  createHelpMessage(helpMessage: InsertHelpMessage): Promise<HelpMessage>;
  getHelpMessages(filters?: { isRead?: boolean; messageType?: string }): Promise<HelpMessage[]>;
  markHelpMessageAsRead(id: number): Promise<void>;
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

      // Sample users with location data
      const sampleUsers = [
        {
          username: "mike_pools",
          email: "mike@poolcleaning.com",
          password: "hashed_password",
          firstName: "Mike",
          lastName: "Johnson",
          profileImage: null,
          bio: "Professional pool cleaning specialist with 8+ years of experience. Licensed and insured.",
          location: "Miami, FL",
          latitude: 25.7617,
          longitude: -80.1918,
          phone: "(305) 555-0123",
          isServiceProvider: true,
          isVerified: true,
        },
        {
          username: "sarah_walker",
          email: "sarah@walkingservices.com",
          password: "hashed_password",
          firstName: "Sarah",
          lastName: "Martinez",
          profileImage: null,
          bio: "Certified dog walker and pet sitter. Your furry friends are in good hands!",
          location: "Austin, TX",
          latitude: 30.2672,
          longitude: -97.7431,
          phone: "(512) 555-0156",
          isServiceProvider: true,
          isVerified: true,
        },
        {
          username: "emma_clean",
          email: "emma@cleaningpro.com",
          password: "hashed_password",
          firstName: "Emma",
          lastName: "Wilson",
          profileImage: null,
          bio: "Professional house cleaning with eco-friendly products. Reliable and thorough service.",
          location: "Seattle, WA",
          latitude: 47.6062,
          longitude: -122.3321,
          phone: "(206) 555-0189",
          isServiceProvider: true,
          isVerified: true,
        },
        {
          username: "alex_seller",
          email: "alex@marketplace.com",
          password: "hashed_password",
          firstName: "Alex",
          lastName: "Chen",
          profileImage: null,
          bio: "Tech enthusiast selling quality electronics and gadgets.",
          location: "San Francisco, CA",
          latitude: 37.7749,
          longitude: -122.4194,
          phone: "(415) 555-0234",
          isServiceProvider: false,
          isVerified: true,
        }
      ];

      // Insert users
      const insertedUsers = await db.insert(users).values(sampleUsers).returning();

      // Sample service categories
      const sampleServiceCategories = [
        { name: "Pool Cleaning", icon: "fas fa-swimming-pool", description: "Pool maintenance and cleaning services" },
        { name: "Pet Care", icon: "fas fa-paw", description: "Dog walking, pet sitting, and grooming" },
        { name: "House Cleaning", icon: "fas fa-home", description: "Residential cleaning and maintenance" },
        { name: "Landscaping", icon: "fas fa-leaf", description: "Lawn care and garden maintenance" },
        { name: "Handyman", icon: "fas fa-tools", description: "General repairs and maintenance" },
        { name: "Personal Training", icon: "fas fa-dumbbell", description: "Fitness coaching and training" }
      ];

      await db.insert(serviceCategories).values(sampleServiceCategories);

      // Sample product categories
      const sampleProductCategories = [
        { name: "Electronics", description: "Tech gadgets, phones, computers, and gaming" },
        { name: "Furniture", description: "Chairs, tables, sofas, and home furnishings" },
        { name: "Appliances", description: "Kitchen and household appliances" },
        { name: "Clothing", description: "Fashion, shoes, and accessories" },
        { name: "Sports & Fitness", description: "Exercise equipment and sporting goods" },
        { name: "Collectibles", description: "Antiques, art, and vintage items" }
      ];

      await db.insert(productCategories).values(sampleProductCategories);

      // Sample services with location data
      const sampleServices = [
        {
          userId: insertedUsers[0].id,
          categoryId: 1,
          title: "Professional Pool Cleaning & Maintenance",
          description: "Complete pool service including skimming, vacuuming, chemical balancing, and equipment inspection. Weekly or bi-weekly service available.",
          startingPrice: "75.00",
          location: "Miami, FL",
          latitude: 25.7617,
          longitude: -80.1918,
          images: ["https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400"],
          qualifications: ["Licensed Pool Technician", "Insured", "8+ Years Experience"],
          isActive: true,
        },
        {
          userId: insertedUsers[1].id,
          categoryId: 2,
          title: "Reliable Dog Walking & Pet Sitting",
          description: "Daily walks, pet sitting, and basic pet care. Flexible scheduling and emergency services available.",
          startingPrice: "25.00",
          location: "Austin, TX",
          latitude: 30.2672,
          longitude: -97.7431,
          images: ["https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400"],
          qualifications: ["Pet First Aid Certified", "Bonded & Insured", "References Available"],
          isActive: true,
        },
        {
          userId: insertedUsers[2].id,
          categoryId: 3,
          title: "Eco-Friendly House Cleaning",
          description: "Thorough house cleaning using environmentally safe products. Regular or one-time cleaning services.",
          startingPrice: "120.00",
          location: "Seattle, WA",
          latitude: 47.6062,
          longitude: -122.3321,
          images: ["https://images.unsplash.com/photo-1558618666-8c1c1a5a1d5c?w=400"],
          qualifications: ["Green Certified", "Background Checked", "5+ Years Experience"],
          isActive: true,
        }
      ];

      await db.insert(services).values(sampleServices);

      // Sample products with location data
      const sampleProducts = [
        {
          userId: insertedUsers[3].id,
          categoryId: 1,
          title: "MacBook Pro 16-inch (2023)",
          description: "Like-new MacBook Pro with M2 Pro chip, 16GB RAM, 512GB SSD. Original box and charger included.",
          price: "2200.00",
          condition: "like-new",
          location: "San Francisco, CA",
          latitude: 37.7749,
          longitude: -122.4194,
          images: ["https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400"],
          isActive: true,
        },
        {
          userId: insertedUsers[3].id,
          categoryId: 1,
          title: "iPhone 14 Pro - Space Black",
          description: "Excellent condition iPhone 14 Pro 128GB in Space Black. Screen protector applied since day one.",
          price: "850.00",
          condition: "used",
          location: "San Francisco, CA",
          latitude: 37.7749,
          longitude: -122.4194,
          images: ["https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400"],
          isActive: true,
        }
      ];

      await db.insert(products).values(sampleProducts);

      console.log("Sample data initialized successfully");
    } catch (error) {
      console.error("Failed to initialize sample data:", error);
    }
  }

  // Helper function to calculate distance using SQL
  private getDistanceSQL(lat: number, lon: number) {
    return sql`ROUND(
      6371 * 2 * ASIN(SQRT(
        POWER(SIN((RADIANS(latitude) - RADIANS(${lat})) / 2), 2) +
        COS(RADIANS(${lat})) * COS(RADIANS(latitude)) *
        POWER(SIN((RADIANS(longitude) - RADIANS(${lon})) / 2), 2)
      )), 2
    )`;
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async updateUserLocation(userId: number, latitude: number, longitude: number, location?: string): Promise<User | undefined> {
    const updates: Partial<User> = { latitude, longitude };
    if (location) {
      updates.location = location;
    }
    return this.updateUser(userId, updates);
  }

  async getServiceCategories(): Promise<ServiceCategory[]> {
    return db.select().from(serviceCategories);
  }

  async createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory> {
    const [newCategory] = await db.insert(serviceCategories).values(category).returning();
    return newCategory;
  }

  async getServices(filters?: { categoryId?: number; location?: string; search?: string }): Promise<ServiceWithDetails[]> {
    // Build the conditions array
    const conditions = [];
    
    if (filters?.categoryId) {
      conditions.push(eq(services.categoryId, filters.categoryId));
    }

    if (filters?.location) {
      conditions.push(ilike(services.location, `%${filters.location}%`));
    }

    if (filters?.search) {
      conditions.push(
        sql`${services.title} ILIKE ${`%${filters.search}%`} OR ${services.description} ILIKE ${`%${filters.search}%`}`
      );
    }

    const query = db
      .select({
        id: services.id,
        userId: services.userId,
        categoryId: services.categoryId,
        title: services.title,
        description: services.description,
        startingPrice: services.startingPrice,
        location: services.location,
        latitude: services.latitude,
        longitude: services.longitude,
        images: services.images,
        qualifications: services.qualifications,
        isActive: services.isActive,
        createdAt: services.createdAt,
        user: {
          id: users.id,
          username: users.username,
          email: users.email,
          password: users.password,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImage: users.profileImage,
          bio: users.bio,
          location: users.location,
          latitude: users.latitude,
          longitude: users.longitude,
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
          icon: serviceCategories.icon,
          description: serviceCategories.description,
        },
        reviewCount: sql<number>`COALESCE(COUNT(${reviews.id}), 0)`,
        avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
      })
      .from(services)
      .leftJoin(users, eq(services.userId, users.id))
      .leftJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
      .leftJoin(reviews, eq(services.id, reviews.serviceId))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(services.id, users.id, serviceCategories.id)
      .orderBy(desc(services.createdAt));

    return query;
  }

  async getNearbyServices(
    latitude: number,
    longitude: number,
    radiusKm: number,
    filters?: { categoryId?: number; search?: string }
  ): Promise<ServiceWithDetails[]> {
    // For now, return all services and filter/sort them in JavaScript
    // This will help us isolate SQL distance calculation issues
    const allServices = await this.getServices(filters);
    
    // Filter services that have location data
    const servicesWithLocation = allServices.filter(service => 
      service.latitude !== null && service.longitude !== null
    );
    
    // Calculate distance for each service and filter by radius
    const nearbyServices = servicesWithLocation
      .map(service => {
        const distance = this.calculateDistance(
          latitude, longitude, 
          service.latitude!, service.longitude!
        );
        return { ...service, distance };
      })
      .filter(service => service.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);
    
    return nearbyServices;
  }
  
  // Helper function to calculate distance using Haversine formula (JavaScript)
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
  
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  async getService(id: number): Promise<ServiceWithDetails | undefined> {
    const result = await db
      .select({
        id: services.id,
        userId: services.userId,
        categoryId: services.categoryId,
        title: services.title,
        description: services.description,
        startingPrice: services.startingPrice,
        location: services.location,
        latitude: services.latitude,
        longitude: services.longitude,
        images: services.images,
        qualifications: services.qualifications,
        isActive: services.isActive,
        createdAt: services.createdAt,
        user: {
          id: users.id,
          username: users.username,
          email: users.email,
          password: users.password,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImage: users.profileImage,
          bio: users.bio,
          location: users.location,
          latitude: users.latitude,
          longitude: users.longitude,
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
          icon: serviceCategories.icon,
          description: serviceCategories.description,
        },
        reviewCount: sql<number>`COALESCE(COUNT(${reviews.id}), 0)`,
        avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
      })
      .from(services)
      .leftJoin(users, eq(services.userId, users.id))
      .leftJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
      .leftJoin(reviews, eq(services.id, reviews.serviceId))
      .where(eq(services.id, id))
      .groupBy(services.id, users.id, serviceCategories.id);

    return result[0] || undefined;
  }

  async getServicesByUser(userId: number): Promise<Service[]> {
    return db.select().from(services).where(eq(services.userId, userId));
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async updateService(id: number, updates: Partial<Service>): Promise<Service | undefined> {
    const [updatedService] = await db
      .update(services)
      .set(updates)
      .where(eq(services.id, id))
      .returning();
    return updatedService;
  }

  async getProductCategories(): Promise<ProductCategory[]> {
    return db.select().from(productCategories);
  }

  async createProductCategory(category: InsertProductCategory): Promise<ProductCategory> {
    const [newCategory] = await db.insert(productCategories).values(category).returning();
    return newCategory;
  }

  async getProducts(filters?: { categoryId?: number; condition?: string; search?: string }): Promise<ProductWithDetails[]> {
    // Build the conditions array
    const conditions = [];

    if (filters?.categoryId) {
      conditions.push(eq(products.categoryId, filters.categoryId));
    }

    if (filters?.condition) {
      conditions.push(eq(products.condition, filters.condition));
    }

    if (filters?.search) {
      conditions.push(
        sql`${products.title} ILIKE ${`%${filters.search}%`} OR ${products.description} ILIKE ${`%${filters.search}%`}`
      );
    }

    const query = db
      .select({
        id: products.id,
        userId: products.userId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        condition: products.condition,
        images: products.images,
        location: products.location,
        latitude: products.latitude,
        longitude: products.longitude,
        isActive: products.isActive,
        createdAt: products.createdAt,
        user: {
          id: users.id,
          username: users.username,
          email: users.email,
          password: users.password,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImage: users.profileImage,
          bio: users.bio,
          location: users.location,
          latitude: users.latitude,
          longitude: users.longitude,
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
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(products.createdAt));

    return query;
  }

  async getNearbyProducts(
    latitude: number,
    longitude: number,
    radiusKm: number,
    filters?: { categoryId?: number; condition?: string; search?: string }
  ): Promise<ProductWithDetails[]> {
    // Use JavaScript distance calculation instead of SQL
    const allProducts = await this.getProducts(filters);
    
    // Filter products that have location data
    const productsWithLocation = allProducts.filter(product => 
      product.latitude !== null && product.longitude !== null
    );
    
    // Calculate distance for each product and filter by radius
    const nearbyProducts = productsWithLocation
      .map(product => {
        const distance = this.calculateDistance(
          latitude, longitude, 
          product.latitude!, product.longitude!
        );
        return { ...product, distance };
      })
      .filter(product => product.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);
    
    return nearbyProducts;
  }

  async getNearbyUsers(
    latitude: number,
    longitude: number,
    radiusKm: number,
    isServiceProvider?: boolean
  ): Promise<User[]> {
    const distanceSQL = this.getDistanceSQL(latitude, longitude);
    
    // Build conditions array
    const conditions = [
      isNotNull(users.latitude),
      isNotNull(users.longitude),
      sql`${distanceSQL} <= ${radiusKm}`
    ];

    if (isServiceProvider !== undefined) {
      conditions.push(eq(users.isServiceProvider, isServiceProvider));
    }

    const query = db
      .select()
      .from(users)
      .where(and(...conditions))
      .orderBy(sql`${distanceSQL} ASC`);

    return query;
  }

  async getProduct(id: number): Promise<ProductWithDetails | undefined> {
    const result = await db
      .select({
        id: products.id,
        userId: products.userId,
        categoryId: products.categoryId,
        title: products.title,
        description: products.description,
        price: products.price,
        condition: products.condition,
        images: products.images,
        location: products.location,
        latitude: products.latitude,
        longitude: products.longitude,
        isActive: products.isActive,
        createdAt: products.createdAt,
        user: {
          id: users.id,
          username: users.username,
          email: users.email,
          password: users.password,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImage: users.profileImage,
          bio: users.bio,
          location: users.location,
          latitude: users.latitude,
          longitude: users.longitude,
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
      .where(eq(products.id, id));

    return result[0] || undefined;
  }

  async getProductsByUser(userId: number): Promise<Product[]> {
    return db.select().from(products).where(eq(products.userId, userId));
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: number, updates: Partial<Product>): Promise<Product | undefined> {
    const [updatedProduct] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async getReviewsForUser(userId: number): Promise<Review[]> {
    return db.select().from(reviews).where(eq(reviews.toUserId, userId));
  }

  async getReviewsForService(serviceId: number): Promise<Review[]> {
    return db.select().from(reviews).where(eq(reviews.serviceId, serviceId));
  }

  async getReviewsForProduct(productId: number): Promise<Review[]> {
    return db.select().from(reviews).where(eq(reviews.productId, productId));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    
    // Update user's average rating
    await this.updateUserRating(review.toUserId);
    
    return newReview;
  }

  private async updateUserRating(userId: number): Promise<void> {
    const result = await db
      .select({
        avgRating: sql<number>`AVG(${reviews.rating})`,
        reviewCount: sql<number>`COUNT(${reviews.id})`,
      })
      .from(reviews)
      .where(eq(reviews.toUserId, userId));

    if (result[0]) {
      await db
        .update(users)
        .set({
          rating: result[0].avgRating.toString(),
          reviewCount: result[0].reviewCount,
        })
        .where(eq(users.id, userId));
    }
  }

  async getUserWithStats(id: number): Promise<UserWithStats | undefined> {
    const user = await this.getUser(id);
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

  // Messaging methods
  async createConversation(conversationData: InsertConversation): Promise<Conversation> {
    const [conversation] = await db
      .insert(conversations)
      .values(conversationData)
      .returning();
    return conversation;
  }

  async getConversation(user1Id: number, user2Id: number, productId?: number, serviceId?: number): Promise<Conversation | undefined> {
    const conditions = [
      or(
        and(eq(conversations.user1Id, user1Id), eq(conversations.user2Id, user2Id)),
        and(eq(conversations.user1Id, user2Id), eq(conversations.user2Id, user1Id))
      )
    ];

    if (productId) {
      conditions.push(eq(conversations.productId, productId));
    }
    if (serviceId) {
      conditions.push(eq(conversations.serviceId, serviceId));
    }

    const [conversation] = await db
      .select()
      .from(conversations)
      .where(and(...conditions));
    
    return conversation;
  }

  async getUserConversations(userId: number): Promise<(Conversation & { otherUser: User; lastMessage?: Message })[]> {
    const userConversations = await db
      .select({
        id: conversations.id,
        user1Id: conversations.user1Id,
        user2Id: conversations.user2Id,
        productId: conversations.productId,
        serviceId: conversations.serviceId,
        lastMessageAt: conversations.lastMessageAt,
        createdAt: conversations.createdAt,
        otherUser: users,
      })
      .from(conversations)
      .leftJoin(
        users,
        or(
          and(eq(conversations.user1Id, userId), eq(users.id, conversations.user2Id)),
          and(eq(conversations.user2Id, userId), eq(users.id, conversations.user1Id))
        )
      )
      .where(
        or(
          eq(conversations.user1Id, userId),
          eq(conversations.user2Id, userId)
        )
      )
      .orderBy(desc(conversations.lastMessageAt));

    // Get last message for each conversation
    const conversationsWithMessages = await Promise.all(
      userConversations.map(async (conv) => {
        const [lastMessage] = await db
          .select()
          .from(messages)
          .where(eq(messages.conversationId, conv.id))
          .orderBy(desc(messages.createdAt))
          .limit(1);

        return {
          ...conv,
          lastMessage,
        };
      })
    );

    return conversationsWithMessages;
  }

  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(messageData)
      .returning();

    // Update conversation's lastMessageAt
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, messageData.conversationId));

    return message;
  }

  async getConversationMessages(conversationId: number): Promise<(Message & { fromUser: User })[]> {
    const conversationMessages = await db
      .select({
        id: messages.id,
        conversationId: messages.conversationId,
        fromUserId: messages.fromUserId,
        content: messages.content,
        isRead: messages.isRead,
        createdAt: messages.createdAt,
        fromUser: users,
      })
      .from(messages)
      .leftJoin(users, eq(messages.fromUserId, users.id))
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));

    return conversationMessages;
  }

  async markMessagesAsRead(conversationId: number, userId: number): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.conversationId, conversationId),
          ne(messages.fromUserId, userId),
          eq(messages.isRead, false)
        )
      );
  }

  // Help Messages
  async createHelpMessage(helpMessage: InsertHelpMessage): Promise<HelpMessage> {
    const [newHelpMessage] = await db.insert(helpMessages).values(helpMessage).returning();
    return newHelpMessage;
  }

  async getHelpMessages(filters?: { isRead?: boolean; messageType?: string }): Promise<HelpMessage[]> {
    const conditions = [];
    
    if (filters?.isRead !== undefined) {
      conditions.push(eq(helpMessages.isRead, filters.isRead));
    }
    
    if (filters?.messageType) {
      conditions.push(eq(helpMessages.messageType, filters.messageType));
    }

    return await db
      .select()
      .from(helpMessages)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(helpMessages.createdAt));
  }

  async markHelpMessageAsRead(id: number): Promise<void> {
    await db
      .update(helpMessages)
      .set({ isRead: true })
      .where(eq(helpMessages.id, id));
  }
}

export const storage = new DatabaseStorage();