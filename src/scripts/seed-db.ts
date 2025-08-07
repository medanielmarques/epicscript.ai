import { seedDatabase } from "@/server/db/seed"

async function seedDB() {
  try {
    console.log("🌱 Starting database seed...")
    await seedDatabase()
    console.log("✅ Database seeded successfully!")
    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  }
}

seedDB()
