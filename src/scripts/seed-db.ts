import { seedSubscriptions } from "@/server/db/seeds/seed-subscriptions"

async function seedDB() {
  try {
    console.log("🌱 Starting database seed...")
    await seedSubscriptions()
    console.log("✅ Database seeded successfully!")
    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  }
}

seedDB()
