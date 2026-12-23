import { addDays, format, subDays } from 'date-fns'
import { db } from '@/database/db'
import type {
  ActivityLog,
  AppSettings,
  AttendanceRecord,
  Branch,
  CateringContract,
  CateringEvent,
  CateringOrder,
  CateringPackage,
  CommunicationRecord,
  ComplaintRecord,
  ComplianceRecord,
  CorporateContract,
  Customer,
  CustomMenu,
  DietaryRequirement,
  DispatchRecord,
  DocumentRecord,
  Employee,
  Enquiry,
  Equipment,
  EquipmentRental,
  EquipmentReservation,
  ExpenseRecord,
  FeedbackRecord,
  FoodCategory,
  GoodsReceipt,
  InventoryItem,
  Invoice,
  JournalEntry,
  Kitchen,
  LeaveRecord,
  LedgerAccount,
  MealConsumptionRecord,
  MeasurementUnit,
  MenuItem,
  Organization,
  PaymentRecord,
  PayrollRecord,
  ProductionBatch,
  ProductionOrder,
  PurchaseOrder,
  PurchaseRequest,
  QualityChecklist,
  Quotation,
  Recipe,
  RefundRecord,
  SiteVisit,
  StaffAssignment,
  StockMovement,
  TaskItem,
  TastingAppointment,
  TransportSchedule,
  Vehicle,
  Vendor,
  Venue,
  Warehouse,
  WasteRecord,
} from '@/types/domain'
import { round2 } from '@/utils/format'

function createRng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function isoDate(offsetDays: number): string {
  const base = new Date()
  const d = offsetDays >= 0 ? addDays(base, offsetDays) : subDays(base, Math.abs(offsetDays))
  return format(d, 'yyyy-MM-dd')
}

function isoTimestamp(offsetDays: number): string {
  const base = new Date()
  const d = offsetDays >= 0 ? addDays(base, offsetDays) : subDays(base, Math.abs(offsetDays))
  return d.toISOString()
}

function detUuid(prefix: string, index: number): string {
  return `${prefix}-${String(index).padStart(4, '0')}-4000-8000-000000000001`
}

function baseFields(prefix: string, codePrefix: string, index: number, offsetDays = -30) {
  const ts = isoTimestamp(offsetDays)
  return {
    id: detUuid(prefix, index),
    code: `${codePrefix}-${String(index).padStart(4, '0')}`,
    createdAt: ts,
    updatedAt: ts,
    createdBy: 'Admin Demo',
    updatedBy: 'Admin Demo',
    archived: false,
    version: 1,
  }
}

export const SEED_META = { version: 1, companyName: 'Annapoorna Heritage Caterers (Demo)' }

export async function ensureSeeded(): Promise<boolean> {
  const count = await db.organizations.count()
  if (count > 0) return false
  await seedDatabase()
  return true
}

export async function resetAndReseedDatabase(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear()
    }
  })
  await seedDatabase()
}

export async function seedDatabase(): Promise<void> {
  const rng = createRng(20261223)
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)]
  const randInt = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  const cities = [
    'Gobichettipalayam',
    'Sathyamangalam',
    'Erode',
    'Coimbatore',
    'Tiruppur',
    'Salem',
    'Namakkal',
    'Karur',
    'Chennai',
    'Madurai',
    'Theni',
    'Dindigul',
    'Tiruchirappalli',
    'Thanjavur',
  ] as const

  const firstNames = [
    'Aravind', 'Karthik', 'Senthil', 'Murugan', 'Prakash', 'Vignesh', 'Suresh', 'Ramesh',
    'Balaji', 'Dinesh', 'Naveen', 'Saravanan', 'Manoj', 'Deepak', 'Ashok', 'Rajesh',
    'Kavitha', 'Priya', 'Lakshmi', 'Meenakshi', 'Revathi', 'Anitha', 'Divya', 'Gayathri',
    'Shanthi', 'Brinda', 'Deepa', 'Sujatha', 'Nandhini', 'Valli', 'Kamala', 'Janani',
  ] as const

  const lastNames = [
    'Subramanian', 'Sundaram', 'Natarajan', 'Krishnamurthy', 'Venkatesan', 'Palanisamy',
    'Balasubramanian', 'Thangavel', 'Ramasamy', 'Selvam', 'Muthusamy', 'Ganesan',
    'Shanmugam', 'Govindaraj', 'Chinnasamy', 'Periyasamy', 'Kandasamy', 'Manickam',
  ] as const

  const corpNames = [
    'Kaveri Textiles Pvt Ltd', 'Kongu Precision Tools', 'Velliangiri Agro Foods',
    'Sri Sakthi Spinning Mills', 'Noyyal Tech Parks', 'Bannari Logistics India',
    'Cheran Medical College', 'Pandian Motors Erode', 'Marudham Software Systems',
    'Thirumalai Packaging Ltd', 'Karpagam Polymers', 'Pallava Engineering Works',
    'Amaravathi Garments', 'Thamirabarani Dairy Co', 'Siruvani IT Solutions',
    'Velan Auto Components', 'Agni Steel Fabricators', 'Bharathi Public School',
    'Kurinji Multi-Speciality Hospital', 'Aavin Cooperative Partner Unit',
  ] as const

  const org: Organization = {
    ...baseFields('org', 'ORG', 1, -365),
    name: 'Annapoorna Heritage Caterers',
    legalName: 'Annapoorna Heritage Catering Services Pvt. Ltd. (Fictional Demo)',
    tagline: 'Authentic Tamil Nadu Hospitality & Event Catering',
    address: '42, Cutchery Road, Near Bus Stand',
    city: 'Gobichettipalayam',
    state: 'Tamil Nadu',
    pinCode: '638452',
    phone: '+91 98422 00100',
    email: 'hello@annapoorna-demo.example',
    website: 'https://www.legendaryone.in/',
    gstinDemo: '33AAACA0000A1Z5 (Demo)',
    authorizedSignatory: 'M. Sundaram, Managing Director',
    invoiceFooter: 'Thank you for choosing Annapoorna Heritage Caterers. This is a demonstration document.',
  }

  const branchData = [
    { name: 'Gobichettipalayam HQ', city: 'Gobichettipalayam', district: 'Erode', manager: 'M. Sundaram' },
    { name: 'Erode Central Branch', city: 'Erode', district: 'Erode', manager: 'R. Senthilkumar' },
    { name: 'Coimbatore West Branch', city: 'Coimbatore', district: 'Coimbatore', manager: 'K. Kavitha' },
    { name: 'Chennai South Branch', city: 'Chennai', district: 'Chennai', manager: 'S. Balaji' },
  ]
  const branches: Branch[] = branchData.map((b, i) => ({
    ...baseFields('brn', 'BRN', i + 1, -360),
    name: b.name,
    city: b.city,
    district: b.district,
    address: `${12 + i * 7}, Main Arterial Road, ${b.city}`,
    phone: `+91 98422 0010${i + 1}`,
    managerName: b.manager,
    kitchenId: detUuid('kit', i + 1),
    warehouseId: detUuid('whs', i + 1),
    status: 'Active',
  }))

  const stations = [
    'Vegetable Preparation',
    'Non-Vegetarian Preparation',
    'Main Kitchen',
    'Breakfast Section',
    'Biryani Section',
    'Sweet Section',
    'Beverage Section',
    'Packing Section',
  ]

  const kitchens: Kitchen[] = branches.map((b, i) => ({
    ...baseFields('kit', 'KIT', i + 1, -350),
    name: `${b.city} Central Kitchen`,
    branchId: b.id,
    capacityMealsPerDay: 2500 + i * 1000,
    headChefName: ['Chef Palanisamy', 'Chef Murugan', 'Chef Selvam', 'Chef Rajesh'][i],
    stations,
    status: 'Active',
  }))

  const whCats: Warehouse['category'][] = [
    'Main Warehouse', 'Dry Goods Store', 'Vegetable Store', 'Cold Storage Register', 'Kitchen Store', 'Equipment Store',
  ]
  const warehouses: Warehouse[] = whCats.map((cat, i) => ({
    ...baseFields('whs', 'WHS', i + 1, -340),
    name: `${branches[i % branches.length].city} ${cat}`,
    branchId: branches[i % branches.length].id,
    category: cat,
    locationDescription: `Block ${String.fromCharCode(65 + i)}, Ground Floor Bay ${i + 1}`,
    managerName: pick(['Storekeeper Ganesan', 'Storekeeper Mani', 'Storekeeper Kumar', 'Storekeeper Velu']),
    capacityNotes: `${800 + i * 350} sq ft storage bay`,
    status: 'Active',
  }))

  const foodCategoryDefs: Array<[string, string]> = [
    ['Welcome Drinks', 'வரவேற்பு பானங்கள்'],
    ['South Indian Breakfast', 'தென்னிந்திய காலை உணவு'],
    ['Soups', 'சூப் வகைகள்'],
    ['Starters', 'தொடக்க உணவுகள்'],
    ['Traditional South Indian Meals', 'பாரம்பரிய தென்னிந்திய உணவு'],
    ['Vegetarian Main Course', 'சைவ பிரதான உணவு'],
    ['Non-Vegetarian Main Course', 'அசைவ பிரதான உணவு'],
    ['Biryani', 'பிரியாணி வகைகள்'],
    ['Rice Varieties', 'சாத வகைகள்'],
    ['Bread Varieties', 'ரொட்டி வகைகள்'],
    ['Side Dishes', 'துணை உணவுகள்'],
    ['Sweets', 'இனிப்புகள்'],
    ['Desserts', 'டெசர்ட் வகைகள்'],
    ['Snacks', 'சிற்றுண்டி வகைகள்'],
    ['Beverages', 'பானங்கள்'],
    ['Live Counters', 'நேரடி சமையல் கவுண்டர்கள்'],
  ]

  const foodCategories: FoodCategory[] = foodCategoryDefs.map(([en, ta], i) => ({
    ...baseFields('fcat', 'CAT', i + 1, -300),
    name: en,
    nameTamil: ta,
    description: `${en} prepared for weddings, corporate events and gatherings.`,
    displayOrder: i + 1,
    status: 'Active',
  }))

  // Core Tamil Nadu dishes with realistic costs and prices
  const dishSeed: Array<{
    name: string; ta: string; cat: number; diet: MenuItem['dietType']; cost: number; price: number; allergens?: string[]; unit?: MeasurementUnit; size?: number
  }> = [
    { name: 'Idli', ta: 'இட்லி', cat: 1, diet: 'Vegetarian', cost: 12, price: 32, unit: 'pcs', size: 2 },
    { name: 'Masala Dosa', ta: 'மசாலா தோசை', cat: 1, diet: 'Vegetarian', cost: 24, price: 65, unit: 'pcs', size: 1 },
    { name: 'Ven Pongal', ta: 'வெண் பொங்கல்', cat: 1, diet: 'Vegetarian', cost: 20, price: 55, allergens: ['Dairy', 'Nuts'], unit: 'g', size: 200 },
    { name: 'Medu Vadai', ta: 'மெது வடை', cat: 1, diet: 'Vegetarian', cost: 10, price: 28, unit: 'pcs', size: 1 },
    { name: 'Poori Masala', ta: 'பூரி மசாலா', cat: 1, diet: 'Vegetarian', cost: 22, price: 60, allergens: ['Gluten'], unit: 'pcs', size: 2 },
    { name: 'Rava Upma', ta: 'ரவா உப்புமா', cat: 1, diet: 'Vegetarian', cost: 16, price: 42, allergens: ['Gluten', 'Nuts'], unit: 'g', size: 180 },
    { name: 'Sambar', ta: 'சாம்பார்', cat: 10, diet: 'Vegan', cost: 10, price: 25, unit: 'ml', size: 150 },
    { name: 'Coconut Chutney', ta: 'தேங்காய் சட்னி', cat: 10, diet: 'Vegan', cost: 8, price: 20, unit: 'ml', size: 60 },
    { name: 'Tomato Chutney', ta: 'தக்காளி சட்னி', cat: 10, diet: 'Vegan', cost: 7, price: 18, unit: 'ml', size: 60 },
    { name: 'Vegetable Kurma', ta: 'காய்கறி குருமா', cat: 5, diet: 'Vegetarian', cost: 24, price: 65, allergens: ['Nuts'], unit: 'ml', size: 160 },
    { name: 'Parotta', ta: 'பரோட்டா', cat: 9, diet: 'Vegetarian', cost: 16, price: 45, allergens: ['Gluten'], unit: 'pcs', size: 2 },
    { name: 'Chapati', ta: 'சப்பாத்தி', cat: 9, diet: 'Vegan', cost: 12, price: 32, allergens: ['Gluten'], unit: 'pcs', size: 2 },
    { name: 'Vegetable Biryani', ta: 'காய்கறி பிரியாணி', cat: 7, diet: 'Vegetarian', cost: 48, price: 130, unit: 'g', size: 320 },
    { name: 'Mushroom Biryani', ta: 'காளான் பிரியாணி', cat: 7, diet: 'Vegetarian', cost: 58, price: 155, unit: 'g', size: 320 },
    { name: 'Chicken Biryani', ta: 'சிக்கன் பிரியாணி', cat: 7, diet: 'Non-Vegetarian', cost: 92, price: 220, unit: 'g', size: 350 },
    { name: 'Mutton Biryani', ta: 'மட்டன் பிரியாணி', cat: 7, diet: 'Non-Vegetarian', cost: 155, price: 340, unit: 'g', size: 350 },
    { name: 'Sambar Rice', ta: 'சாம்பார் சாதம்', cat: 8, diet: 'Vegetarian', cost: 24, price: 65, allergens: ['Dairy'], unit: 'g', size: 260 },
    { name: 'Curd Rice', ta: 'தயிர் சாதம்', cat: 8, diet: 'Vegetarian', cost: 18, price: 48, allergens: ['Dairy'], unit: 'g', size: 240 },
    { name: 'Lemon Rice', ta: 'எலுமிச்சை சாதம்', cat: 8, diet: 'Vegan', cost: 16, price: 45, allergens: ['Nuts'], unit: 'g', size: 220 },
    { name: 'Pepper Rasam', ta: 'மிளகு ரசம்', cat: 4, diet: 'Vegan', cost: 6, price: 18, unit: 'ml', size: 120 },
    { name: 'Beans Poriyal', ta: 'பீன்ஸ் பொரியல்', cat: 10, diet: 'Vegan', cost: 14, price: 36, unit: 'g', size: 100 },
    { name: 'Mixed Veg Kootu', ta: 'கூட்டு', cat: 10, diet: 'Vegan', cost: 16, price: 40, unit: 'g', size: 120 },
    { name: 'Avial', ta: 'அவியல்', cat: 4, diet: 'Vegetarian', cost: 22, price: 58, allergens: ['Dairy'], unit: 'g', size: 120 },
    { name: 'Appalam', ta: 'அப்பளம்', cat: 10, diet: 'Vegan', cost: 4, price: 12, unit: 'pcs', size: 2 },
    { name: 'Semiya Payasam', ta: 'சேமியா பாயசம்', cat: 11, diet: 'Vegetarian', cost: 20, price: 52, allergens: ['Dairy', 'Nuts', 'Gluten'], unit: 'ml', size: 140 },
    { name: 'Rava Kesari', ta: 'ரவா கேசரி', cat: 11, diet: 'Vegetarian', cost: 16, price: 42, allergens: ['Dairy', 'Nuts', 'Gluten'], unit: 'g', size: 100 },
    { name: 'Mysore Pak', ta: 'மைசூர் பாக்', cat: 11, diet: 'Vegetarian', cost: 26, price: 65, allergens: ['Dairy'], unit: 'pcs', size: 1 },
    { name: 'Tirupathi Laddu Style', ta: 'லட்டு', cat: 11, diet: 'Vegetarian', cost: 22, price: 55, allergens: ['Dairy', 'Nuts'], unit: 'pcs', size: 1 },
    { name: 'Gulab Jamun', ta: 'குலாப் ஜாமுன்', cat: 12, diet: 'Vegetarian', cost: 20, price: 50, allergens: ['Dairy', 'Gluten'], unit: 'pcs', size: 2 },
    { name: 'Vanilla Ice Cream', ta: 'வெண்ணிலா ஐஸ்கிரீம்', cat: 12, diet: 'Vegetarian', cost: 18, price: 45, allergens: ['Dairy'], unit: 'g', size: 100 },
    { name: 'Kumbakonam Filter Coffee', ta: 'பில்டர் காபி', cat: 14, diet: 'Vegetarian', cost: 12, price: 32, allergens: ['Dairy'], unit: 'ml', size: 120 },
    { name: 'Fresh Watermelon Juice', ta: 'தர்பூசணி ஜூஸ்', cat: 0, diet: 'Vegan', cost: 14, price: 38, unit: 'ml', size: 200 },
    { name: 'Rose Milk', ta: 'ரோஸ் மில்க்', cat: 0, diet: 'Vegetarian', cost: 15, price: 42, allergens: ['Dairy'], unit: 'ml', size: 200 },
    { name: 'Paneer Tikka', ta: 'பன்னீர் டிக்கா', cat: 3, diet: 'Vegetarian', cost: 52, price: 135, allergens: ['Dairy'], unit: 'pcs', size: 4 },
    { name: 'Gobi 65', ta: 'கோபி 65', cat: 3, diet: 'Vegan', cost: 28, price: 78, unit: 'g', size: 120 },
    { name: 'Chicken 65', ta: 'சிக்கன் 65', cat: 3, diet: 'Non-Vegetarian', cost: 68, price: 165, unit: 'g', size: 150 },
    { name: 'Chettinad Chicken Curry', ta: 'செட்டிநாடு சிக்கன் குழம்பு', cat: 6, diet: 'Non-Vegetarian', cost: 78, price: 195, unit: 'g', size: 180 },
    { name: 'Mutton Chukka', ta: 'மட்டன் சுக்கா', cat: 6, diet: 'Non-Vegetarian', cost: 135, price: 295, unit: 'g', size: 150 },
    { name: 'Tomato Basil Soup', ta: 'தக்காளி சூப்', cat: 2, diet: 'Vegan', cost: 16, price: 48, unit: 'ml', size: 180 },
    { name: 'Sweet Corn Soup', ta: 'சோள சூப்', cat: 2, diet: 'Vegan', cost: 18, price: 52, unit: 'ml', size: 180 },
    { name: 'Kara Kozhukattai', ta: 'கார கொழுக்கட்டை', cat: 13, diet: 'Vegan', cost: 14, price: 38, unit: 'pcs', size: 3 },
    { name: 'Banana Bajji', ta: 'வாழைக்காய் பஜ்ஜி', cat: 13, diet: 'Vegan', cost: 10, price: 28, unit: 'pcs', size: 2 },
    { name: 'Live Appam Counter', ta: 'நேரடி ஆப்பம் கவுண்டர்', cat: 15, diet: 'Vegan', cost: 28, price: 75, unit: 'pcs', size: 2 },
    { name: 'Live Dosa Counter', ta: 'நேரடி தோசை கவுண்டர்', cat: 15, diet: 'Vegetarian', cost: 32, price: 85, unit: 'pcs', size: 1 },
    { name: 'Butter Naan', ta: 'பட்டர் நான்', cat: 9, diet: 'Vegetarian', cost: 18, price: 48, allergens: ['Gluten', 'Dairy'], unit: 'pcs', size: 1 },
    { name: 'Paneer Butter Masala', ta: 'பன்னீர் பட்டர் மசாலா', cat: 5, diet: 'Vegetarian', cost: 56, price: 148, allergens: ['Dairy', 'Nuts'], unit: 'g', size: 160 },
    { name: 'Traditional Elai Sappadu', ta: 'பாரம்பரிய இலை சாப்பாடு', cat: 4, diet: 'Vegetarian', cost: 125, price: 290, allergens: ['Dairy'], unit: 'tray', size: 1 },
    { name: 'Badam Milk', ta: 'பாதாம் பால்', cat: 14, diet: 'Vegetarian', cost: 24, price: 62, allergens: ['Dairy', 'Nuts'], unit: 'ml', size: 160 },
  ]

  const menuItems: MenuItem[] = dishSeed.map((d, i) => ({
    ...baseFields('mnu', 'MNU', i + 1, -240),
    name: d.name,
    nameTamil: d.ta,
    categoryId: foodCategories[d.cat].id,
    categoryName: foodCategories[d.cat].name,
    cuisine: d.cat <= 1 || d.cat === 4 || d.cat === 10 ? 'South Indian' : d.cat === 7 ? 'Biryani Specialty' : 'Indian Catering',
    dietType: d.diet,
    description: `Prepared fresh by our ${foodCategories[d.cat].name.toLowerCase()} team for events.`,
    servingSize: d.size ?? 1,
    servingUnit: d.unit ?? 'pcs',
    estimatedCost: d.cost,
    sellingPrice: d.price,
    recipeId: detUuid('rcp', i + 1),
    prepMinutes: 25 + (i % 5) * 15,
    allergens: d.allergens ?? [],
    available: true,
    status: 'Active',
  }))

  // Vendors
  const vendorCats = [
    'Grocery Supplier', 'Vegetable Supplier', 'Fruit Supplier', 'Dairy Supplier',
    'Meat Supplier', 'Beverage Supplier', 'Packaging Supplier', 'Equipment Rental Vendor', 'Transport Vendor',
  ]
  const vendors: Vendor[] = Array.from({ length: 24 }, (_, i) => ({
    ...baseFields('vnd', 'VND', i + 1, -220),
    name: `${['Sri', 'Kongu', 'Kaveri', 'Annai', 'Velliangiri', 'Bannari'][i % 6]} ${vendorCats[i % vendorCats.length].split(' ')[0]} Traders ${i + 1}`,
    companyName: `${cities[i % cities.length]} Supplies Pvt Ltd`,
    category: vendorCats[i % vendorCats.length],
    contactPerson: `${pick(firstNames)} ${pick(lastNames)}`,
    mobile: `+91 984${randInt(1000000, 9999999)}`,
    email: `vendor${i + 1}@demo-supplies.example`,
    address: `${20 + i}, Market Street`,
    city: cities[i % cities.length],
    gstin: `33AABCV${String(1000 + i)}A1Z${i % 9}`,
    paymentTerms: pick(['Net 7 Days', 'Net 15 Days', 'Net 30 Days', 'Cash on Delivery']),
    creditLimit: randInt(50, 400) * 1000,
    avgDeliveryDays: randInt(1, 5),
    outstandingBalance: randInt(0, 65) * 1000,
    ratingScore: round2(3.6 + rng() * 1.3),
    status: 'Active',
  }))

  // Inventory items (raw materials with realistic stock & low-stock examples)
  const rawMaterialDefs: Array<[string, string, MeasurementUnit, number, number, number]> = [
    ['Ponni Raw Rice', 'Rice', 'kg', 58, 850, 200],
    ['Seeraga Samba Rice', 'Rice', 'kg', 96, 420, 120],
    ['Basmati Rice', 'Rice', 'kg', 105, 310, 100],
    ['Toor Dal', 'Pulses', 'kg', 142, 180, 60],
    ['Urad Dal (Whole)', 'Pulses', 'kg', 136, 150, 50],
    ['Chana Dal', 'Pulses', 'kg', 92, 110, 40],
    ['Moong Dal', 'Pulses', 'kg', 118, 95, 35],
    ['Semolina (Rava)', 'Flour', 'kg', 52, 120, 40],
    ['Maida Flour', 'Flour', 'kg', 44, 140, 45],
    ['Wheat Flour (Atta)', 'Flour', 'kg', 48, 160, 50],
    ['Gram Flour (Besan)', 'Flour', 'kg', 98, 70, 30],
    ['Groundnut Oil (Cold Pressed)', 'Cooking Oils', 'l', 188, 220, 60],
    ['Sunflower Oil', 'Cooking Oils', 'l', 138, 260, 80],
    ['Pure Cow Ghee', 'Dairy Products', 'kg', 620, 42, 20],
    ['Fresh Full Cream Milk', 'Dairy Products', 'l', 60, 180, 60],
    ['Fresh Curd', 'Dairy Products', 'kg', 64, 95, 35],
    ['Paneer Block', 'Dairy Products', 'kg', 340, 38, 25],
    ['Sambar Onion (Small)', 'Vegetables', 'kg', 46, 140, 50],
    ['Big Onion', 'Vegetables', 'kg', 32, 320, 100],
    ['Country Tomato', 'Vegetables', 'kg', 28, 210, 80],
    ['Potato', 'Vegetables', 'kg', 34, 190, 60],
    ['Carrot', 'Vegetables', 'kg', 48, 80, 35],
    ['French Beans', 'Vegetables', 'kg', 56, 65, 30],
    ['Fresh Coconut', 'Vegetables', 'pcs', 28, 240, 100],
    ['Fresh Chicken (Dressed)', 'Meat and Poultry', 'kg', 225, 110, 40],
    ['Fresh Mutton', 'Meat and Poultry', 'kg', 780, 48, 25],
    ['Turmeric Powder', 'Spices', 'kg', 210, 22, 10],
    ['Red Chilli Powder', 'Spices', 'kg', 260, 34, 12],
    ['Coriander Powder', 'Spices', 'kg', 195, 30, 12],
    ['Garam Masala Blend', 'Spices', 'kg', 540, 14, 10],
    ['Cardamom Green', 'Spices', 'kg', 2200, 3.5, 4],
    ['Cashew Nuts (W320)', 'Dry Fruits', 'kg', 840, 18, 12],
    ['Golden Raisins', 'Dry Fruits', 'kg', 320, 16, 10],
    ['White Sugar', 'Groceries', 'kg', 44, 240, 80],
    ['Filter Coffee Powder', 'Beverages', 'kg', 580, 20, 10],
    ['Banana Leaves (Full)', 'Packaging Materials', 'pcs', 6, 1200, 400],
    ['Food Parcel Box (500ml)', 'Packaging Materials', 'pcs', 9, 1500, 500],
    ['Commercial LPG Cylinder (19kg)', 'Cooking Fuel Records', 'pcs', 1820, 18, 10],
    ['Watermelon', 'Fruits', 'kg', 26, 90, 40],
    ['Fresh Lime', 'Fruits', 'pcs', 4, 420, 150],
  ]

  const inventoryItems: InventoryItem[] = rawMaterialDefs.map(([name, cat, unit, cost, stock, min], i) => {
    const wh = warehouses[i % warehouses.length]
    const reserved = round2(stock * (rng() * 0.25))
    return {
      ...baseFields('inv', 'INV', i + 1, -180),
      name,
      category: cat,
      baseUnit: unit,
      purchaseUnit: unit,
      conversionFactor: 1,
      warehouseId: wh.id,
      warehouseName: wh.name,
      openingStock: round2(stock * 1.1),
      currentStock: round2(i % 7 === 0 ? min * 0.7 : stock),
      reservedStock: reserved,
      minimumStock: min,
      reorderQty: round2(min * 2),
      avgUnitCost: cost,
      expiryDate: cat === 'Vegetables' || cat === 'Meat and Poultry' || cat === 'Dairy Products' ? isoDate(i % 9 === 0 ? 2 : randInt(5, 25)) : isoDate(randInt(90, 300)),
      batchTracked: true,
      preferredVendorId: vendors[i % vendors.length].id,
      status: 'Active',
    }
  })

  // Recipes linked to real inventory items
  const recipes: Recipe[] = menuItems.slice(0, 24).map((item, i) => {
    const mainIng = inventoryItems[i % 15]
    const oilIng = inventoryItems[11]
    const spiceIng = inventoryItems[26 + (i % 4)]
    const onionIng = inventoryItems[18]
    const baseServings = 10
    const lines = [
      { inventoryItemId: mainIng.id, itemName: mainIng.name, baseQuantity: 1.5, unit: mainIng.baseUnit, unitCost: mainIng.avgUnitCost, yieldPercent: 95, prepLossPercent: 3 },
      { inventoryItemId: onionIng.id, itemName: onionIng.name, baseQuantity: 0.4, unit: onionIng.baseUnit, unitCost: onionIng.avgUnitCost, yieldPercent: 90, prepLossPercent: 5 },
      { inventoryItemId: oilIng.id, itemName: oilIng.name, baseQuantity: 0.15, unit: oilIng.baseUnit, unitCost: oilIng.avgUnitCost, yieldPercent: 100, prepLossPercent: 0 },
      { inventoryItemId: spiceIng.id, itemName: spiceIng.name, baseQuantity: 0.05, unit: spiceIng.baseUnit, unitCost: spiceIng.avgUnitCost, yieldPercent: 100, prepLossPercent: 0 },
    ]
    const estimatedCost = round2(lines.reduce((s, l) => s + l.baseQuantity * l.unitCost, 0))
    return {
      ...baseFields('rcp', 'RCP', i + 1, -200),
      name: `${item.name} — Standard Catering Recipe`,
      menuItemId: item.id,
      cuisine: item.cuisine,
      baseServings,
      recipeVersion: 'v1.0',
      prepMethod: `Prepare fresh ${item.name} using standardized spice ratios. Scale linearly by guest count.`,
      prepMinutes: item.prepMinutes,
      cookMinutes: 30 + (i % 4) * 15,
      requiredEquipment: ['Commercial Burner', 'Heavy Bottom Vessel', 'Serving Ladles'],
      ingredients: lines,
      estimatedYield: baseServings,
      estimatedCost,
      costPerServing: round2(estimatedCost / baseServings),
      status: 'Active',
    }
  })

  // Catering Packages
  const pkgDefs: Array<[string, string, number, number, number[]]> = [
    ['Traditional Wedding Breakfast', 'Wedding', 165, 95, [0, 1, 2, 3, 6, 7, 25, 30]],
    ['Traditional Wedding Lunch (Elai Sappadu)', 'Wedding', 340, 175, [16, 17, 18, 19, 20, 21, 22, 23, 24, 26]],
    ['Premium Reception Dinner Buffet', 'Reception', 520, 270, [32, 33, 34, 44, 45, 13, 17, 28, 29]],
    ['Royal Non-Veg Biryani Feast', 'Non-Vegetarian', 480, 260, [14, 15, 35, 36, 37, 28, 29, 32]],
    ['Corporate Executive Lunch', 'Corporate', 240, 125, [11, 9, 12, 17, 20, 23, 28]],
    ['Corporate Breakfast Box', 'Corporate', 135, 72, [0, 2, 3, 6, 7, 30]],
    ['Birthday Celebration Dinner', 'Private Party', 380, 195, [31, 34, 44, 45, 12, 28, 29]],
    ['Temple Annadhanam Package', 'Religious', 145, 78, [16, 17, 18, 20, 23, 25]],
    ['Industrial Canteen Daily Meal', 'Industrial', 95, 55, [16, 19, 20, 21, 23]],
    ['Engagement Evening High Tea', 'Engagement', 210, 105, [40, 41, 26, 27, 30, 32]],
  ]

  const packages: CateringPackage[] = pkgDefs.map(([name, cat, price, cost, idxs], i) => ({
    ...baseFields('pkg', 'PKG', i + 1, -190),
    name,
    category: cat,
    description: `Curated ${cat.toLowerCase()} catering package with customizable dishes and service staff.`,
    pricingModel: 'Per Person',
    menuItemIds: idxs.map((idx) => menuItems[idx % menuItems.length].id),
    minGuests: cat === 'Corporate' ? 40 : 100,
    maxGuests: 3000,
    standardPrice: price,
    estimatedCost: cost,
    includedStaffCount: 4 + (i % 6),
    includedEquipment: ['Chafing Dishes', 'Serving Counters', 'Plates & Tumblers'],
    transportIncluded: price >= 240,
    setupIncluded: true,
    additionalCharges: 0,
    status: 'Active',
  }))

  // Venues
  const venueCats = ['Marriage Hall', 'Convention Centre', 'Banquet Hall', 'Corporate Office', 'Outdoor Venue', 'Temple Premises']
  const venueNames = [
    'Sri Lakshmi Thirumana Mandapam', 'Kongu Kalai Arangam', 'Kaveri Grand Convention Centre',
    'Sakthi Palace Hall', 'Noyyal Banquet Suites', 'Annai Meenakshi Mandapam',
    'Emerald Garden Lawn', 'Velliangiri Heritage Hall', 'Cheran Executive Hall',
    'Marudham Corporate Atrium', 'Thangavel Kalyana Mandapam', 'Royal Banyan Courtyard',
    'Cauvery Riverfront Venue', 'Surya Convention Hall', 'Sri Murugan Sabha',
  ]
  const venues: Venue[] = Array.from({ length: 24 }, (_, i) => ({
    ...baseFields('ven', 'VEN', i + 1, -180),
    name: `${venueNames[i % venueNames.length]}${i >= venueNames.length ? ' II' : ''}`,
    category: venueCats[i % venueCats.length],
    address: `${15 + i * 3}, Bypass Road`,
    city: cities[i % cities.length],
    district: cities[i % cities.length],
    contactPerson: `${pick(firstNames)} ${pick(lastNames)}`,
    mobile: `+91 944${randInt(1000000, 9999999)}`,
    guestCapacity: [350, 500, 800, 1200, 1800, 2500][i % 6],
    diningCapacity: [180, 250, 400, 600, 900, 1200][i % 6],
    kitchenAvailable: i % 5 !== 4,
    facilities: ['Parking', 'Power Backup', 'Water Supply', 'Loading Bay'],
    status: undefined,
  })) as Venue[]

  // Customers (60 realistic synthetic customers including 20 corporate)
  const customerTypes: Customer['type'][] = [
    'Individual', 'Family', 'Wedding Planner', 'Event Organizer', 'Religious Organization', 'Educational Institution',
  ]
  const customers: Customer[] = Array.from({ length: 60 }, (_, i) => {
    const isCorp = i < 20
    const city = cities[i % cities.length]
    const person = `${pick(firstNames)} ${pick(lastNames)}`
    const name = isCorp ? corpNames[i] : person
    return {
      ...baseFields('cus', 'CUS', i + 1, -randInt(20, 300)),
      name,
      organizationName: isCorp ? name : undefined,
      type: isCorp ? 'Corporate' : customerTypes[i % customerTypes.length],
      contactPerson: person,
      mobile: `+91 984${randInt(1000000, 9999999)}`,
      email: `${name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14)}${i}@demo.example`,
      address: `${10 + i}, ${['Avinashi Road', 'Mettur Road', 'Gandhi Nagar', 'Perundurai Road', 'Anna Salai'][i % 5]}`,
      city,
      district: city,
      state: 'Tamil Nadu',
      pinCode: `638${String(100 + i).slice(0, 3)}`,
      gstin: isCorp ? `33AAACC${String(1000 + i)}B1Z${i % 9}` : undefined,
      foodPreference: pick(['Vegetarian', 'Non-Vegetarian', 'Both', 'Jain']),
      communicationPreference: pick(['Phone', 'WhatsApp Record', 'Email Draft']),
      source: pick(['Referral', 'Walk-in', 'Phone Enquiry', 'Existing Customer', 'Event Planner']),
      assignedExecutive: pick(['Aravind S', 'Priya K', 'Karthik R', 'Divya M']),
      status: i % 8 === 0 ? 'VIP' : 'Active',
      branchId: branches[i % branches.length].id,
    }
  })

  // Employees & Chefs
  const empRoles: Array<[string, string, number]> = [
    ['Head Chef', 'Kitchen', 1800],
    ['Biryani Master', 'Kitchen', 1650],
    ['Sweet Master', 'Kitchen', 1500],
    ['Assistant Chef', 'Kitchen', 950],
    ['Kitchen Assistant', 'Kitchen', 650],
    ['Service Supervisor', 'Service', 1100],
    ['Catering Service Staff', 'Service', 700],
    ['Driver', 'Transport', 850],
    ['Event Coordinator', 'Events', 1200],
    ['Sales Executive', 'Sales', 1150],
    ['Storekeeper', 'Inventory', 900],
    ['Accountant', 'Finance', 1350],
  ]
  const employees: Employee[] = Array.from({ length: 36 }, (_, i) => {
    const [designation, dept, wage] = empRoles[i % empRoles.length]
    return {
      ...baseFields('emp', 'EMP', i + 1, -300),
      fullName: `${pick(firstNames)} ${pick(lastNames)}`,
      designation,
      department: dept,
      branchId: branches[i % branches.length].id,
      mobile: `+91 978${randInt(1000000, 9999999)}`,
      email: `staff${i + 1}@annapoorna-demo.example`,
      joiningDate: isoDate(-randInt(90, 900)),
      employmentType: i % 5 === 0 ? 'Daily Wage' : i % 7 === 0 ? 'Contract' : 'Full-Time',
      skills: dept === 'Kitchen' ? ['South Indian', 'Bulk Cooking'] : ['Hospitality', 'Event Setup'],
      specialization: dept === 'Kitchen' ? ['Traditional Meals', 'Biryani', 'Sweets', 'Tiffin'][i % 4] : undefined,
      kitchenStation: dept === 'Kitchen' ? stations[i % stations.length] : undefined,
      dailyWage: wage,
      hourlyCost: round2(wage / 8),
      availability: i % 9 === 0 ? 'On Leave' : 'Available',
      status: 'Active',
    }
  })
  const chefs = employees.filter((e) => e.department === 'Kitchen')

  // Custom Menus
  const customMenus: CustomMenu[] = Array.from({ length: 8 }, (_, i) => {
    const cust = customers[i]
    const bGuests = 250 + i * 30
    const lGuests = 500 + i * 50
    const cost = bGuests * 95 + lGuests * 175
    const sell = bGuests * 165 + lGuests * 340
    return {
      ...baseFields('cmn', 'CMN', i + 1, -randInt(2, 40)),
      name: `${cust.name} — Custom Event Menu`,
      customerId: cust.id,
      customerName: cust.name,
      eventCategory: i % 2 === 0 ? 'Wedding' : 'Corporate',
      sessions: [
        { id: `sess-b-${i}`, name: 'Breakfast', guestCount: bGuests, startTime: '07:30', menuItemIds: [menuItems[0].id, menuItems[2].id, menuItems[3].id, menuItems[30].id] },
        { id: `sess-l-${i}`, name: 'Lunch', guestCount: lGuests, startTime: '12:30', menuItemIds: [menuItems[16].id, menuItems[17].id, menuItems[20].id, menuItems[22].id, menuItems[24].id] },
      ],
      totalEstimatedCost: cost,
      totalSellingPrice: sell,
      status: i < 3 ? 'Template' : 'Approved',
    }
  })

  // Dietary Requirements
  const dietaryRequirements: DietaryRequirement[] = Array.from({ length: 10 }, (_, i) => ({
    ...baseFields('die', 'DIE', i + 1, -randInt(1, 30)),
    customerId: customers[i].id,
    customerName: customers[i].name,
    category: (['Jain Food', 'No Onion and Garlic', 'Nut Allergy Declaration', 'Dairy-Free Request', 'Vegan'] as const)[i % 5],
    declaredDetails: i % 5 === 2 ? 'Customer declared peanut/cashew sensitivity for 8 guests.' : 'Prepare in separate vessel with dedicated ladles.',
    guestCount: randInt(5, 45),
    conflictFlagged: i % 3 === 0,
    conflictNotes: i % 3 === 0 ? 'Selected Payasam & Kesari contain nuts/dairy — kitchen review required.' : undefined,
    assignedReviewer: chefs[i % chefs.length].fullName,
    reviewConfirmed: i % 2 === 0,
    status: i % 3 === 0 ? 'Attention Required' : i % 2 === 0 ? 'Reviewed' : 'Pending Review',
  }))

  // Enquiries
  const leadStatuses: Enquiry['status'][] = [
    'New Enquiry', 'Contacted', 'Requirements Collected', 'Site Visit Scheduled',
    'Food Tasting Scheduled', 'Quotation Prepared', 'Quotation Submitted', 'Negotiation', 'Confirmed', 'Lost',
  ]
  const enquiries: Enquiry[] = Array.from({ length: 30 }, (_, i) => {
    const cust = customers[i % customers.length]
    const guests = [150, 250, 400, 600, 850, 1200][i % 6]
    return {
      ...baseFields('enq', 'ENQ', i + 1, -randInt(1, 45)),
      customerId: cust.id,
      customerName: cust.name,
      mobile: cust.mobile,
      email: cust.email,
      source: cust.source,
      eventCategory: pick(['Wedding', 'Wedding Reception', 'Corporate Conference', 'Birthday Party', 'Engagement', 'Housewarming']),
      eventDate: isoDate(randInt(4, 90)),
      venueName: venues[i % venues.length].name,
      estimatedGuests: guests,
      mealSessions: ['Breakfast', 'Lunch'],
      foodPreference: i % 3 === 0 ? 'Non-Vegetarian' : 'Vegetarian',
      estimatedBudget: guests * randInt(280, 520),
      requiredServices: ['Food Catering', 'Service Staff', 'Buffet Setup'],
      assignedExecutive: cust.assignedExecutive,
      followUpDate: isoDate(randInt(-2, 10)),
      status: leadStatuses[i % leadStatuses.length],
      branchId: cust.branchId,
    }
  })

  // Site visits & Tastings
  const siteVisits: SiteVisit[] = Array.from({ length: 12 }, (_, i) => ({
    ...baseFields('stv', 'STV', i + 1, -randInt(1, 20)),
    customerId: customers[i].id,
    customerName: customers[i].name,
    enquiryId: enquiries[i].id,
    venueName: venues[i % venues.length].name,
    scheduledDate: isoDate(randInt(-5, 14)),
    coordinator: employees[i % employees.length].fullName,
    kitchenAvailable: i % 4 !== 3,
    waterAvailable: true,
    electricityAvailable: true,
    cookingSpaceDetails: '18 x 24 ft covered cooking bay with drainage.',
    diningCapacity: venues[i % venues.length].diningCapacity,
    serviceCounterRequirements: '4 buffet counters + 1 live dosa counter.',
    equipmentNotes: 'Requires 20 chafing dishes and insulated transport drums.',
    loadingNotes: 'Direct ramp access from rear gate.',
    observations: 'Venue ready for event execution with standard setup.',
    followUpAction: 'Share final equipment allocation sheet.',
    status: i % 3 === 0 ? 'Completed' : 'Scheduled',
  }))

  const tastings: TastingAppointment[] = Array.from({ length: 10 }, (_, i) => ({
    ...baseFields('tst', 'TST', i + 1, -randInt(1, 15)),
    customerId: customers[i + 2].id,
    customerName: customers[i + 2].name,
    enquiryId: enquiries[i + 2].id,
    tastingDate: isoDate(randInt(-3, 12)),
    timeSlot: i % 2 === 0 ? '11:00 AM - 12:30 PM' : '04:00 PM - 05:30 PM',
    location: `${branches[i % branches.length].city} Tasting Room`,
    selectedDishIds: [menuItems[12].id, menuItems[14].id, menuItems[24].id, menuItems[26].id],
    participants: randInt(4, 8),
    assignedChef: chefs[i % chefs.length].fullName,
    estimatedCost: randInt(2500, 6000),
    rating: i % 2 === 0 ? randInt(4, 5) : undefined,
    feedback: i % 2 === 0 ? 'Rich traditional flavor; requested slightly milder spice level.' : undefined,
    status: i % 2 === 0 ? 'Completed' : 'Scheduled',
  }))

  // Quotations, Contracts, Orders, Events (interconnected!)
  const quotations: Quotation[] = []
  const contracts: CateringContract[] = []
  const orders: CateringOrder[] = []
  const events: CateringEvent[] = []
  const invoices: Invoice[] = []
  const payments: PaymentRecord[] = []

  const evStatuses: CateringEvent['status'][] = [
    'Confirmed', 'Planning', 'Preparation In Progress', 'Ready', 'In Progress', 'Completed',
  ]

  for (let i = 0; i < 32; i++) {
    const cust = customers[i % customers.length]
    const pkg = packages[i % packages.length]
    const ven = venues[i % venues.length]
    const guests = [180, 250, 350, 500, 750, 1000, 420, 600][i % 8]
    const offset = i < 3 ? 0 : i < 12 ? i - 1 : -(i - 8) * 3 // 3 events TODAY, 9 upcoming, rest past
    const evDate = isoDate(offset)
    const rate = pkg.standardPrice
    const subtotal = guests * rate
    const discount = i % 4 === 0 ? round2(subtotal * 0.05) : 0
    const taxRate = 5
    const taxAmount = round2((subtotal - discount) * (taxRate / 100))
    const grandTotal = round2(subtotal - discount + taxAmount)
    const estCost = round2(guests * pkg.estimatedCost)
    const advanceReq = round2(grandTotal * 0.3)

    const evId = detUuid('evn', i + 1)
    const ordId = detUuid('ord', i + 1)
    const qtnId = detUuid('qtn', i + 1)

    const eventName = `${cust.name.split(' ')[0]} ${pkg.category} — ${ven.city}`
    const evStatus: CateringEvent['status'] =
      offset < -2 ? 'Completed' : offset === 0 ? 'In Progress' : evStatuses[i % 4]

    quotations.push({
      ...baseFields('qtn', 'QTN', i + 1, offset - 15),
      customerId: cust.id,
      customerName: cust.name,
      enquiryId: enquiries[i % enquiries.length].id,
      eventName,
      eventCategory: pkg.category,
      eventDate: evDate,
      venueName: ven.name,
      guestCount: guests,
      sessions: [
        { id: `qs-${i}-1`, name: 'Main Session', guestCount: guests, startTime: '12:00', menuItemIds: pkg.menuItemIds },
      ],
      packageId: pkg.id,
      packageName: pkg.name,
      lines: [
        { id: `ql-${i}-1`, description: `${pkg.name} (${guests} guests)`, quantity: guests, unit: 'Plate', unitPrice: rate, unitCost: pkg.estimatedCost, amount: subtotal },
      ],
      subtotal,
      discount,
      taxRate,
      taxAmount,
      grandTotal,
      estimatedCost: estCost,
      advanceRequired: advanceReq,
      validUntil: isoDate(offset + 7),
      salesExecutive: cust.assignedExecutive,
      terms: '30% advance on booking confirmation. Final guest count due 3 days prior to event.',
      status: i >= 26 ? (i % 2 === 0 ? 'Submitted Record' : 'Negotiation') : 'Converted',
      convertedOrderId: i < 26 ? ordId : undefined,
      convertedEventId: i < 26 ? evId : undefined,
      branchId: cust.branchId,
    })

    if (i < 26) {
      contracts.push({
        ...baseFields('cnt', 'CNT', i + 1, offset - 12),
        customerId: cust.id,
        customerName: cust.name,
        quotationId: qtnId,
        eventId: evId,
        title: `Catering Service Agreement — ${eventName}`,
        serviceScope: `${pkg.name} with full setup and service staff for ${guests} guests.`,
        guestCount: guests,
        agreedAmount: grandTotal,
        paymentMilestones: '30% Booking Advance • 40% T-7 Days • 30% On Completion',
        cancellationTerms: '15% retention if cancelled within 7 days of event.',
        guestCountCutoffDate: isoDate(offset - 3),
        additionalGuestRate: rate,
        acceptanceRef: `DEMO-ACC-${1000 + i}`,
        internalApproval: 'Approved',
        status: evStatus === 'Completed' ? 'Completed' : 'Active',
      })

      const advPaid = i % 5 === 0 ? grandTotal : advanceReq
      const outstanding = round2(Math.max(0, grandTotal - advPaid))

      orders.push({
        ...baseFields('ord', 'ORD', i + 1, offset - 10),
        customerId: cust.id,
        customerName: cust.name,
        quotationId: qtnId,
        contractId: detUuid('cnt', i + 1),
        eventId: evId,
        eventName,
        venueName: ven.name,
        eventDate: evDate,
        sessions: [
          { id: `os-${i}-1`, name: 'Breakfast', guestCount: Math.round(guests * 0.6), startTime: '07:30', menuItemIds: pkg.menuItemIds.slice(0, 4) },
          { id: `os-${i}-2`, name: 'Lunch', guestCount: guests, startTime: '12:30', menuItemIds: pkg.menuItemIds },
        ],
        plannedGuests: guests,
        confirmedGuests: guests,
        actualServedGuests: evStatus === 'Completed' ? guests + randInt(-10, 20) : undefined,
        serviceType: pkg.category === 'Wedding' ? 'Banana Leaf' : 'Buffet',
        orderValue: grandTotal,
        advanceReceived: advPaid,
        outstandingAmount: outstanding,
        kitchenId: kitchens[i % kitchens.length].id,
        assignedChef: chefs[i % chefs.length].fullName,
        eventManager: pick(['Aravind S', 'Priya K', 'Karthik R', 'Divya M']),
        status:
          evStatus === 'Completed'
            ? 'Completed'
            : evStatus === 'In Progress'
              ? 'Service In Progress'
              : evStatus === 'Preparation In Progress'
                ? 'Preparation'
                : 'Confirmed',
        branchId: cust.branchId,
      })

      events.push({
        ...baseFields('evn', 'EVN', i + 1, offset - 10),
        title: eventName,
        customerId: cust.id,
        customerName: cust.name,
        orderId: ordId,
        category: pkg.category,
        startDate: evDate,
        endDate: evDate,
        venueId: ven.id,
        venueName: ven.name,
        expectedGuests: guests,
        confirmedGuests: guests,
        sessions: [
          { id: `es-${i}-1`, name: 'Main Meal Session', guestCount: guests, startTime: '12:30', menuItemIds: pkg.menuItemIds },
        ],
        eventManager: pick(['Aravind S', 'Priya K', 'Karthik R', 'Divya M']),
        budget: estCost,
        actualCost: evStatus === 'Completed' ? round2(estCost * (0.94 + rng() * 0.14)) : round2(estCost * 0.35),
        revenue: grandTotal,
        progressPercent: evStatus === 'Completed' ? 100 : evStatus === 'In Progress' ? 80 : offset <= 3 ? 55 : 25,
        status: evStatus,
        branchId: cust.branchId,
      })

      const invPaid = evStatus === 'Completed' && i % 3 !== 0 ? grandTotal : advPaid
      const invBal = round2(Math.max(0, grandTotal - invPaid))
      const dueDate = isoDate(offset + 7)
      const invStatus: Invoice['status'] =
        invBal === 0 ? 'Paid' : dueDate < isoDate(0) ? 'Overdue' : invPaid > 0 ? 'Partially Paid' : 'Issued'

      invoices.push({
        ...baseFields('invdoc', 'INV', i + 1, offset - 2),
        customerId: cust.id,
        customerName: cust.name,
        billingAddress: `${cust.address}, ${cust.city}`,
        gstin: cust.gstin,
        eventId: evId,
        eventName,
        orderId: ordId,
        invoiceDate: isoDate(offset - 2),
        dueDate,
        lines: [
          { id: `il-${i}-1`, description: `${pkg.name}`, quantity: guests, unit: 'Plate', unitRate: rate, amount: subtotal },
        ],
        subtotal,
        discount,
        taxRate,
        taxAmount,
        totalAmount: grandTotal,
        advanceAdjusted: advanceReq,
        paidAmount: invPaid,
        outstandingBalance: invBal,
        status: invStatus,
        branchId: cust.branchId,
      })

      if (invPaid > 0) {
        payments.push({
          ...baseFields('pay', 'PAY', i + 1, offset - 1),
          customerId: cust.id,
          customerName: cust.name,
          eventId: evId,
          orderId: ordId,
          invoiceId: detUuid('invdoc', i + 1),
          invoiceCode: `INV-${String(i + 1).padStart(4, '0')}`,
          paymentDate: isoDate(offset - 1),
          amount: invPaid,
          allocatedAmount: invPaid,
          method: pick(['UPI', 'NEFT', 'Bank Transfer', 'Cheque', 'Cash']),
          transactionRef: `DEMO-TXN-${10000 + i}`,
          category: invBal === 0 ? 'Final Payment' : 'Booking Advance',
          reversed: false,
        })
      }
    }
  }

  // Kitchen Production Orders & Batches
  const prodStatuses: ProductionOrder['status'][] = [
    'Planned', 'Ingredients Reserved', 'In Preparation', 'Cooking', 'Quality Review', 'Ready', 'Dispatched', 'Completed',
  ]
  const productionOrders: ProductionOrder[] = Array.from({ length: 36 }, (_, i) => {
    const ev = events[i % events.length]
    const dish = menuItems[i % 16]
    const planned = ev.confirmedGuests
    const buffer = Math.round(planned * 0.05)
    return {
      ...baseFields('prd', 'PRD', i + 1, -2),
      eventId: ev.id,
      eventName: ev.title,
      orderId: ev.orderId ?? '',
      mealSession: i % 2 === 0 ? 'Breakfast' : 'Lunch',
      menuItemId: dish.id,
      menuItemName: dish.name,
      recipeId: recipes[i % recipes.length].id,
      kitchenId: kitchens[i % kitchens.length].id,
      kitchenStation: stations[i % stations.length],
      plannedServings: planned,
      bufferServings: buffer,
      totalTargetServings: planned + buffer,
      productionDate: ev.startDate,
      startTime: '05:30',
      targetReadyTime: '10:30',
      assignedChef: chefs[i % chefs.length].fullName,
      status: ev.status === 'Completed' ? 'Completed' : prodStatuses[i % 6],
    }
  })

  const productionBatches: ProductionBatch[] = productionOrders.slice(0, 24).map((po, i) => ({
    ...baseFields('bat', 'BAT', i + 1, -1),
    productionOrderId: po.id,
    eventId: po.eventId,
    eventName: po.eventName,
    dishName: po.menuItemName,
    kitchenStation: po.kitchenStation,
    startTime: `${po.productionDate}T05:30:00`,
    completionTime: po.status === 'Completed' ? `${po.productionDate}T09:45:00` : undefined,
    plannedQty: po.totalTargetServings,
    actualQty: po.totalTargetServings - (i % 5 === 0 ? 10 : 0),
    rejectedQty: i % 8 === 0 ? 5 : 0,
    allocatedQty: po.plannedServings,
    unit: 'servings',
    assignedChef: po.assignedChef,
    qualityStatus: po.status === 'Completed' ? 'Accepted Internally' : i % 4 === 0 ? 'Under Review' : 'Pending',
    dispatchStatus: po.status === 'Completed' ? 'Dispatched' : po.status === 'Ready' ? 'Ready' : 'Not Dispatched',
  }))

  // Quality checklists & Waste records
  const qualityChecklists: QualityChecklist[] = Array.from({ length: 16 }, (_, i) => ({
    ...baseFields('qlc', 'QLC', i + 1, -i),
    eventId: events[i % events.length].id,
    batchId: productionBatches[i % productionBatches.length].id,
    referenceName: productionBatches[i % productionBatches.length].dishName,
    category: (['Ingredient Receiving Review', 'Kitchen Cleaning Checklist', 'Preparation Checklist', 'Packaging Review', 'Dispatch Review'] as const)[i % 5],
    reviewDate: isoDate(-i),
    reviewer: chefs[i % chefs.length].fullName,
    itemsPassed: i % 5 === 0 ? 7 : 8,
    itemsTotal: 8,
    observations: i % 5 === 0 ? 'Minor packaging label adjustment noted.' : 'All configured internal checklist items reviewed.',
    status: i % 5 === 0 ? 'Correction Required' : 'Accepted Internally',
  }))

  const wasteRecords: WasteRecord[] = Array.from({ length: 18 }, (_, i) => {
    const qty = randInt(2, 18)
    const ev = events[i % events.length]
    return {
      ...baseFields('wst', 'WST', i + 1, -i * 2),
      eventId: ev.id,
      eventName: ev.title,
      batchId: productionBatches[i % productionBatches.length].id,
      itemName: menuItems[i % 16].name,
      category: (['Preparation Waste', 'Cooking Loss', 'Unserved Food', 'Packaging Damage', 'Expired Inventory'] as const)[i % 5],
      plannedQty: 300,
      producedQty: 315,
      servedQty: 295,
      unusedQty: 20,
      wasteQty: qty,
      unit: 'kg',
      estimatedCost: round2(qty * randInt(90, 240)),
      reason: pick(['Trimming loss', 'Surplus buffer', 'Minor overcooking', 'Damaged container']),
      supervisor: chefs[i % chefs.length].fullName,
      recordedDate: isoDate(-i * 2),
    }
  })

  // Stock Movements
  const stockMovements: StockMovement[] = Array.from({ length: 40 }, (_, i) => {
    const item = inventoryItems[i % inventoryItems.length]
    return {
      ...baseFields('smv', 'SMV', i + 1, -i),
      inventoryItemId: item.id,
      itemName: item.name,
      warehouseId: item.warehouseId,
      movementType: (['Receipt', 'Reservation', 'Consumption', 'Issue', 'Adjustment'] as const)[i % 5],
      quantity: randInt(5, 60),
      unit: item.baseUnit,
      unitCost: item.avgUnitCost,
      movementDate: isoDate(-i),
      notes: 'Demo stock movement record',
    }
  })

  // Procurement: PR, PO, GRN
  const purchaseRequests: PurchaseRequest[] = Array.from({ length: 14 }, (_, i) => {
    const item = inventoryItems[i % inventoryItems.length]
    const req = item.minimumStock * 1.5
    const avail = Math.max(0, item.currentStock - item.reservedStock)
    const shortage = round2(Math.max(10, req - avail))
    return {
      ...baseFields('prq', 'PRQ', i + 1, -i),
      eventId: events[i % events.length].id,
      eventName: events[i % events.length].title,
      inventoryItemId: item.id,
      itemName: item.name,
      requiredQty: round2(req),
      availableQty: round2(avail),
      shortageQty: shortage,
      unit: item.baseUnit,
      requiredDate: isoDate(randInt(1, 10)),
      estimatedCost: round2(shortage * item.avgUnitCost),
      requestedBy: 'Kitchen Supervisor',
      status: (['Pending', 'Approved', 'Converted to PO', 'Pending'] as const)[i % 4],
    }
  })

  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 16 }, (_, i) => {
    const vendor = vendors[i % vendors.length]
    const item = inventoryItems[i % inventoryItems.length]
    const qty = randInt(25, 120)
    const subtotal = round2(qty * item.avgUnitCost)
    const tax = round2(subtotal * 0.05)
    return {
      ...baseFields('po', 'PO', i + 1, -i * 2),
      vendorId: vendor.id,
      vendorName: vendor.name,
      orderDate: isoDate(-i * 2),
      expectedDeliveryDate: isoDate(3 - i),
      lines: [{ id: `pol-${i}`, inventoryItemId: item.id, itemName: item.name, quantity: qty, receivedQty: i < 8 ? qty : 0, unit: item.baseUnit, unitPrice: item.avgUnitCost, discount: 0, taxRate: 5, total: round2(subtotal + tax) }],
      subtotal,
      discount: 0,
      taxAmount: tax,
      totalAmount: round2(subtotal + tax),
      paymentTerms: vendor.paymentTerms,
      status: i < 8 ? 'Received' : i < 12 ? 'Issued' : 'Draft',
    }
  })

  const goodsReceipts: GoodsReceipt[] = purchaseOrders.slice(0, 8).map((po, i) => ({
    ...baseFields('grn', 'GRN', i + 1, -i * 2 + 1),
    purchaseOrderId: po.id,
    purchaseOrderCode: po.code,
    vendorId: po.vendorId,
    vendorName: po.vendorName,
    receivedDate: isoDate(-i * 2 + 1),
    warehouseId: warehouses[i % warehouses.length].id,
    itemsSummary: `${po.lines[0].itemName} (${po.lines[0].quantity} ${po.lines[0].unit})`,
    acceptedQty: po.lines[0].quantity,
    rejectedQty: 0,
    batchNumber: `BTH-${202600 + i}`,
    expiryDate: isoDate(60 + i * 10),
    qualityStatus: 'Accepted Internally',
    receivedBy: 'Storekeeper Ganesan',
  }))

  // Equipment, Reservations & Rentals
  const eqDefs: Array<[string, string, number, number, number]> = [
    ['Stainless Chafing Dish (8L)', 'Chafing Dish', 120, 4200, 180],
    ['Commercial 3-Burner Gas Stove', 'Commercial Stove', 24, 18500, 650],
    ['Heavy Bottom Biryani Vessel (60kg)', 'Cooking Vessels', 30, 14000, 500],
    ['Buffet Counter Table (8ft)', 'Buffet Counter', 40, 12500, 450],
    ['Insulated Food Container (50L)', 'Insulated Transport Containers', 50, 9500, 320],
    ['Stainless Dinner Plates', 'Plates', 2500, 110, 8],
    ['Steel Tumblers', 'Tumblers', 2500, 45, 4],
    ['Dining Chairs (Banquet)', 'Chairs', 1200, 950, 25],
    ['Folding Dining Tables', 'Dining Tables', 200, 3800, 120],
    ['Water Dispenser Drum (30L)', 'Water Dispensers', 40, 4800, 160],
    ['Live Dosa Counter Station', 'Live Cooking Counter Equipment', 12, 22000, 1200],
    ['Cutlery Set (Spoon & Fork)', 'Cutlery', 2500, 85, 6],
  ]
  const equipment: Equipment[] = eqDefs.map(([name, cat, qty, val, rent], i) => {
    const resv = Math.round(qty * 0.2)
    return {
      ...baseFields('eqp', 'EQP', i + 1, -240),
      name,
      category: cat,
      ownership: 'Owned',
      totalQty: qty,
      availableQty: qty - resv,
      reservedQty: resv,
      condition: i % 6 === 0 ? 'Fair' : 'Good',
      warehouseId: warehouses[5].id,
      estimatedValue: val,
      rentalRate: rent,
      nextMaintenanceDate: isoDate(30 + i * 10),
      status: 'Active',
    }
  })

  const equipmentReservations: EquipmentReservation[] = Array.from({ length: 16 }, (_, i) => {
    const eq = equipment[i % equipment.length]
    const ev = events[i % events.length]
    return {
      ...baseFields('eqr', 'EQR', i + 1, -3),
      equipmentId: eq.id,
      equipmentName: eq.name,
      eventId: ev.id,
      eventName: ev.title,
      quantity: Math.min(20, Math.max(2, Math.round(eq.totalQty * 0.08))),
      startDate: ev.startDate,
      endDate: ev.endDate,
      status: ev.status === 'Completed' ? 'Returned' : 'Reserved',
    }
  })

  const equipmentRentals: EquipmentRental[] = Array.from({ length: 8 }, (_, i) => ({
    ...baseFields('ren', 'REN', i + 1, -i * 4),
    vendorId: vendors[7].id,
    vendorName: vendors[7].name,
    eventId: events[i].id,
    eventName: events[i].title,
    equipmentName: ['Banquet Chairs (300 pcs)', 'Shamiyana Tent Set', 'Chafing Dishes (25 pcs)', 'Refrigerated Display Counter'][i % 4],
    quantity: 1,
    startDate: events[i].startDate,
    returnDueDate: isoDate(3 + i),
    rentalCharge: randInt(8, 28) * 1000,
    securityDeposit: 5000,
    damageCharge: 0,
    deliveryStatus: i < 4 ? 'Returned' : 'Delivered',
    paymentStatus: i < 4 ? 'Paid' : 'Unpaid',
  }))

  // Vehicles, Transport & Dispatches
  const vehicleDefs: Array<[string, string, number]> = [
    ['TN 36 AB 4410', 'Catering Van', 1800],
    ['TN 36 CD 8821', 'Mini Truck', 3500],
    ['TN 33 EF 1290', 'Cargo Van', 2200],
    ['TN 38 GH 5542', 'Refrigerated Vehicle Register', 2000],
    ['TN 33 JK 7781', 'Pickup Truck', 1500],
    ['TN 09 LM 9012', 'Catering Van', 1800],
    ['TN 38 NP 3314', 'Mini Truck', 3500],
    ['TN 36 QR 6109', 'Third-Party Rental Vehicle', 4000],
  ]
  const vehicles: Vehicle[] = vehicleDefs.map(([reg, cat, cap], i) => ({
    ...baseFields('veh', 'VEH', i + 1, -300),
    registrationNo: reg,
    category: cat,
    ownership: cat.includes('Rental') ? 'Third-Party Rental' : 'Owned',
    assignedDriver: employees.filter((e) => e.designation === 'Driver')[i % 3]?.fullName ?? 'Driver Murugan',
    capacityKg: cap,
    availability: i === 0 ? 'In Transit' : i < 3 ? 'Scheduled' : 'Available',
    status: 'Active',
  }))

  const transportSchedules: TransportSchedule[] = Array.from({ length: 14 }, (_, i) => {
    const ev = events[i % events.length]
    const v = vehicles[i % vehicles.length]
    return {
      ...baseFields('trn', 'TRN', i + 1, -2),
      eventId: ev.id,
      eventName: ev.title,
      vehicleId: v.id,
      vehicleReg: v.registrationNo,
      driverName: v.assignedDriver,
      pickupLocation: `${branches[i % branches.length].city} Central Kitchen`,
      destination: ev.venueName,
      plannedDispatchTime: `${ev.startDate}T09:00:00`,
      plannedArrivalTime: `${ev.startDate}T10:30:00`,
      foodLoadSummary: `${ev.confirmedGuests} portions insulated vessels`,
      equipmentLoadSummary: 'Serving counters & utensils',
      tripCharge: randInt(1800, 5500),
      status: ev.status === 'Completed' ? 'Completed' : i < 3 ? 'Scheduled' : 'Arrived',
    }
  })

  const dispatches: DispatchRecord[] = Array.from({ length: 14 }, (_, i) => {
    const ev = events[i % events.length]
    const v = vehicles[i % vehicles.length]
    return {
      ...baseFields('dsp', 'DSP', i + 1, -1),
      eventId: ev.id,
      eventName: ev.title,
      orderId: ev.orderId ?? '',
      mealSession: 'Main Meal Session',
      batchIds: [productionBatches[i % productionBatches.length].id],
      totalQuantity: ev.confirmedGuests,
      packagingDetails: 'Food-grade insulated steel containers (sealed)',
      vehicleId: v.id,
      vehicleReg: v.registrationNo,
      driverName: v.assignedDriver,
      supervisor: 'Service Supervisor',
      plannedDispatchTime: `${ev.startDate}T09:15:00`,
      plannedDeliveryTime: `${ev.startDate}T10:45:00`,
      status: ev.status === 'Completed' ? 'Delivered' : i % 3 === 0 ? 'Dispatched' : 'Ready for Dispatch',
    }
  })

  // Staff assignments, Attendance, Leaves, Payroll
  const staffAssignments: StaffAssignment[] = Array.from({ length: 24 }, (_, i) => {
    const ev = events[i % events.length]
    const emp = employees[i % employees.length]
    return {
      ...baseFields('sta', 'STA', i + 1, -2),
      eventId: ev.id,
      eventName: ev.title,
      mealSession: 'Main Meal Session',
      employeeId: emp.id,
      employeeName: emp.fullName,
      role: emp.designation,
      shiftStart: `${ev.startDate}T06:00:00`,
      shiftEnd: `${ev.startDate}T16:00:00`,
      supervisor: 'Event Coordinator',
      wageAmount: emp.dailyWage,
      attendanceStatus: ev.status === 'Completed' ? 'Present' : 'Scheduled',
      status: ev.status === 'Completed' ? 'Completed' : 'Confirmed',
    }
  })

  const attendance: AttendanceRecord[] = Array.from({ length: 24 }, (_, i) => {
    const emp = employees[i % employees.length]
    return {
      ...baseFields('att', 'ATT', i + 1, -i),
      employeeId: emp.id,
      employeeName: emp.fullName,
      date: isoDate(-(i % 7)),
      checkIn: '08:00',
      checkOut: '17:00',
      breakMinutes: 60,
      approvedHours: 8,
      status: i % 10 === 0 ? 'Late' : i % 13 === 0 ? 'Leave' : 'Present',
      approver: 'HR Manager',
    }
  })

  const leaves: LeaveRecord[] = Array.from({ length: 8 }, (_, i) => {
    const emp = employees[i * 3]
    return {
      ...baseFields('lev', 'LEV', i + 1, -i),
      employeeId: emp.id,
      employeeName: emp.fullName,
      leaveType: (['Casual', 'Sick', 'Earned', 'Unpaid'] as const)[i % 4],
      startDate: isoDate(i + 1),
      endDate: isoDate(i + 2),
      days: 2,
      reason: 'Personal family commitment',
      status: i < 4 ? 'Approved' : 'Pending',
    }
  })

  const payroll: PayrollRecord[] = employees.slice(0, 16).map((emp, i) => {
    const days = 26 - (i % 3)
    const basic = emp.dailyWage * days
    const ot = i % 3 === 0 ? 1200 : 0
    const allow = 800
    const ded = 500
    return {
      ...baseFields('prl', 'PRL', i + 1, -10),
      employeeId: emp.id,
      employeeName: emp.fullName,
      period: format(subDays(new Date(), 30), 'MMMM yyyy'),
      wageType: emp.employmentType,
      basicAmount: basic,
      workingDays: days,
      approvedHours: days * 8,
      overtimeAmount: ot,
      allowances: allow,
      deductions: ded,
      grossAmount: basic + ot + allow,
      netAmount: basic + ot + allow - ded,
      paymentDate: i < 10 ? isoDate(-5) : undefined,
      paymentRef: i < 10 ? `DEMO-PAY-${5000 + i}` : undefined,
      status: i < 10 ? 'Paid' : i < 13 ? 'Approved' : 'Draft',
    }
  })

  // Corporate Contracts & Daily Meal Consumption
  const corporateContracts: CorporateContract[] = Array.from({ length: 8 }, (_, i) => {
    const cust = customers[i]
    return {
      ...baseFields('ccn', 'CCN', i + 1, -120),
      customerId: cust.id,
      customerName: cust.name,
      serviceLocation: `${cust.city} Industrial Park`,
      startDate: isoDate(-120),
      endDate: isoDate(i === 1 ? 15 : 240),
      mealSessions: ['Breakfast', 'Lunch', 'Evening Snacks'],
      contractedDailyMeals: [180, 250, 400, 150][i % 4],
      minCommittedMeals: [150, 220, 350, 120][i % 4],
      pricePerMeal: [85, 95, 110, 90][i % 4],
      billingFrequency: 'Monthly',
      paymentTerms: 'Net 15 Days',
      coordinator: cust.assignedExecutive,
      status: i === 1 ? 'Renewal Due' : 'Active',
    }
  })

  const mealConsumption: MealConsumptionRecord[] = Array.from({ length: 24 }, (_, i) => {
    const cc = corporateContracts[i % corporateContracts.length]
    const planned = cc.contractedDailyMeals
    const served = Math.max(cc.minCommittedMeals - 10, planned + randInt(-20, 15))
    const billable = Math.max(cc.minCommittedMeals, served)
    return {
      ...baseFields('mcn', 'MCN', i + 1, -i),
      contractId: cc.id,
      customerName: cc.customerName,
      serviceDate: isoDate(-i),
      mealSession: 'Lunch',
      plannedMeals: planned,
      preparedMeals: planned + 10,
      servedMeals: served,
      billableMeals: billable,
      unitPrice: cc.pricePerMeal,
      totalAmount: billable * cc.pricePerMeal,
      billed: i > 8,
    }
  })

  // Expenses & Refunds
  const expCats = [
    'Raw Materials', 'Vegetables', 'Groceries', 'Meat and Poultry', 'Cooking Fuel',
    'Kitchen Labour', 'Service Staff', 'Transportation', 'Equipment Rental', 'Packaging',
  ]
  const expenses: ExpenseRecord[] = Array.from({ length: 28 }, (_, i) => {
    const ev = events[i % events.length]
    return {
      ...baseFields('exp', 'EXP', i + 1, -i * 2),
      expenseDate: isoDate(-i * 2),
      eventId: ev.id,
      eventName: ev.title,
      orderId: ev.orderId,
      branchId: ev.branchId,
      category: expCats[i % expCats.length],
      vendorName: vendors[i % vendors.length].name,
      amount: randInt(25, 185) * 100,
      method: pick(['UPI', 'NEFT', 'Cash', 'Bank Transfer']),
      submittedBy: 'Operations Manager',
      approver: i < 22 ? 'Accountant' : undefined,
      status: i < 22 ? 'Posted' : 'Pending Approval',
    }
  })

  const refunds: RefundRecord[] = Array.from({ length: 5 }, (_, i) => {
    const cust = customers[i + 10]
    return {
      ...baseFields('ref', 'REF', i + 1, -i * 5),
      customerId: cust.id,
      customerName: cust.name,
      eventId: events[i + 5].id,
      cancellationDate: isoDate(-i * 5),
      reason: i % 2 === 0 ? 'Guest count reduction credit note' : 'Date postponed / cancelled by customer',
      originalAmount: 120000,
      amountReceived: 36000,
      cancellationCharge: 5000,
      refundAmount: i % 2 === 0 ? 12000 : 31000,
      paymentRef: i < 3 ? `DEMO-REF-${900 + i}` : undefined,
      approver: 'Business Owner',
      type: i % 2 === 0 ? 'Credit Note' : 'Refund',
      status: i < 3 ? 'Processed' : 'Approved',
    }
  })

  // Accounting: Chart of Accounts & Balanced Journal Entries
  const coaDefs: Array<[string, LedgerAccount['category'], string, number]> = [
    ['Cash on Hand', 'Assets', 'Current Assets', 185000],
    ['HDFC Operating Bank (Demo)', 'Assets', 'Current Assets', 1420000],
    ['Accounts Receivable', 'Assets', 'Current Assets', 640000],
    ['Raw Material Inventory', 'Assets', 'Current Assets', 380000],
    ['Catering Equipment', 'Assets', 'Fixed Assets', 2850000],
    ['Customer Advances', 'Liabilities', 'Current Liabilities', 310000],
    ['Accounts Payable', 'Liabilities', 'Current Liabilities', 245000],
    ['Owner Capital', 'Equity', 'Equity', 3820000],
    ['Catering Service Revenue', 'Income', 'Operating Income', 0],
    ['Corporate Meal Revenue', 'Income', 'Operating Income', 0],
    ['Direct Food Cost', 'Expenses', 'Cost of Goods', 0],
    ['Staff & Chef Wages', 'Expenses', 'Operating Expenses', 0],
    ['Transport & Fuel Expense', 'Expenses', 'Operating Expenses', 0],
    ['Equipment Rental Expense', 'Expenses', 'Operating Expenses', 0],
  ]

  const ledgerAccounts: LedgerAccount[] = coaDefs.map(([name, cat, sub, bal], i) => ({
    ...baseFields('acc', 'ACC', i + 1, -365),
    accountName: name,
    category: cat,
    subCategory: sub,
    balance: bal,
    status: 'Active',
  }))

  const journalEntries: JournalEntry[] = [
    {
      ...baseFields('jrn', 'JRN', 1, -12),
      entryDate: isoDate(-12),
      financialYear: 'FY 2026-27',
      narration: 'Catering invoice recognition — Wedding Feast',
      relatedEventId: events[0].id,
      sourceRef: 'INV-0001',
      lines: [
        { accountId: ledgerAccounts[2].id, accountName: ledgerAccounts[2].accountName, debit: 185000, credit: 0 },
        { accountId: ledgerAccounts[8].id, accountName: ledgerAccounts[8].accountName, debit: 0, credit: 185000 },
      ],
      totalDebit: 185000,
      totalCredit: 185000,
      status: 'Posted',
    },
    {
      ...baseFields('jrn', 'JRN', 2, -10),
      entryDate: isoDate(-10),
      financialYear: 'FY 2026-27',
      narration: 'Booking advance received via NEFT',
      relatedEventId: events[0].id,
      sourceRef: 'PAY-0001',
      lines: [
        { accountId: ledgerAccounts[1].id, accountName: ledgerAccounts[1].accountName, debit: 120000, credit: 0 },
        { accountId: ledgerAccounts[2].id, accountName: ledgerAccounts[2].accountName, debit: 0, credit: 120000 },
      ],
      totalDebit: 120000,
      totalCredit: 120000,
      status: 'Posted',
    },
    {
      ...baseFields('jrn', 'JRN', 3, -7),
      entryDate: isoDate(-7),
      financialYear: 'FY 2026-27',
      narration: 'Monthly corporate canteen billing posted',
      sourceRef: 'CORP-BILL-01',
      lines: [
        { accountId: ledgerAccounts[2].id, accountName: ledgerAccounts[2].accountName, debit: 425000, credit: 0 },
        { accountId: ledgerAccounts[9].id, accountName: ledgerAccounts[9].accountName, debit: 0, credit: 425000 },
      ],
      totalDebit: 425000,
      totalCredit: 425000,
      status: 'Posted',
    },
    {
      ...baseFields('jrn', 'JRN', 4, -5),
      entryDate: isoDate(-5),
      financialYear: 'FY 2026-27',
      narration: 'Direct ingredients & vegetable consumption',
      sourceRef: 'EXP-BATCH-01',
      lines: [
        { accountId: ledgerAccounts[10].id, accountName: ledgerAccounts[10].accountName, debit: 215000, credit: 0 },
        { accountId: ledgerAccounts[1].id, accountName: ledgerAccounts[1].accountName, debit: 0, credit: 215000 },
      ],
      totalDebit: 215000,
      totalCredit: 215000,
      status: 'Posted',
    },
    {
      ...baseFields('jrn', 'JRN', 5, -3),
      entryDate: isoDate(-3),
      financialYear: 'FY 2026-27',
      narration: 'Chef & service staff wages settlement',
      sourceRef: 'PAYROLL-01',
      lines: [
        { accountId: ledgerAccounts[11].id, accountName: ledgerAccounts[11].accountName, debit: 96000, credit: 0 },
        { accountId: ledgerAccounts[1].id, accountName: ledgerAccounts[1].accountName, debit: 0, credit: 96000 },
      ],
      totalDebit: 96000,
      totalCredit: 96000,
      status: 'Posted',
    },
    {
      ...baseFields('jrn', 'JRN', 6, -1),
      entryDate: isoDate(-1),
      financialYear: 'FY 2026-27',
      narration: 'Transport fuel & equipment rental charges',
      sourceRef: 'EXP-TRN-01',
      lines: [
        { accountId: ledgerAccounts[12].id, accountName: ledgerAccounts[12].accountName, debit: 28000, credit: 0 },
        { accountId: ledgerAccounts[13].id, accountName: ledgerAccounts[13].accountName, debit: 18000, credit: 0 },
        { accountId: ledgerAccounts[0].id, accountName: ledgerAccounts[0].accountName, debit: 0, credit: 46000 },
      ],
      totalDebit: 46000,
      totalCredit: 46000,
      status: 'Posted',
    },
  ]

  // Feedback, Complaints, Tasks, Documents, Compliance, Communications
  const feedback: FeedbackRecord[] = Array.from({ length: 14 }, (_, i) => {
    const ev = events[i % events.length]
    const taste = randInt(4, 5)
    const service = randInt(3, 5)
    return {
      ...baseFields('fbk', 'FBK', i + 1, -i * 2),
      customerId: ev.customerId,
      customerName: ev.customerName,
      eventId: ev.id,
      eventName: ev.title,
      feedbackDate: isoDate(-i * 2),
      tasteRating: taste,
      qualityRating: randInt(4, 5),
      serviceRating: service,
      timingRating: randInt(4, 5),
      overallRating: round2((taste + service + 4.5) / 3),
      comments: pick([
        'Traditional banana leaf lunch was warmly appreciated by guests. (Fictional Demo Feedback)',
        'Timely delivery and polite service team throughout the reception. (Fictional Demo Feedback)',
        'Biryani aroma and payasam sweetness were well balanced. (Fictional Demo Feedback)',
      ]),
      status: i < 8 ? 'Reviewed' : 'New',
    }
  })

  const complaints: ComplaintRecord[] = Array.from({ length: 6 }, (_, i) => ({
    ...baseFields('cmp', 'CMP', i + 1, -i * 3),
    customerId: customers[i].id,
    customerName: customers[i].name,
    eventId: events[i].id,
    eventName: events[i].title,
    category: ['Delivery Timing', 'Food Temperature', 'Menu Quantity', 'Staff Behaviour'][i % 4],
    description: 'Demonstration complaint record logged for service recovery workflow tracking.',
    priority: (['High', 'Medium', 'Low', 'Medium'] as const)[i % 4],
    assignedManager: 'Branch Manager',
    targetDate: isoDate(2 + i),
    resolutionAction: i < 2 ? 'Provided courtesy credit note and supervisor follow-up.' : undefined,
    resolvedDate: i < 2 ? isoDate(-1) : undefined,
    status: i < 2 ? 'Resolved' : 'Open',
  }))

  const tasks: TaskItem[] = Array.from({ length: 22 }, (_, i) => {
    const ev = events[i % events.length]
    return {
      ...baseFields('tsk', 'TSK', i + 1, -i),
      title: [
        'Confirm final guest count with customer',
        'Reserve chafing dishes & serving counters',
        'Schedule insulated van & driver',
        'Review dietary allergen list with chef',
        'Generate ingredient purchase request',
        'Verify venue water & power readiness',
      ][i % 6],
      eventId: ev.id,
      eventName: ev.title,
      department: ['Events', 'Equipment', 'Transport', 'Kitchen', 'Procurement', 'Operations'][i % 6],
      assignedTo: employees[i % employees.length].fullName,
      priority: (['Urgent', 'High', 'Medium', 'Low'] as const)[i % 4],
      startDate: isoDate(-1),
      dueDate: isoDate(randInt(-1, 10)),
      status: (['To Do', 'In Progress', 'Completed', 'Under Review'] as const)[i % 4],
    }
  })

  const docCats = ['Quotations', 'Catering Contracts', 'Invoices', 'Compliance Documents', 'Kitchen Documents', 'Vendor Documents']
  const documents: DocumentRecord[] = Array.from({ length: 12 }, (_, i) => {
    const content = `LEO Catering ERP — Demonstration Document\nTitle: Sample ${docCats[i % docCats.length]} #${i + 1}\nGenerated locally in browser IndexedDB.`
    return {
      ...baseFields('doc', 'DOC', i + 1, -i * 3),
      fileName: `demo-${docCats[i % docCats.length].toLowerCase().replace(/\s+/g, '-')}-${i + 1}.txt`,
      category: docCats[i % docCats.length],
      description: `Synthetic demo ${docCats[i % docCats.length].toLowerCase()} file stored in IndexedDB.`,
      fileType: 'text/plain',
      fileSize: content.length,
      uploadedBy: 'Admin Demo',
      uploadDate: isoDate(-i * 3),
      reviewStatus: i % 4 === 0 ? 'Pending' : 'Verified',
      blobData: new Blob([content], { type: 'text/plain' }),
    }
  })

  const compliance: ComplianceRecord[] = [
    ['Food Business Registration Record (Demo)', 'FSSAI-DEMO-001', 'Configured Authority', 180, 'Active'],
    ['GST Registration Record (Demo)', '33AAACA0000A1Z5', 'Tax Authority', 320, 'Active'],
    ['Municipal Trade Licence (Demo)', 'TRD-GOBI-2026', 'Local Body', 22, 'Expiring Soon'],
    ['Commercial Vehicle Fitness Record (Demo)', 'TN36-FIT-04', 'RTO Register', 12, 'Renewal Due'],
    ['Fire Safety Inspection Record (Demo)', 'FIRE-DEMO-09', 'Inspection Register', -5, 'Expired'],
    ['Kitchen Staff Hygiene Training (Demo)', 'TRN-HYG-2026', 'Internal HR', 90, 'Active'],
  ].map(([cat, ref, auth, expOffset, st], i) => ({
    ...baseFields('cpl', 'CPL', i + 1, -180),
    category: cat as string,
    branchId: branches[i % branches.length].id,
    referenceNo: ref as string,
    authority: auth as string,
    effectiveDate: isoDate(-180),
    expiryDate: isoDate(expOffset as number),
    renewalDate: isoDate((expOffset as number) - 15),
    responsiblePerson: branches[i % branches.length].managerName,
    notes: 'Fictional demonstration record only. Does not represent official certification.',
    status: st as ComplianceRecord['status'],
  }))

  const communications: CommunicationRecord[] = Array.from({ length: 12 }, (_, i) => ({
    ...baseFields('com', 'COM', i + 1, -i),
    customerId: customers[i].id,
    customerName: customers[i].name,
    category: ['Enquiry Follow-up', 'Quotation Update', 'Booking Confirmation', 'Advance Payment Reminder'][i % 4],
    channel: (['WhatsApp Draft', 'Email Draft', 'SMS Draft'] as const)[i % 3],
    language: i % 3 === 0 ? 'ta' : 'en',
    messageBody:
      i % 3 === 0
        ? `வணக்கம் ${customers[i].contactPerson}, அன்னபூர்ணா கேட்டரிங் சேவையைத் தொடர்பு கொண்டதற்கு நன்றி.`
        : `Hello ${customers[i].contactPerson}, thank you for contacting Annapoorna Heritage Caterers regarding your upcoming event.`,
    followUpDate: isoDate(2 + i),
    status: (['Draft Created', 'Copied', 'Simulated'] as const)[i % 3],
  }))

  const activityLogs: ActivityLog[] = [
    {
      ...baseFields('act', 'ACT', 1, 0),
      actor: 'System Seed',
      role: 'Super Administrator',
      action: 'INITIALIZED',
      entityType: 'Database',
      entityName: 'LEOCateringERP_v1',
      details: 'Deterministic Tamil Nadu catering demonstration dataset initialized locally in IndexedDB.',
      timestamp: new Date().toISOString(),
    },
  ]

  const settings: AppSettings = {
    id: 'default',
    currency: 'INR',
    financialYear: 'FY 2026-27',
    defaultTaxRate: 5,
    defaultProductionBufferPercent: 5,
    defaultOverheadPercent: 8,
    guestCountCutoffDays: 3,
    bookingAdvancePercent: 30,
    reminderDaysAhead: 7,
    staffPer100Guests: 6,
    updatedAt: new Date().toISOString(),
  }

  await db.transaction('rw', db.tables, async () => {
    await db.organizations.add(org)
    await db.branches.bulkAdd(branches)
    await db.kitchens.bulkAdd(kitchens)
    await db.warehouses.bulkAdd(warehouses)
    await db.foodCategories.bulkAdd(foodCategories)
    await db.menuItems.bulkAdd(menuItems)
    await db.vendors.bulkAdd(vendors)
    await db.inventoryItems.bulkAdd(inventoryItems)
    await db.recipes.bulkAdd(recipes)
    await db.packages.bulkAdd(packages)
    await db.venues.bulkAdd(venues)
    await db.customers.bulkAdd(customers)
    await db.employees.bulkAdd(employees)
    await db.customMenus.bulkAdd(customMenus)
    await db.dietaryRequirements.bulkAdd(dietaryRequirements)
    await db.enquiries.bulkAdd(enquiries)
    await db.siteVisits.bulkAdd(siteVisits)
    await db.tastings.bulkAdd(tastings)
    await db.quotations.bulkAdd(quotations)
    await db.contracts.bulkAdd(contracts)
    await db.orders.bulkAdd(orders)
    await db.events.bulkAdd(events)
    await db.invoices.bulkAdd(invoices)
    await db.payments.bulkAdd(payments)
    await db.productionOrders.bulkAdd(productionOrders)
    await db.productionBatches.bulkAdd(productionBatches)
    await db.qualityChecklists.bulkAdd(qualityChecklists)
    await db.wasteRecords.bulkAdd(wasteRecords)
    await db.stockMovements.bulkAdd(stockMovements)
    await db.purchaseRequests.bulkAdd(purchaseRequests)
    await db.purchaseOrders.bulkAdd(purchaseOrders)
    await db.goodsReceipts.bulkAdd(goodsReceipts)
    await db.equipment.bulkAdd(equipment)
    await db.equipmentReservations.bulkAdd(equipmentReservations)
    await db.equipmentRentals.bulkAdd(equipmentRentals)
    await db.vehicles.bulkAdd(vehicles)
    await db.transportSchedules.bulkAdd(transportSchedules)
    await db.dispatches.bulkAdd(dispatches)
    await db.staffAssignments.bulkAdd(staffAssignments)
    await db.attendance.bulkAdd(attendance)
    await db.leaves.bulkAdd(leaves)
    await db.payroll.bulkAdd(payroll)
    await db.corporateContracts.bulkAdd(corporateContracts)
    await db.mealConsumption.bulkAdd(mealConsumption)
    await db.expenses.bulkAdd(expenses)
    await db.refunds.bulkAdd(refunds)
    await db.ledgerAccounts.bulkAdd(ledgerAccounts)
    await db.journalEntries.bulkAdd(journalEntries)
    await db.feedback.bulkAdd(feedback)
    await db.complaints.bulkAdd(complaints)
    await db.tasks.bulkAdd(tasks)
    await db.documents.bulkAdd(documents)
    await db.compliance.bulkAdd(compliance)
    await db.communications.bulkAdd(communications)
    await db.activityLogs.bulkAdd(activityLogs)
    await db.settings.put(settings)
  })
}
