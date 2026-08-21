const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  {
    name: "Luxury Leather Hand Bag",
    brand: "Gucci",
    category: "Hand Bags",
    description: "Premium leather handbag",
    image: "/images/bag1.jpg",
    price: 14999,
    stock: 10
  },
  {
    name: "Classic Tote Bag",
    brand: "Prada",
    category: "Tote Bags",
    description: "Elegant tote bag",
    image: "/images/bag2.jpg",
    price: 11999,
    stock: 8
  },
  {
    name: "Crossbody Fashion Bag",
    brand: "Coach",
    category: "Crossbody",
    description: "Modern crossbody bag",
    image: "/images/bag3.jpg",
    price: 9999,
    stock: 12
  },
  {
    name: "Luxury Shoulder Bag",
    brand: "Chanel",
    category: "Shoulder Bags",
    description: "Stylish shoulder bag",
    image: "/images/bag4.jpg",
    price: 17999,
    stock: 6
  },
  {
    name: "Office Tote Bag",
    brand: "Michael Kors",
    category: "Office Bags",
    description: "Office collection",
    image: "/images/bag5.jpg",
    price: 13999,
    stock: 7
  },
  {
    name: "Mini Party Clutch",
    brand: "LV",
    category: "Clutches",
    description: "Luxury party clutch",
    image: "/images/bag6.jpg",
    price: 8999,
    stock: 15
  }
];

async function seed() {
  try {
    await mongoose.connect("mongodb+srv://luxebagoffical_db_user:NUuEmLFHblkZ6ajc@cluster0.vvhy3rb.mongodb.net/LadiesBagStore?retryWrites=true&w=majority&appName=Cluster0");
    console.log("MongoDB connected.");

    await Product.deleteMany();
    await Product.insertMany(products);

    console.log("Products inserted successfully.");
    process.exit();
  } catch (err) {
    console.log(err);
    process.exit(1);
  }
}

seed();