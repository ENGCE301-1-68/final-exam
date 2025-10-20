const db = require('./db');

const sampleRestaurants = [
  {
    name: 'ส้มตำนำ้อง',
    category: 'อาหารไทย',
    description: 'ร้านส้มตำอร่อยแบบดั้งเดิม',
    location: 'ตลาดนัดสวนจตุจักร',
    price_range: 1,
    phone: '02-123-4567',
    image_url: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=400',
    open_hours: '10:00-20:00'
  },
  // TODO: เพิ่มข้อมูลร้านเพิ่มเติม
 {
    name: 'อร่อยจัง ตะวันตก',
    category: 'อาหารตะวันตก',
    description: 'ร้านอาหารตะวันตกบรรยากาศอบอุ่น เสิร์ฟสเต็กและพาสต้า',
    location: 'สุขุมวิท 39',
    price_range: 3,
    phone: '02-987-6543',
    image_url: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=400',
    open_hours: '11:00-22:00'
  },
  {
    name: 'ฮานะ ซูชิ',
    category: 'อาหารญี่ปุ่น',
    description: 'ซูชิและซาซิมิสดใหม่ทุกวัน เชฟมากประสบการณ์จากโตเกียว',
    location: 'เซ็นทรัลเวิลด์ ชั้น 6',
    price_range: 3,
    phone: '02-555-8899',
    image_url: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=400',
    open_hours: '10:30-21:00'
  },
  {
    name: 'เบอร์เกอร์ฮีโร่',
    category: 'ฟาสต์ฟู้ด',
    description: 'เบอร์เกอร์โฮมเมดชิ้นใหญ่ เครื่องแน่น พร้อมเฟรนช์ฟรายส์กรอบนอกนุ่มใน',
    location: 'MBK Center ชั้น G',
    price_range: 2,
    phone: '02-321-7788',
    image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400',
    open_hours: '09:00-21:00'
  },
];

const sampleReviews = [
  {
    restaurantId: 1,
    userName: 'สมชาย ใจดี',
    rating: 5,
    comment: 'อร่อยมากครับ ส้มตำสดใหม่เสมอ',
    visitDate: '2024-10-01'
  },
  // TODO: เพิ่มข้อมูลรีวิวเพิ่มเติม
];

async function seed() {
  try {
    // INSERT restaurants
    for (let restaurant of sampleRestaurants) {
      await db.run(
        `INSERT INTO restaurants (name, category, description, location, price_range, phone, image_url, open_hours)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          restaurant.name,
          restaurant.category,
          restaurant.description,
          restaurant.location,
          restaurant.price_range,
          restaurant.phone,
          restaurant.image_url,
          restaurant.open_hours
        ]
      );
    }

    // INSERT reviews
    for (let review of sampleReviews) {
      await db.run(
        `INSERT INTO reviews (restaurant_id, user_name, rating, comment, visit_date)
         VALUES (?, ?, ?, ?, ?)`,
        [
          review.restaurantId,
          review.userName,
          review.rating,
          review.comment,
          review.visitDate
        ]
      );
    }

    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

seed();