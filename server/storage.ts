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

      // Sample users with location data
      const sampleUsers = [
        {
          username: "mike_pools",
          email: "mike@poolcleaning.com",
          password: "hashed_password",
          firstName: "Mike",
          lastName: "Johnson",
          profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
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
          profileImage: "https://images.unsplash.com/photo-1494790108755-2616b169fb5c?w=150&h=150&fit=crop&crop=face",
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
          profileImage: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face",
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
          profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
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
        { name: "Electronics", description: "Computers, phones, and gadgets" },
        { name: "Home & Garden", description: "Furniture, appliances, and outdoor items" },
        { name: "Clothing", description: "Fashion and accessories" },
        { name: "Sports & Recreation", description: "Exercise equipment and outdoor gear" },
        { name: "Books & Media", description: "Books, movies, and music" },
        { name: "Automotive", description: "Car parts and accessories" }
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
    return sql`(
      6371 * acos(
        cos(radians(${lat})) 
        * cos(radians(latitude)) 
        * cos(radians(longitude) - radians(${lon})) 
        + sin(radians(${lat})) 
        * sin(radians(latitude))
      )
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
    let query = db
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
      .groupBy(services.id, users.id, serviceCategories.id);

    if (filters?.categoryId) {
      query = query.where(eq(services.categoryId, filters.categoryId));
    }

    if (filters?.location) {
      query = query.where(ilike(services.location, `%${filters.location}%`));
    }

    if (filters?.search) {
      query = query.where(
        sql`${services.title} ILIKE ${`%${filters.search}%`} OR ${services.description} ILIKE ${`%${filters.search}%`}`
      );
    }

    return query.orderBy(desc(services.createdAt));
  }

  async getNearbyServices(
    latitude: number,
    longitude: number,
    radiusKm: number,
    filters?: { categoryId?: number; search?: string }
  ): Promise<ServiceWithDetails[]> {
    const distanceSQL = this.getDistanceSQL(latitude, longitude);
    
    let query = db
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
        distance: distanceSQL,
      })
      .from(services)
      .leftJoin(users, eq(services.userId, users.id))
      .leftJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
      .leftJoin(reviews, eq(services.id, reviews.serviceId))
      .where(
        and(
          isNotNull(services.latitude),
          isNotNull(services.longitude),
          sql`${distanceSQL} <= ${radiusKm}`
        )
      )
      .groupBy(services.id, users.id, serviceCategories.id);

    if (filters?.categoryId) {
      query = query.where(eq(services.categoryId, filters.categoryId));
    }

    if (filters?.search) {
      query = query.where(
        sql`${services.title} ILIKE ${`%${filters.search}%`} OR ${services.description} ILIKE ${`%${filters.search}%`}`
      );
    }

    return query.orderBy(sql`distance ASC`);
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

    return result[0];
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
    let query = db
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
      .leftJoin(productCategories, eq(products.categoryId, productCategories.id));

    if (filters?.categoryId) {
      query = query.where(eq(products.categoryId, filters.categoryId));
    }

    if (filters?.condition) {
      query = query.where(eq(products.condition, filters.condition));
    }

    if (filters?.search) {
      query = query.where(
        sql`${products.title} ILIKE ${`%${filters.search}%`} OR ${products.description} ILIKE ${`%${filters.search}%`}`
      );
    }

    return query.orderBy(desc(products.createdAt));
  }

  async getNearbyProducts(
    latitude: number,
    longitude: number,
    radiusKm: number,
    filters?: { categoryId?: number; condition?: string; search?: string }
  ): Promise<ProductWithDetails[]> {
    const distanceSQL = this.getDistanceSQL(latitude, longitude);
    
    let query = db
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
        distance: distanceSQL,
      })
      .from(products)
      .leftJoin(users, eq(products.userId, users.id))
      .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
      .where(
        and(
          isNotNull(products.latitude),
          isNotNull(products.longitude),
          sql`${distanceSQL} <= ${radiusKm}`
        )
      );

    if (filters?.categoryId) {
      query = query.where(eq(products.categoryId, filters.categoryId));
    }

    if (filters?.condition) {
      query = query.where(eq(products.condition, filters.condition));
    }

    if (filters?.search) {
      query = query.where(
        sql`${products.title} ILIKE ${`%${filters.search}%`} OR ${products.description} ILIKE ${`%${filters.search}%`}`
      );
    }

    return query.orderBy(sql`distance ASC`);
  }

  async getNearbyUsers(
    latitude: number,
    longitude: number,
    radiusKm: number,
    isServiceProvider?: boolean
  ): Promise<User[]> {
    const distanceSQL = this.getDistanceSQL(latitude, longitude);
    
    let query = db
      .select()
      .from(users)
      .where(
        and(
          isNotNull(users.latitude),
          isNotNull(users.longitude),
          sql`${distanceSQL} <= ${radiusKm}`
        )
      );

    if (isServiceProvider !== undefined) {
      query = query.where(eq(users.isServiceProvider, isServiceProvider));
    }

    return query.orderBy(sql`${distanceSQL} ASC`);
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

    return result[0];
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
}

export const storage = new DatabaseStorage();