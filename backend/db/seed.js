const { userModel } = require("../models/userModel");
const { supplierModel } = require("../models/supplierModel");
const { productModel } = require("../models/productModel");

async function seedDatabase() {
  const userCount = await userModel.countDocuments();
  if (userCount === 0) {
    await userModel.create({
      username: "admin",
      password: "password123",
      role: "Admin",
    });
  }

  const supplierCount = await supplierModel.countDocuments();
  if (supplierCount === 0) {
    const [s1, s2] = await supplierModel.create([
      { name: "Apex Electronics", contact_info: "orders@apexelectronics.example" },
      { name: "Global Parts Co.", contact_info: "supply@globalparts.example" },
    ]);

    const products = await productModel.create([
      {
        name: "Wireless Mouse",
        sku: "SKU-WM-001",
        description: "Ergonomic 2.4GHz wireless mouse",
        price: 25,
        current_stock: 15,
        reorder_level: 10,
        stock: 25,
        supplier_id: s1._id,
      },
      {
        name: "Mechanical Keyboard",
        sku: "SKU-MK-002",
        description: "Compact tactile mechanical keyboard",
        price: 75,
        current_stock: 12,
        reorder_level: 8,
        stock: 20,
        supplier_id: s1._id,
      },
      {
        name: "USB-C Hub",
        sku: "SKU-UH-003",
        description: "7-in-1 aluminum USB-C adapter",
        price: 40,
        current_stock: 20,
        reorder_level: 10,
        stock: 30,
        supplier_id: s2._id,
      },
    ]);

    s1.productsSupplied.push(products[0]._id, products[1]._id);
    s2.productsSupplied.push(products[2]._id);
    await s1.save();
    await s2.save();
    console.log("Seeded demo user (admin / password123), 2 suppliers, and 3 products");
  }
}

module.exports = { seedDatabase };
