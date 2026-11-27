require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');
const logger = require('../utils/logger');

const DEMO_MENU_ITEMS = [
  // Coffee (4)
  {
    name: 'Cappuccino',
    description: 'Rich double-shot espresso topped with velvety micro-foam and a dusting of dark cocoa.',
    category: 'Coffee',
    price: 160,
    image_url: '/images/coffee.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Cafe Latte',
    description: 'Smooth Arabica espresso blended with steamed milk and silky latte art.',
    category: 'Coffee',
    price: 180,
    image_url: '/images/coffee.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Hazelnut Americano',
    description: 'Slow-pulled double espresso lengthened with hot water and roasted hazelnut essence.',
    category: 'Coffee',
    price: 170,
    image_url: '/images/coffee.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Mystery Mocha',
    description: 'Signature dark chocolate ganache melted into espresso with whipped cream and cinnamon.',
    category: 'Coffee',
    price: 210,
    image_url: '/images/coffee.svg',
    is_available: true,
    is_featured: true
  },

  // Tea (3)
  {
    name: 'Masala Chai',
    description: 'Assam black tea simmered with crushed cardamom, fresh ginger, cloves, and whole milk.',
    category: 'Tea',
    price: 110,
    image_url: '/images/tea.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Matcha Green Latte',
    description: 'Ceremonial Japanese green tea whisked with steamed oat or dairy milk.',
    category: 'Tea',
    price: 210,
    image_url: '/images/tea.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Honey Chamomile Infusion',
    description: 'Soothing golden chamomile blossoms steeped with raw forest honey.',
    category: 'Tea',
    price: 140,
    image_url: '/images/tea.svg',
    is_available: true,
    is_featured: false
  },

  // Cold Beverages (3)
  {
    name: 'Cold Coffee',
    description: 'Chilled espresso shaken with creamy milk, vanilla bean ice cream, and chocolate drizzle.',
    category: 'Cold Beverages',
    price: 190,
    image_url: '/images/cold-beverage.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Iced Caramel Macchiato',
    description: 'Layered iced milk stained with espresso and finished with salted caramel ribbons.',
    category: 'Cold Beverages',
    price: 220,
    image_url: '/images/cold-beverage.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Neon Berry Cooler',
    description: 'Sparkling muddled blueberry, mint, and tangy lime refresher over crushed ice.',
    category: 'Cold Beverages',
    price: 165,
    image_url: '/images/cold-beverage.svg',
    is_available: true,
    is_featured: false
  },

  // Breakfast (3)
  {
    name: 'Avocado Sourdough Toast',
    description: 'Toasted artisan sourdough crowned with smashed avocado, chilli flakes, and poached-style herbs.',
    category: 'Breakfast',
    price: 260,
    image_url: '/images/breakfast.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Maple Butter Pancakes',
    description: 'Fluffy three-stack buttermilk pancakes served with warm maple syrup and whipped butter.',
    category: 'Breakfast',
    price: 240,
    image_url: '/images/breakfast.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Classic Scrambled Bagel',
    description: 'Sesame bagel toasted golden with herb-butter scramble and aged cheddar melt.',
    category: 'Breakfast',
    price: 230,
    image_url: '/images/breakfast.svg',
    is_available: true,
    is_featured: false
  },

  // Burgers (3)
  {
    name: 'Classic Veg Burger',
    description: 'Crispy herb-potato patty, cheddar slice, crunchy lettuce, and smoky house mayo in a brioche bun.',
    category: 'Burgers',
    price: 220,
    image_url: '/images/burger.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Scooby Double Crunch Burger',
    description: 'Double crispy paneer-and-bean patty stacked with caramelized onions and chipotle sauce.',
    category: 'Burgers',
    price: 270,
    image_url: '/images/burger.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Peri-Peri Mushroom Melt',
    description: 'Grilled portobello and spicy peri-peri slaw topped with melted mozzarella.',
    category: 'Burgers',
    price: 250,
    image_url: '/images/burger.svg',
    is_available: true,
    is_featured: false
  },

  // Sandwiches (2)
  {
    name: 'Paneer Tikka Sandwich',
    description: 'Char-grilled spiced paneer cubes, bell peppers, and mint chutney pressed in multigrain bread.',
    category: 'Sandwiches',
    price: 240,
    image_url: '/images/sandwich.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Pesto Mozzarella Panini',
    description: 'Basil pesto, vine tomatoes, and fresh mozzarella toasted crisp on rustic ciabatta.',
    category: 'Sandwiches',
    price: 250,
    image_url: '/images/sandwich.svg',
    is_available: true,
    is_featured: false
  },

  // Pizza (3)
  {
    name: 'Margherita Pizza',
    description: 'Hand-stretched thin crust with San Marzano tomato sauce, fresh mozzarella, and sweet basil.',
    category: 'Pizza',
    price: 280,
    image_url: '/images/pizza.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Farmhouse Roast Pizza',
    description: 'Bell peppers, sweet corn, black olives, red onions, and oregano over bubbling cheese.',
    category: 'Pizza',
    price: 340,
    image_url: '/images/pizza.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Smoky Paneer Pizza',
    description: 'Tandoori-spiced paneer, pickled jalapenos, and roasted garlic cream drizzle.',
    category: 'Pizza',
    price: 360,
    image_url: '/images/pizza.svg',
    is_available: true,
    is_featured: false
  },

  // Pasta (2)
  {
    name: 'White Sauce Pasta',
    description: 'Penne tossed in velvety garlic-parmesan alfredo sauce with broccoli, olives, and sweet corn.',
    category: 'Pasta',
    price: 300,
    image_url: '/images/pasta.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Arrabbiata Penne',
    description: 'Fiery slow-simmered tomato-basil sauce infused with roasted garlic and chilli oil.',
    category: 'Pasta',
    price: 290,
    image_url: '/images/pasta.svg',
    is_available: true,
    is_featured: false
  },

  // Desserts (3)
  {
    name: 'Chocolate Brownie',
    description: 'Warm fudgy Belgian dark chocolate brownie served with roasted walnut crumble.',
    category: 'Desserts',
    price: 170,
    image_url: '/images/dessert.svg',
    is_available: true,
    is_featured: true
  },
  {
    name: 'Classic Tiramisu',
    description: 'Espresso-soaked savoiardi layered with whipped mascarpone cream and cocoa powder.',
    category: 'Desserts',
    price: 260,
    image_url: '/images/dessert.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Biscoff Cheesecake Slice',
    description: 'Creamy baked cheesecake swirled with caramelized Biscoff butter and biscuit crust.',
    category: 'Desserts',
    price: 280,
    image_url: '/images/dessert.svg',
    is_available: true,
    is_featured: false
  },

  // Snacks (2)
  {
    name: 'Truffle Parmesan Fries',
    description: 'Crispy skin-on golden fries tossed in truffle oil, parmesan, and rosemary sea salt.',
    category: 'Snacks',
    price: 180,
    image_url: '/images/snacks.svg',
    is_available: true,
    is_featured: false
  },
  {
    name: 'Cheesy Garlic Breadsticks',
    description: 'Oven-baked herb butter breadsticks loaded with mozzarella and served with marinara dip.',
    category: 'Snacks',
    price: 160,
    image_url: '/images/snacks.svg',
    is_available: true,
    is_featured: false
  }
];

async function runSeed() {
  await db.ensureInitialized();
  logger.info(
    'SEED',
    `Seeding SCOOBY DOOBY DOO (${db.isPostgres ? 'Supabase PostgreSQL' : 'Local SQLite'}) with DEMO/SEED DATA...`
  );

  // Clear existing tables cleanly in an idempotent way
  if (db.isPostgres) {
    await db.query(`
      TRUNCATE TABLE
        order_items,
        orders,
        reservations,
        contact_messages,
        newsletter_subscribers,
        menu_items,
        users
      RESTART IDENTITY CASCADE
    `);
  } else {
    await db.query('DELETE FROM order_items');
    await db.query('DELETE FROM orders');
    await db.query('DELETE FROM reservations');
    await db.query('DELETE FROM contact_messages');
    await db.query('DELETE FROM newsletter_subscribers');
    await db.query('DELETE FROM menu_items');
    await db.query('DELETE FROM users');
    await db.query('DELETE FROM sqlite_sequence');
  }

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const customerPasswordHash = await bcrypt.hash('Customer@123', 10);

  const insertUserSql = `
    INSERT INTO users (full_name, email, phone, password_hash, role, is_demo)
    VALUES ($1, $2, $3, $4, $5, TRUE)
    RETURNING id
  `;

  await db.query(insertUserSql, [
    'Cafe Administrator (Demo)',
    'admin@scoobydoobydoo.demo',
    '9000000000',
    adminPasswordHash,
    'admin'
  ]);

  const c1 = await db.query(insertUserSql, [
    'Aarav Sharma (Demo)',
    'aarav@demo.local',
    '9876543210',
    customerPasswordHash,
    'customer'
  ]);
  const c2 = await db.query(insertUserSql, [
    'Priya Patel (Demo)',
    'priya@demo.local',
    '9812345678',
    customerPasswordHash,
    'customer'
  ]);
  const c3 = await db.query(insertUserSql, [
    'Kabir Verma (Demo)',
    'kabir@demo.local',
    '9823456789',
    customerPasswordHash,
    'customer'
  ]);

  const menuIds = {};
  for (const item of DEMO_MENU_ITEMS) {
    const res = await db.query(
      `INSERT INTO menu_items (
        name, description, category, price, image_url, is_available, is_featured
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        item.name,
        item.description,
        item.category,
        item.price,
        item.image_url,
        item.is_available,
        item.is_featured
      ]
    );
    menuIds[item.name] = res.rows[0].id;
  }

  const insertOrderSql = `
    INSERT INTO orders (
      order_code, user_id, customer_name, customer_phone,
      order_type, payment_method, subtotal, tax_amount,
      total_amount, status, notes, is_demo
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, TRUE)
    RETURNING id
  `;

  const insertOrderItemSql = `
    INSERT INTO order_items (
      order_id, menu_item_id, item_name, unit_price, quantity, line_total
    ) VALUES ($1, $2, $3, $4, $5, $6)
  `;

  const o1 = await db.query(insertOrderSql, [
    'DEMO-ORD-101',
    c1.rows[0].id,
    'Aarav Sharma (Demo)',
    '9876543210',
    'Dine In',
    'Cash at Counter',
    500,
    25,
    525,
    'Completed',
    'Extra cocoa powder on cappuccino (Demo order)'
  ]);
  await db.query(insertOrderItemSql, [
    o1.rows[0].id,
    menuIds['Cappuccino'],
    'Cappuccino',
    160,
    2,
    320
  ]);
  await db.query(insertOrderItemSql, [
    o1.rows[0].id,
    menuIds['Truffle Parmesan Fries'],
    'Truffle Parmesan Fries',
    180,
    1,
    180
  ]);

  const o2 = await db.query(insertOrderSql, [
    'DEMO-ORD-102',
    c2.rows[0].id,
    'Priya Patel (Demo)',
    '9812345678',
    'Takeaway',
    'Pay at Café',
    470,
    23.5,
    493.5,
    'Preparing',
    'Less ice in cold coffee (Demo order)'
  ]);
  await db.query(insertOrderItemSql, [
    o2.rows[0].id,
    menuIds['Cold Coffee'],
    'Cold Coffee',
    190,
    1,
    190
  ]);
  await db.query(insertOrderItemSql, [
    o2.rows[0].id,
    menuIds['Margherita Pizza'],
    'Margherita Pizza',
    280,
    1,
    280
  ]);

  const o3 = await db.query(insertOrderSql, [
    'DEMO-ORD-103',
    c3.rows[0].id,
    'Kabir Verma (Demo)',
    '9823456789',
    'Dine In',
    'Cash at Counter',
    470,
    23.5,
    493.5,
    'Pending',
    'Table near window (Demo order)'
  ]);
  await db.query(insertOrderItemSql, [
    o3.rows[0].id,
    menuIds['White Sauce Pasta'],
    'White Sauce Pasta',
    300,
    1,
    300
  ]);
  await db.query(insertOrderItemSql, [
    o3.rows[0].id,
    menuIds['Chocolate Brownie'],
    'Chocolate Brownie',
    170,
    1,
    170
  ]);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const dayAfter = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);

  const insertResSql = `
    INSERT INTO reservations (
      reservation_code, user_id, customer_name, email, phone,
      reservation_date, reservation_time, guests, special_request, status, is_demo
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, TRUE)
  `;

  await db.query(insertResSql, [
    'DEMO-RES-201',
    c1.rows[0].id,
    'Aarav Sharma (Demo)',
    'aarav@demo.local',
    '9876543210',
    tomorrow,
    '19:00',
    4,
    'Corner sofa booth for a study group (Demo)',
    'Confirmed'
  ]);

  await db.query(insertResSql, [
    'DEMO-RES-202',
    c2.rows[0].id,
    'Priya Patel (Demo)',
    'priya@demo.local',
    '9812345678',
    dayAfter,
    '17:30',
    2,
    'Window seating preferred (Demo)',
    'Pending'
  ]);

  await db.query(
    `INSERT INTO contact_messages (name, email, phone, subject, message, is_read, is_demo)
     VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
    [
      'Rohan Mehta (Demo)',
      'rohan@demo.local',
      '9898989898',
      'College Club Meetup Inquiry',
      'Hi! Can we reserve 3 tables for our coding club coffee evening next Friday? (Sample demo message)',
      false
    ]
  );

  await db.query(
    `INSERT INTO contact_messages (name, email, phone, subject, message, is_read, is_demo)
     VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
    [
      'Ananya Rao (Demo)',
      'ananya@demo.local',
      '9797979797',
      'Loved the Mystery Mocha!',
      'Tried the Mystery Mocha and Paneer Tikka Sandwich during the demo showcase — awesome combo! (Sample demo message)',
      true
    ]
  );

  logger.info(
    'SEED',
    `Seed complete: ${DEMO_MENU_ITEMS.length} menu items, 4 demo users, 3 sample orders, 2 sample reservations, 2 sample messages.`
  );
}

runSeed()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error('SEED', `Seed failed: ${err.message}`);
    process.exit(1);
  });
