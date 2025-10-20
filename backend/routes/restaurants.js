const express = require('express');
const router = express.Router();
const db = require('../db/db');

// GET /api/restaurants
// ดึงร้านอาหารทั้งหมด พร้อมตัวกรอง (search, category, minRating, priceRange)
router.get('/', async (req, res) => {
  try {
    const { search, category, minRating, priceRange } = req.query;

    // SQL ดึงร้านอาหาร + คำนวณ averageRating และ totalReviews
    let sql = `
      SELECT r.*, 
             IFNULL(AVG(rv.rating),0) AS averageRating,
             COUNT(rv.id) AS totalReviews
      FROM restaurants r
      LEFT JOIN reviews rv ON r.id = rv.restaurant_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ' AND (r.name LIKE ? OR r.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
      sql += ' AND r.category = ?';
      params.push(category);
    }

    sql += ' GROUP BY r.id';

    if (minRating) {
      sql += ' HAVING averageRating >= ?';
      params.push(parseFloat(minRating));
    }

    if (priceRange) {
      sql += params.length ? ' AND r.price_range = ?' : ' HAVING r.price_range = ?';
      params.push(parseInt(priceRange));
    }

    const restaurants = await db.all(sql, params);

    // ตอบกลับข้อมูลร้าน พร้อมปรับ averageRating เป็นทศนิยม 1 ตำแหน่ง
    res.json({
      success: true,
      data: restaurants.map(r => ({
        ...r,
        averageRating: parseFloat(r.averageRating.toFixed(1))
      })),
      total: restaurants.length
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error fetching restaurants' });
  }
});

// GET /api/restaurants/:id
// ดึงรายละเอียดร้านอาหารและรีวิวทั้งหมด
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await db.get('SELECT * FROM restaurants WHERE id = ?', [id]);
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found' });

    const reviews = await db.all(
      'SELECT * FROM reviews WHERE restaurant_id = ? ORDER BY created_at DESC',
      [id]
    );

    // คำนวณ averageRating
    let avgRating = 0;
    if (reviews.length > 0) {
      avgRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
    }

    res.json({
      success: true,
      data: {
        ...restaurant,
        averageRating: parseFloat(avgRating),
        totalReviews: reviews.length,
        reviews
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error fetching restaurant' });
  }
});

// BONUS: GET /api/restaurants/category/:category
// ดึงร้านอาหารตามหมวดหมู่ พร้อม averageRating และ totalReviews
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;

    const restaurants = await db.all(
      `
      SELECT r.*, 
             IFNULL(AVG(rv.rating),0) AS averageRating,
             COUNT(rv.id) AS totalReviews
      FROM restaurants r
      LEFT JOIN reviews rv ON r.id = rv.restaurant_id
      WHERE r.category = ?
      GROUP BY r.id
      `,
      [category]
    );

    res.json({
      success: true,
      data: restaurants.map(r => ({
        ...r,
        averageRating: parseFloat(r.averageRating.toFixed(1))
      })),
      total: restaurants.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching restaurants by category' });
  }
});

module.exports = router;
