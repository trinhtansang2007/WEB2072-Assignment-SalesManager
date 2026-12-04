import "dotenv/config";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { Product } from "./models/Product.js";
import { Customer } from "./models/Customer.js";
import { Order } from "./models/Order.js";

await connectDB(process.env.MONGODB_URI);

await Promise.all([
  User.deleteMany({}),
  Product.deleteMany({}),
  Customer.deleteMany({}),
  Order.deleteMany({}),
]);

const admin = await User.create({
  name: "Admin",
  email: "admin@fpt.edu.vn",
  password: "123456",
  role: "admin",
});

const staff = await User.create({
  name: "Nhan Vien",
  email: "staff@fpt.edu.vn",
  password: "123456",
  role: "staff",
});

const featured = [
  ["Mì Ý sốt kem", "Classic Italian pasta with a creamy sauce made from eggs, Parmesan, and bacon.", 14, "Pastas", "unavailable", "/products/mi-y-sot-kem.png"],
  ["Mì ống nhồi", "Large pasta tubes filled with meat or cheese, covered in sauce and baked.", 15.5, "Pastas", "available", "/products/mi-ong-nhoi.png"],
  ["Coca", "Classic Coca-Cola served chilled.", 2, "Cold Drinks", "unavailable", "/products/coca.png"],
  ["Bánh táo", "Classic apple pie with a flaky crust, filled with cinnamon-spiced apples.", 6, "Deserts", "available", "/products/banh-tao.png"],
  ["Kem", "Your choice of vanilla, chocolate, or strawberry ice cream, served in a cup.", 4, "Deserts", "unavailable", "/products/kem.png"],
  ["Đậu nành luộc", "Steamed young soybeans sprinkled with sea salt. A simple, healthy starter.", 5, "Starters", "unavailable", "/products/dau-nanh-luoc.png"],
  ["Cà phê", "Freshly brewed coffee, rich and aromatic.", 3, "Hot Drinks", "unavailable", "/products/ca-phe.jpg"],
  ["Salad gà", "A hearty option with mixed greens, chicken, bacon, eggs, avocado, and cheese.", 12, "Salads", "available", "/products/salad-ga.png"],
  ["Nước ngọt chanh", "Crisp and refreshing lemon-lime Sprite.", 2, "Cold Drinks", "available", "/products/nuoc-ngot-chanh.png"],
  ["Salad cá ngừ", "Tuna, green beans, potatoes, eggs, olives, and tomatoes over lettuce.", 13, "Salads", "available", "/products/salad-ca-ngu.png"],
];

const extras = [
  ["Trà", "Hot black tea.", 2.5, "Hot Drinks", "available"],
  ["Burger rau", "Grilled vegetable patty with fresh salad.", 11, "Starters", "available"],
  ["Burger phô mai", "Beef burger with cheddar cheese.", 12, "Starters", "available"],
  ["Bánh tiramisu", "Italian dessert with coffee and mascarpone.", 8, "Deserts", "available"],
  ["Bánh mì nướng cà chua", "Toasted bread with tomato and basil.", 7, "Starters", "available"],
  ["Salad Caesar", "Romaine, chicken, and parmesan.", 10, "Salads", "unavailable"],
  ["Nước chanh", "Fresh lemon drink.", 3, "Cold Drinks", "available"],
  ["Bánh mì bơ tỏi", "Toasted bread with garlic butter.", 4, "Starters", "available"],
  ["Súp rau củ", "Vegetable soup with pasta.", 6, "Starters", "available"],
  ["Bánh kếp", "Fluffy pancake with honey.", 5, "Deserts", "available"],
];

const imageIds = [292, 488, 30, 201, 312, 102, 1060, 1080, 326, 1082, 225, 431, 163, 429, 493];
const catalog = [
  ...featured.map((item, index) => ({
    sku: index + 1,
    name: item[0],
    description: item[1],
    price: item[2],
    category: item[3],
    status: item[4],
    imageUrl: item[5],
    stock: item[4] === "available" ? 40 : 0,
  })),
  ...extras.map((item, index) => ({
    sku: featured.length + index + 1,
    name: item[0],
    description: item[1],
    price: item[2],
    category: item[3],
    status: item[4],
    imageUrl: `https://picsum.photos/id/${imageIds[(index + 3) % imageIds.length]}/200/200`,
    stock: item[4] === "available" ? 20 : 0,
  })),
];

const products = await Product.insertMany(catalog);
const byName = Object.fromEntries(products.map((product) => [product.name, product]));

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(12, 0, 0, 0);
  return date;
}

const customers = await Customer.create([
  {
    name: "Albina Ortiz",
    email: "albina@gmail.com",
    phone: "0901111222",
    address: "11574 Orn Trafficway, Lindenhurst, N...",
    createdAt: daysAgo(1),
  },
  {
    name: "Sandrine Reilly",
    email: "sandrine@gmail.com",
    phone: "0903333444",
    address: "11342 Garland Parkways, Brooklyn, N...",
    createdAt: daysAgo(2),
  },
  {
    name: "Brandy Osinski",
    email: "brandy@gmail.com",
    phone: "0905555666",
    address: "88 Nguyen Hue, Q1",
    createdAt: daysAgo(0),
  },
  {
    name: "Nguyen Van A",
    email: "vana@gmail.com",
    phone: "0907777888",
    address: "12 Nguyen Trai, Q1",
    createdAt: daysAgo(3),
  },
  {
    name: "Tran Thi B",
    email: "thib@gmail.com",
    phone: "0909999000",
    address: "45 Le Loi, Q3",
    createdAt: daysAgo(5),
  },
]);

function line(product, quantity) {
  return {
    product: product._id,
    name: product.name,
    price: product.price,
    quantity,
  };
}

const namedOrders = [
  {
    code: "#355338",
    customer: customers[0]._id,
    items: [line(byName["Đậu nành luộc"], 1)],
    total: 25,
    status: "completed",
    createdBy: staff._id,
    createdAt: daysAgo(0),
  },
  {
    code: "#104389",
    customer: customers[1]._id,
    items: [line(byName["Bánh táo"], 1), line(byName["Trà"], 1), line(byName["Burger rau"], 1)],
    total: 18,
    status: "completed",
    createdBy: staff._id,
    createdAt: daysAgo(1),
  },
  {
    code: "#788824",
    customer: customers[2]._id,
    items: [line(byName["Cà phê"], 1)],
    total: 14,
    status: "completed",
    createdBy: admin._id,
    createdAt: daysAgo(2),
  },
];

const filler = [];
const weights = [8, 7, 6, 10, 12, 8, 6];
let code = 120000;
for (let day = 0; day < 7; day += 1) {
  for (let n = 0; n < weights[day]; n += 1) {
    const product = products[(day + n) % products.length];
    const quantity = product.name === "Cà phê" ? 2 : 1;
    filler.push({
      code: `#${code++}`,
      customer: customers[n % customers.length]._id,
      items: [line(product, quantity)],
      total: product.price * quantity,
      status: n % 11 === 0 ? "cancelled" : "completed",
      createdBy: n % 2 === 0 ? staff._id : admin._id,
      createdAt: daysAgo(day),
    });
  }
}

await Order.insertMany([...namedOrders, ...filler]);

console.log("Seed xong.");
console.log("Admin: admin@fpt.edu.vn / 123456");
console.log("Staff: staff@fpt.edu.vn / 123456");
process.exit(0);
