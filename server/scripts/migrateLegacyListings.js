
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const EMAIL = "testuser1@gmail.com";

async function migrate() {
  let oldDB;

  try {
    // Connect to the new database
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to new database");

    const newDB = mongoose.connection.db;

    // Find the logged-in user's account
    const user = await newDB.collection("users").findOne({
      email: EMAIL
    });

    if (!user) {
      throw new Error("Test User account not found!");
    }

    // Connect to the old database
    oldDB = await mongoose.createConnection(
      "mongodb://127.0.0.1:27017/closetCycleDB"
    ).asPromise();

    console.log("Connected to old database");

    // Read all seven old listings
    const oldListings = await oldDB
      .collection("clothings")
      .find({})
      .toArray();

    const newItems = newDB.collection("items");

    let imported = 0;

    for (const old of oldListings) {
      const legacyId = String(old._id);

      // Avoid importing the same listing twice
      const exists = await newItems.findOne({ legacyId });

      if (exists) continue;

      const oldType = String(old.type || "Sell").toLowerCase();

      let type = "Buy";
      if (oldType === "rent") type = "Rent";
      if (oldType === "donate") type = "Donate";

      await newItems.insertOne({
        legacyId,
        title: old.name || old.title || "Untitled Item",
        description: old.description || "",
        category: old.category || "Other",
        type,
        price: type === "Donate" ? 0 : Number(old.price || 0),
        size: old.size || "Not specified",
        condition: old.condition || "Good",
        imageUrl: old.image || old.imageUrl || "",
        owner: user._id,
        status: "approved",
        createdAt: old.createdAt || new Date(),
        updatedAt: new Date()
      });

      imported++;
    }

    console.log("Migration completed!");
    console.log("New listings imported:", imported);
    console.log("Original listings were not deleted.");

  } catch (error) {
    console.error("Migration error:", error.message);
  } finally {
    if (oldDB) await oldDB.close();
    await mongoose.disconnect();
  }
}

migrate();
