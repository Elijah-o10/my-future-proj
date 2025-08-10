import { db } from "../server/db.js";
import { users, services, products, reviews, conversations, messages } from "../shared/schema.js";

async function resetDatabase() {
  try {
    console.log("🗑️  Clearing database...");
    
    // Delete all data in the correct order (respecting foreign key constraints)
    await db.delete(messages);
    await db.delete(conversations);
    await db.delete(reviews);
    await db.delete(products);
    await db.delete(services);
    await db.delete(users);
    
    console.log("✅ Database cleared successfully!");
    console.log("🏁 The platform now has a clean database with no fake users.");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error clearing database:", error);
    process.exit(1);
  }
}

resetDatabase();