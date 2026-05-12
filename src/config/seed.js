require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Admin = require("../models/Admin");
const connectDB = require("./database");

const demoProducts = [
  {
    title: "Silk Slip Dress",
    description: "Effortless elegance in 100% mulberry silk. This bias-cut slip dress drapes beautifully against the body, transitioning seamlessly from day to evening. The adjustable spaghetti straps and subtle sheen make it a wardrobe cornerstone.",
    image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&q=80",
    buyLink: "https://example.com/silk-slip-dress",
    category: "Fashion",
    price: "$320",
  },
  {
    title: "Linen Table Runner",
    description: "Stonewashed Belgian linen in a natural ecru tone. Adds an artisanal, relaxed luxury to any table setting. Pre-washed for softness, gets better with every wash.",
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80",
    buyLink: "https://example.com/linen-runner",
    category: "Home",
    price: "$85",
  },
  {
    title: "Leather Tote Bag",
    description: "Full-grain vegetable-tanned Italian leather that develops a rich patina over time. Spacious interior with a zip pocket. Solid brass hardware. Each piece is unique.",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
    buyLink: "https://example.com/leather-tote",
    category: "Accessories",
    price: "$485",
  },
  {
    title: "Ceramic Pour-Over Set",
    description: "Hand-thrown stoneware in a warm matte glaze. Each piece is slightly unique, bearing the marks of handcraft. Includes dripper and matching carafe. Elevates the morning ritual into ceremony.",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
    buyLink: "https://example.com/ceramic-pourover",
    category: "Kitchen",
    price: "$145",
  },
  {
    title: "Cashmere Wrap Scarf",
    description: "Grade A Mongolian cashmere in an oversized wrap silhouette. Feather-light yet incredibly warm. Versatile enough to wear as a scarf, shawl, or light blanket. Available in eight muted tones.",
    image: "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=800&q=80",
    buyLink: "https://example.com/cashmere-wrap",
    category: "Fashion",
    price: "$260",
  },
  {
    title: "Marble Side Table",
    description: "Solid Carrara marble top on a slender brushed brass base. A sculptural accent piece that works in any room. Weighs enough to feel permanent, light enough to move.",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
    buyLink: "https://example.com/marble-table",
    category: "Home",
    price: "$890",
  },
  {
    title: "Minimalist Watch",
    description: "Swiss-made quartz movement in a 38mm case. Sapphire crystal glass, 100m water resistance. The dial is deliberately spare — just hands and hour markers. A watch that tells time and nothing else.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    buyLink: "https://example.com/minimalist-watch",
    category: "Accessories",
    price: "$620",
  },
  {
    title: "Soy Wax Candle",
    description: "Hand-poured with a proprietary blend of cedarwood, vetiver, and black pepper. 60-hour burn time. The vessel is frosted borosilicate glass — repurpose it as a drinking glass when the candle is done.",
    image: "https://images.unsplash.com/photo-1602607837050-d38c3f37d4b6?w=800&q=80",
    buyLink: "https://example.com/soy-candle",
    category: "Home",
    price: "$68",
  },
  {
    title: "Linen Blazer",
    description: "Unstructured Italian linen blazer with minimal padding and an easy drape. The fabric breathes in summer heat yet looks polished enough for the boardroom. A single-button closure keeps the silhouette clean.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    buyLink: "https://example.com/linen-blazer",
    category: "Fashion",
    price: "$395",
  },
  {
    title: "Walnut Serving Board",
    description: "End-grain American black walnut with a food-safe mineral oil finish. The natural grain pattern makes each board unique. Deep enough to carve on, beautiful enough to serve from.",
    image: "https://images.unsplash.com/photo-1493808983891-fef49be38e3c?w=800&q=80",
    buyLink: "https://example.com/walnut-board",
    category: "Kitchen",
    price: "$120",
  },
  {
    title: "Gold Hoop Earrings",
    description: "14k solid gold hoops, 35mm diameter. Thick enough to hold their shape, light enough to forget you're wearing them. The classic proportion that works with everything.",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
    buyLink: "https://example.com/gold-hoops",
    category: "Accessories",
    price: "$340",
  },
  {
    title: "Linen Bedding Set",
    description: "Pre-washed French linen in a range of organic tones. Gets softer and more beautiful with every wash. Includes duvet cover, two pillowcases, and a flat sheet. OEKO-TEX certified.",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
    buyLink: "https://example.com/linen-bedding",
    category: "Home",
    price: "$280",
  },
];

const seed = async () => {
  try {
    await connectDB();
    console.log("🌱 Starting database seed...");

    // Clear existing data
    await Product.deleteMany({});
    await Admin.deleteMany({});
    console.log("✓ Cleared existing data");

    // Seed products
    await Product.insertMany(demoProducts);
    console.log(`✓ Seeded ${demoProducts.length} products`);

    // Create admin user
    await Admin.create({
      username: process.env.ADMIN_USERNAME || "admin",
      password: process.env.ADMIN_PASSWORD || "luxury2024",
    });
    console.log(`✓ Admin created: ${process.env.ADMIN_USERNAME || "admin"}`);

    console.log("✅ Database seeded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  }
};

seed();
