/**
 * Fills the database with demo data so the app can be shown immediately.
 * Usage: npm run seed        (safe to re-run - it clears the tables first)
 *
 * Every seeded account uses the password:  Admin@123
 * All seeded names respect the 20-60 character rule from the spec.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const PASSWORD = 'Admin@123';

const admins = [
  {
    name: 'System Administrator Master Account',
    email: 'admin@storerate.com',
    address: '4th Floor, Tech Park One, Baner Road, Pune, Maharashtra 411045',
  },
];

const owners = [
  ['Rajesh Kumar Deshmukh Patil', 'rajesh.owner@storerate.com', 'Shop 12, FC Road, Shivajinagar, Pune 411005'],
  ['Anitha Krishnan Venkatesan', 'anitha.owner@storerate.com', '221 Brigade Road, Bengaluru, Karnataka 560001'],
  ['Mohammed Faizal Abdul Rahman', 'faizal.owner@storerate.com', '18 Park Street, Kolkata, West Bengal 700016'],
  ['Priyanka Suresh Chandrashekar', 'priyanka.owner@storerate.com', 'Plot 7, Banjara Hills, Hyderabad 500034'],
  ['Gurpreet Singh Bhatia Ahluwalia', 'gurpreet.owner@storerate.com', 'A-14 Connaught Place, New Delhi 110001'],
];

const users = [
  ['Vikram Aditya Ramachandran', 'vikram.user@storerate.com', 'Flat 302, Green Valley, Kothrud, Pune 411038'],
  ['Sneha Balasubramanian Iyer', 'sneha.user@storerate.com', '55 Marine Drive, Mumbai, Maharashtra 400020'],
  ['Arjun Nandakumar Chatterjee', 'arjun.user@storerate.com', '9 Salt Lake Sector V, Kolkata 700091'],
  ['Meera Lakshmi Narayanaswamy', 'meera.user@storerate.com', '78 Anna Salai, Chennai, Tamil Nadu 600002'],
  ['Kartik Raghavendra Joshi Rao', 'kartik.user@storerate.com', '12 MG Road, Indore, Madhya Pradesh 452001'],
  ['Fatima Zahra Sheikh Qureshi', 'fatima.user@storerate.com', '44 Charminar Road, Hyderabad 500002'],
  ['Nikhil Prakash Wadhwa Malhotra', 'nikhil.user@storerate.com', '101 Sector 62, Noida, Uttar Pradesh 201301'],
  ['Divya Shankar Mukhopadhyay', 'divya.user@storerate.com', '23 Jubilee Hills, Hyderabad, Telangana 500033'],
];

const stores = [
  ['The Daily Grind Coffee Roasters', 'hello@dailygrind.com', '21 Koregaon Park, Pune, Maharashtra 411001', 0],
  ['Sunrise Organic Grocery Market', 'contact@sunriseorganic.com', '88 Indiranagar 100ft Road, Bengaluru 560038', 1],
  ['Pixel Point Electronics Emporium', 'support@pixelpoint.in', '5 Nehru Place, New Delhi 110019', 2],
  ['Bella Vista Italian Restaurant', 'book@bellavista.co.in', '17 Colaba Causeway, Mumbai 400005', 3],
  ['Urban Thread Clothing Boutique', 'care@urbanthread.com', '9 Commercial Street, Bengaluru 560001', 4],
  ['Green Leaf Ayurvedic Pharmacy', 'info@greenleafayur.com', '33 Sarojini Nagar, New Delhi 110023', null],
  ['Chapter One Books And Stationery', 'hello@chapterone.in', '14 Church Street, Bengaluru 560001', null],
  ['Wheels Express Auto Service Hub', 'service@wheelsexpress.in', '62 GST Road, Chennai 600045', null],
];

async function run() {
  const hash = await bcrypt.hash(PASSWORD, 10);
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query('TRUNCATE TABLE ratings');
    await conn.query('TRUNCATE TABLE stores');
    await conn.query('TRUNCATE TABLE users');
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    for (const a of admins) {
      await conn.query(
        'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, ?)',
        [a.name, a.email, hash, a.address, 'ADMIN']
      );
    }

    const ownerIds = [];
    for (const [name, email, address] of owners) {
      const [r] = await conn.query(
        'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, ?)',
        [name, email, hash, address, 'OWNER']
      );
      ownerIds.push(r.insertId);
    }

    const userIds = [];
    for (const [name, email, address] of users) {
      const [r] = await conn.query(
        'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, ?)',
        [name, email, hash, address, 'USER']
      );
      userIds.push(r.insertId);
    }

    const storeIds = [];
    for (const [name, email, address, ownerIdx] of stores) {
      const [r] = await conn.query(
        'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
        [name, email, address, ownerIdx === null ? null : ownerIds[ownerIdx]]
      );
      storeIds.push(r.insertId);
    }

    // Deterministic-ish spread of ratings so charts look believable.
    let seedCounter = 3;
    const nextRating = () => {
      seedCounter = (seedCounter * 7 + 5) % 11;
      return Math.min(5, Math.max(1, Math.round(seedCounter / 2) || 3));
    };

    for (const storeId of storeIds) {
      for (const userId of userIds) {
        if ((storeId + userId) % 4 === 0) continue; // leave some stores unrated by some users
        await conn.query(
          'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
          [userId, storeId, nextRating()]
        );
      }
    }

    await conn.commit();

    console.log('Seed complete.');
    console.log('---------------------------------------------');
    console.log('Admin        : admin@storerate.com  / Admin@123');
    console.log('Store Owner  : rajesh.owner@storerate.com / Admin@123');
    console.log('Normal User  : vikram.user@storerate.com  / Admin@123');
    console.log('---------------------------------------------');
  } catch (err) {
    await conn.rollback();
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

run();
