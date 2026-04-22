import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from './lib/firebase';

const SAMPLE_PRODUCTS = [
  {
    name: "MacBook Pro M3",
    sku: "LAP-001",
    barcode: "880123456789",
    category: "Electronics",
    price: 1999.00,
    cost: 1500.00,
    stockQuantity: 15,
    minStockLevel: 3,
    imageUrl: "https://picsum.photos/seed/mac/400/400"
  },
  {
    name: "Sony WH-1000XM5",
    sku: "AUD-023",
    barcode: "880987654321",
    category: "Electronics",
    price: 399.99,
    cost: 250.00,
    stockQuantity: 28,
    minStockLevel: 5,
    imageUrl: "https://picsum.photos/seed/sony/400/400"
  },
  {
    name: "Classic Chronograph",
    sku: "ACC-992",
    barcode: "840112233445",
    category: "Accessories",
    price: 149.50,
    cost: 45.00,
    stockQuantity: 42,
    minStockLevel: 10,
    imageUrl: "https://picsum.photos/seed/watch/400/400"
  },
  {
    name: "Mechanical Keyboard",
    sku: "PRH-772",
    barcode: "810112233446",
    category: "Electronics",
    price: 129.00,
    cost: 60.00,
    stockQuantity: 2,
    minStockLevel: 5,
    imageUrl: "https://picsum.photos/seed/keyboard/400/400"
  },
  {
    name: "Ergonomic Office Chair",
    sku: "FUR-112",
    barcode: "810112233447",
    category: "Furniture",
    price: 299.00,
    cost: 180.00,
    stockQuantity: 8,
    minStockLevel: 2,
    imageUrl: "https://picsum.photos/seed/chair/400/400"
  },
  {
    name: "Smart Coffee Mug",
    sku: "HMM-004",
    barcode: "810112233448",
    category: "General",
    price: 79.99,
    cost: 35.00,
    stockQuantity: 0,
    minStockLevel: 5,
    imageUrl: "https://picsum.photos/seed/mug/400/400"
  }
];

const SAMPLE_CUSTOMERS = [
  {
    name: "John Doe",
    email: "john@example.com",
    phone: "+1 555 0123",
    creditBalance: 50.00,
    createdAt: new Date().toISOString()
  },
  {
    name: "Sarah Smith",
    email: "sarah@example.com",
    phone: "+1 555 4567",
    creditBalance: 0.00,
    createdAt: new Date().toISOString()
  }
];

export async function seedDatabase() {
  try {
    for (const p of SAMPLE_PRODUCTS) {
      await addDoc(collection(db, 'products'), {
        ...p,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    for (const c of SAMPLE_CUSTOMERS) {
      await addDoc(collection(db, 'customers'), c);
    }
    console.log("Seeding complete!");
  } catch (error) {
    console.error("Seeding failed:", error);
  }
}
