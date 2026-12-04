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
  ["Mì Ý sốt kem", "Mì Ý sốt kem béo với trứng, phô mai Parmesan và thịt xông khói.", 35000, "Mì", "unavailable", "/products/mi-y-sot-kem.png"],
  ["Mì ống nhồi", "Ống mì lớn nhồi thịt hoặc phô mai, phủ sốt rồi nướng chín.", 39000, "Mì", "available", "/products/mi-ong-nhoi.png"],
  ["Coca", "Coca-Cola cổ điển, uống lạnh.", 12000, "Đồ uống lạnh", "unavailable", "/products/coca.png"],
  ["Bánh táo", "Bánh táo vỏ giòn, nhân táo tẩm quế.", 22000, "Tráng miệng", "available", "/products/banh-tao.png"],
  ["Kem", "Kem vani, sô cô la hoặc dâu, đựng trong ly.", 18000, "Tráng miệng", "unavailable", "/products/kem.png"],
  ["Đậu nành luộc", "Đậu nành non hấp, rắc muối. Món khai vị thanh nhẹ.", 15000, "Khai vị", "unavailable", "/products/dau-nanh-luoc.png"],
  ["Cà phê", "Cà phê pha mới, đậm và thơm.", 20000, "Đồ uống nóng", "unavailable", "/products/ca-phe.jpg"],
  ["Salad gà", "Rau trộn với gà, thịt xông khói, trứng, bơ và phô mai.", 32000, "Salad", "available", "/products/salad-ga.png"],
  ["Nước ngọt chanh", "Nước ngọt vị chanh, mát lạnh.", 12000, "Đồ uống lạnh", "available", "/products/nuoc-ngot-chanh.png"],
  ["Salad cá ngừ", "Cá ngừ, đậu que, khoai tây, trứng, ô liu và cà chua trên rau xà lách.", 34000, "Salad", "available", "/products/salad-ca-ngu.png"],
];

const extras = [
  ["Trà", "Trà đen nóng.", 15000, "Đồ uống nóng", "available"],
  ["Burger rau", "Bánh burger rau củ nướng, kèm salad tươi.", 29000, "Khai vị", "available"],
  ["Burger phô mai", "Burger bò với phô mai cheddar.", 32000, "Khai vị", "available"],
  ["Bánh tiramisu", "Bánh tiramisu vị cà phê và kem mascarpone.", 24000, "Tráng miệng", "available"],
  ["Bánh mì nướng cà chua", "Bánh mì nướng với cà chua và húng quế.", 20000, "Khai vị", "available"],
  ["Salad Caesar", "Xà lách romaine, gà và phô mai Parmesan.", 28000, "Salad", "unavailable"],
  ["Nước chanh", "Nước chanh tươi.", 15000, "Đồ uống lạnh", "available"],
  ["Bánh mì bơ tỏi", "Bánh mì nướng bơ tỏi.", 16000, "Khai vị", "available"],
  ["Súp rau củ", "Súp rau củ nấu với mì.", 22000, "Khai vị", "available"],
  ["Bánh kếp", "Bánh kếp xốp ăn kèm mật ong.", 18000, "Tráng miệng", "available"],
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
  {
    name: "Le Minh Khoa",
    email: "khoa.le@gmail.com",
    phone: "0912001001",
    address: "18 Hai Ba Trung, Q1",
    createdAt: daysAgo(0),
  },
  {
    name: "Pham Thu Ha",
    email: "thuha.pham@gmail.com",
    phone: "0912001002",
    address: "90 Cach Mang Thang 8, Q3",
    createdAt: daysAgo(1),
  },
  {
    name: "Hoang Gia Bao",
    email: "giabao.hoang@gmail.com",
    phone: "0912001003",
    address: "25 Nguyen Van Cu, Q5",
    createdAt: daysAgo(1),
  },
  {
    name: "Vo Ngoc Lan",
    email: "ngoclan.vo@gmail.com",
    phone: "0912001004",
    address: "7 Dien Bien Phu, Binh Thanh",
    createdAt: daysAgo(2),
  },
  {
    name: "Dang Quoc Huy",
    email: "quochuy.dang@gmail.com",
    phone: "0912001005",
    address: "64 Vo Van Tan, Q3",
    createdAt: daysAgo(2),
  },
  {
    name: "Bui Thanh Tam",
    email: "thanhtam.bui@gmail.com",
    phone: "0912001006",
    address: "11 Phan Xich Long, Phu Nhuan",
    createdAt: daysAgo(3),
  },
  {
    name: "Ngo Hai Yen",
    email: "haiyen.ngo@gmail.com",
    phone: "0912001007",
    address: "33 Le Van Sy, Tan Binh",
    createdAt: daysAgo(3),
  },
  {
    name: "Duong Anh Tu",
    email: "anhtu.duong@gmail.com",
    phone: "0912001008",
    address: "5 Nguyen Thi Minh Khai, Q1",
    createdAt: daysAgo(4),
  },
  {
    name: "Ly Phuong Mai",
    email: "phuongmai.ly@gmail.com",
    phone: "0912001009",
    address: "72 Hoang Sa, Q1",
    createdAt: daysAgo(4),
  },
  {
    name: "Trinh Van Khoi",
    email: "vankhoi.trinh@gmail.com",
    phone: "0912001010",
    address: "19 Tran Hung Dao, Q5",
    createdAt: daysAgo(5),
  },
  {
    name: "Mai Quynh Chi",
    email: "quynhchi.mai@gmail.com",
    phone: "0912001011",
    address: "48 Nguyen Dinh Chieu, Q3",
    createdAt: daysAgo(6),
  },
  {
    name: "Phan Duc Long",
    email: "duclong.phan@gmail.com",
    phone: "0912001012",
    address: "102 Ly Tu Trong, Q1",
    createdAt: daysAgo(6),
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
    items: [line(byName["Đậu nành luộc"], 2)],
    total: byName["Đậu nành luộc"].price * 2,
    status: "completed",
    createdBy: staff._id,
    createdAt: daysAgo(0),
  },
  {
    code: "#104389",
    customer: customers[1]._id,
    items: [line(byName["Bánh táo"], 2), line(byName["Trà"], 2), line(byName["Burger rau"], 1)],
    total: byName["Bánh táo"].price * 2 + byName["Trà"].price * 2 + byName["Burger rau"].price,
    status: "completed",
    createdBy: staff._id,
    createdAt: daysAgo(1),
  },
  {
    code: "#788824",
    customer: customers[2]._id,
    items: [line(byName["Cà phê"], 2)],
    total: byName["Cà phê"].price * 2,
    status: "completed",
    createdBy: admin._id,
    createdAt: daysAgo(2),
  },
];

const filler = [];
const weights = [16, 14, 13, 18, 20, 16, 14];
let code = 120000;
for (let day = 0; day < 7; day += 1) {
  for (let n = 0; n < weights[day]; n += 1) {
    const product = products[(day * 3 + n) % products.length];
    const quantity = product.name === "Cà phê" || n % 3 === 0 ? 2 : 1;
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
