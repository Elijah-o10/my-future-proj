import type { Express } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { storage } from "./storage";
import {
  insertUserSchema,
  insertServiceSchema,
  insertProductSchema,
  insertReviewSchema,
  insertConversationSchema,
  insertMessageSchema,
  insertHelpMessageSchema,
} from "@shared/schema";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  // SEO routes for mobile search visibility
  app.get('/sitemap.xml', (req, res) => {
    res.sendFile(path.join(__dirname, 'sitemap.xml'));
  });

  app.get('/robots.txt', (req, res) => {
    res.type('text/plain');
    res.send(`User-agent: *
Allow: /
Sitemap: https://the-neighborhood.replit.app/sitemap.xml`);
  });

  // Serve manifest.json for PWA
  app.get('/manifest.json', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/public/manifest.json'));
  });
  // Authentication
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      
      // Don't send password back to client
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Get current user endpoint for client authentication check
  app.get("/api/auth/user", async (req, res) => {
    try {
      // For now, check if user data is passed in a header (from localStorage)
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "No authentication provided" });
      }
      
      const userId = authHeader.replace('Bearer ', '');
      const user = await storage.getUser(parseInt(userId));
      
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }
      
      // Don't send password back to client
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(401).json({ message: "Authentication failed" });
    }
  });

  // Users
  app.get("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = await storage.getUserWithStats(id);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      console.log("Received user data:", req.body);
      const userData = insertUserSchema.parse(req.body);
      console.log("Parsed user data:", userData);
      const user = await storage.createUser(userData);
      console.log("Created user:", user);
      // Don't send password back to client
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      console.error("User creation error:", error);
      if (error instanceof Error) {
        res.status(400).json({ message: "Invalid user data", details: error.message });
      } else {
        res.status(400).json({ message: "Invalid user data" });
      }
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const updates = req.body;
      
      // Handle array fields - convert textarea inputs to arrays
      if (updates.workExperience && typeof updates.workExperience === 'string') {
        updates.workExperience = updates.workExperience.split('\n').filter((exp: string) => exp.trim().length > 0);
      }
      if (updates.certifications && typeof updates.certifications === 'string') {
        updates.certifications = updates.certifications.split('\n').filter((cert: string) => cert.trim().length > 0);
      }
      if (updates.skills && typeof updates.skills === 'string') {
        updates.skills = updates.skills.split(',').map((skill: string) => skill.trim()).filter((skill: string) => skill.length > 0);
      }
      
      const updatedUser = await storage.updateUser(userId, updates);
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Don't send password back to client
      const { password: _, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const deleted = await storage.deleteUser(userId);
      
      if (!deleted) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ message: "Account deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete account" });
    }
  });

  // User's services and products
  app.get("/api/users/:id/services", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const services = await storage.getServicesByUser(userId);
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user services" });
    }
  });

  app.get("/api/users/:id/products", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const products = await storage.getProductsByUser(userId);
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user products" });
    }
  });

  // Service Categories
  app.get("/api/service-categories", async (req, res) => {
    try {
      const categories = await storage.getServiceCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to get service categories" });
    }
  });

  // Services
  app.get("/api/services", async (req, res) => {
    try {
      const { categoryId, location, search } = req.query;
      const filters = {
        categoryId: categoryId ? parseInt(categoryId as string) : undefined,
        location: location as string,
        search: search as string,
      };
      
      const services = await storage.getServices(filters);
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to get services" });
    }
  });

  // Nearby services - this must come before /api/services/:id to avoid route conflicts
  app.get("/api/services/nearby", async (req, res) => {
    try {
      const { latitude, longitude, radius = 50, categoryId, search } = req.query;
      
      console.log("Nearby services request:", { latitude, longitude, radius, categoryId, search });
      
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }
      
      const lat = parseFloat(latitude as string);
      const lon = parseFloat(longitude as string);
      const radiusKm = parseFloat(radius as string);
      
      if (isNaN(lat) || isNaN(lon) || isNaN(radiusKm)) {
        return res.status(400).json({ message: "Invalid coordinates or radius" });
      }
      
      const filters = {
        categoryId: categoryId ? parseInt(categoryId as string) : undefined,
        search: search as string,
      };
      
      console.log("Calling getNearbyServices with:", { lat, lon, radiusKm, filters });
      const services = await storage.getNearbyServices(lat, lon, radiusKm, filters);
      console.log("Found nearby services:", services.length);
      res.json(services);
    } catch (error) {
      console.error("Error getting nearby services:", error);
      res.status(500).json({ message: "Failed to get nearby services", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.get("/api/products/nearby", async (req, res) => {
    try {
      const { latitude, longitude, radius = 50, categoryId, condition, search } = req.query;
      
      console.log("Nearby products request:", { latitude, longitude, radius, categoryId, condition, search });
      
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }
      
      const lat = parseFloat(latitude as string);
      const lon = parseFloat(longitude as string);
      const radiusKm = parseFloat(radius as string);
      
      if (isNaN(lat) || isNaN(lon) || isNaN(radiusKm)) {
        return res.status(400).json({ message: "Invalid coordinates or radius" });
      }
      
      const filters = {
        categoryId: categoryId ? parseInt(categoryId as string) : undefined,
        condition: condition as string,
        search: search as string,
      };
      
      console.log("Calling getNearbyProducts with:", { lat, lon, radiusKm, filters });
      const products = await storage.getNearbyProducts(lat, lon, radiusKm, filters);
      console.log("Found nearby products:", products.length);
      res.json(products);
    } catch (error) {
      console.error("Error getting nearby products:", error);
      res.status(500).json({ message: "Failed to get nearby products", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Test route to debug nearby services  
  app.get("/api/test/nearby", async (req, res) => {
    try {
      console.log("Test route called!");
      res.json({ message: "Test route works", query: req.query });
    } catch (error) {
      res.status(500).json({ error: "Test route failed" });
    }
  });

  // Regular service routes
  app.get("/api/services/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const service = await storage.getService(id);
      
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      
      res.json(service);
    } catch (error) {
      res.status(500).json({ message: "Failed to get service" });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      const serviceData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(serviceData);
      res.status(201).json(service);
    } catch (error) {
      res.status(400).json({ message: "Invalid service data" });
    }
  });

  // Product Categories
  app.get("/api/product-categories", async (req, res) => {
    try {
      const categories = await storage.getProductCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to get product categories" });
    }
  });

  // Products
  app.get("/api/products", async (req, res) => {
    try {
      const { categoryId, condition, search } = req.query;
      const filters = {
        categoryId: categoryId ? parseInt(categoryId as string) : undefined,
        condition: condition as string,
        search: search as string,
      };
      
      const products = await storage.getProducts(filters);
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to get products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.getProduct(id);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to get product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  // Reviews
  app.get("/api/users/:id/reviews", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const reviews = await storage.getReviewsForUser(userId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user reviews" });
    }
  });

  app.get("/api/users/:id/services", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const services = await storage.getServicesByUser(userId);
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user services" });
    }
  });

  app.get("/api/users/:id/products", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const products = await storage.getProductsByUser(userId);
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user products" });
    }
  });

  app.get("/api/services/:id/reviews", async (req, res) => {
    try {
      const serviceId = parseInt(req.params.id);
      const reviews = await storage.getReviewsForService(serviceId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Failed to get service reviews" });
    }
  });

  app.get("/api/products/:id/reviews", async (req, res) => {
    try {
      const productId = parseInt(req.params.id);
      const reviews = await storage.getReviewsForProduct(productId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Failed to get product reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const reviewData = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      res.status(400).json({ message: "Invalid review data" });
    }
  });

  app.get("/api/users/nearby", async (req, res) => {
    try {
      const { latitude, longitude, radius = 50, isServiceProvider } = req.query;
      
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }
      
      const lat = parseFloat(latitude as string);
      const lon = parseFloat(longitude as string);
      const radiusKm = parseFloat(radius as string);
      
      if (isNaN(lat) || isNaN(lon) || isNaN(radiusKm)) {
        return res.status(400).json({ message: "Invalid coordinates or radius" });
      }
      
      const serviceProviderFilter = isServiceProvider !== undefined ? 
        isServiceProvider === 'true' : undefined;
      
      const users = await storage.getNearbyUsers(lat, lon, radiusKm, serviceProviderFilter);
      res.json(users);
    } catch (error) {
      console.error("Error getting nearby users:", error);
      res.status(500).json({ message: "Failed to get nearby users" });
    }
  });

  app.patch("/api/users/:id/location", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { latitude, longitude, location } = req.body;
      
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }
      
      const lat = parseFloat(latitude);
      const lon = parseFloat(longitude);
      
      if (isNaN(lat) || isNaN(lon)) {
        return res.status(400).json({ message: "Invalid coordinates" });
      }
      
      const user = await storage.updateUserLocation(id, lat, lon, location);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error updating user location:", error);
      res.status(500).json({ message: "Failed to update user location" });
    }
  });

  // Messaging routes
  app.post("/api/conversations", async (req, res) => {
    try {
      const conversationData = insertConversationSchema.parse(req.body);
      
      // Check if conversation already exists
      const existingConversation = await storage.getConversation(
        conversationData.user1Id,
        conversationData.user2Id,
        conversationData.productId || undefined,
        conversationData.serviceId || undefined
      );
      
      if (existingConversation) {
        return res.json(existingConversation);
      }
      
      const conversation = await storage.createConversation(conversationData);
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(400).json({ message: "Invalid conversation data" });
    }
  });

  app.get("/api/users/:userId/conversations", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const conversations = await storage.getUserConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error getting user conversations:", error);
      res.status(500).json({ message: "Failed to get conversations" });
    }
  });

  app.get("/api/conversations/:conversationId/messages", async (req, res) => {
    try {
      const conversationId = parseInt(req.params.conversationId);
      const messages = await storage.getConversationMessages(conversationId);
      res.json(messages);
    } catch (error) {
      console.error("Error getting conversation messages:", error);
      res.status(500).json({ message: "Failed to get messages" });
    }
  });

  app.post("/api/conversations/:conversationId/messages", async (req, res) => {
    try {
      const conversationId = parseInt(req.params.conversationId);
      const messageData = insertMessageSchema.parse({
        ...req.body,
        conversationId,
      });
      
      const message = await storage.createMessage(messageData);
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  app.patch("/api/conversations/:conversationId/read", async (req, res) => {
    try {
      const conversationId = parseInt(req.params.conversationId);
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      await storage.markMessagesAsRead(conversationId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking messages as read:", error);
      res.status(500).json({ message: "Failed to mark messages as read" });
    }
  });

  // Help Messages
  app.post("/api/help-messages", async (req, res) => {
    try {
      const helpMessageData = insertHelpMessageSchema.parse(req.body);
      const helpMessage = await storage.createHelpMessage(helpMessageData);
      res.status(201).json(helpMessage);
    } catch (error) {
      console.error("Error creating help message:", error);
      res.status(400).json({ message: "Invalid help message data" });
    }
  });

  app.get("/api/help-messages", async (req, res) => {
    try {
      const { isRead, messageType } = req.query;
      const filters = {
        isRead: isRead !== undefined ? isRead === 'true' : undefined,
        messageType: messageType as string,
      };
      
      const helpMessages = await storage.getHelpMessages(filters);
      res.json(helpMessages);
    } catch (error) {
      console.error("Error getting help messages:", error);
      res.status(500).json({ message: "Failed to get help messages" });
    }
  });

  app.patch("/api/help-messages/:id/read", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.markHelpMessageAsRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking help message as read:", error);
      res.status(500).json({ message: "Failed to mark help message as read" });
    }
  });

  // Object Storage Routes
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Serve uploaded objects
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error accessing object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Set ACL policy for uploaded objects
  app.put("/api/objects/acl", async (req, res) => {
    try {
      const { uploadURL, userId } = req.body;
      
      if (!uploadURL || !userId) {
        return res.status(400).json({ error: "uploadURL and userId are required" });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        uploadURL,
        {
          owner: userId.toString(),
          visibility: "public", // Service images should be public
        },
      );

      res.json({ objectPath });
    } catch (error) {
      console.error("Error setting object ACL:", error);
      res.status(500).json({ error: "Failed to set object ACL" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
