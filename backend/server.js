// ===== Import Dependencies =====
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const restaurantRoutes = require('./routes/restaurants');
const reviewRoutes = require('./routes/reviews');

// ===== App Config =====
const app = express();
const PORT = process.env.PORT || 3000;

// ===== Middleware =====
app.use(cors());
app.use(express.json());

// ===== Default Route =====
app.get('/', (req, res) => {
    res.json({
        message: 'Restaurant Review API (SQLite)',
        version: '1.0.0',
        endpoints: {
            restaurants: '/api/restaurants',
            reviews: '/api/reviews',
            stats: '/api/stats'
        }
    });
});

// ===== Main Routes =====
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/reviews', reviewRoutes);

// ===== Stats Route =====
// - จำนวนร้านทั้งหมด
// - จำนวนรีวิวทั้งหมด
// - ค่าเฉลี่ย rating ทั้งระบบ
// - Top 5 ร้านอาหารที่คะแนนสูงสุด
app.get('/api/stats', async (req, res) => {
    try {
        const db = require('./db/db');

        // จำนวนร้านทั้งหมด
        const [{ totalRestaurants }] = await db.all(
            'SELECT COUNT(*) AS totalRestaurants FROM restaurants'
        );

        // จำนวนรีวิวทั้งหมด
        const [{ totalReviews }] = await db.all(
            'SELECT COUNT(*) AS totalReviews FROM reviews'
        );

        // ค่าคะแนนเฉลี่ยทั้งหมด
        const [{ avgRating }] = await db.all(
            'SELECT ROUND(AVG(rating), 1) AS avgRating FROM reviews'
        );

        // Top 5 ร้านที่มีคะแนนเฉลี่ยสูงสุด
        const topRestaurants = await db.all(`
      SELECT r.id, r.name,
             ROUND(AVG(rv.rating), 1) AS averageRating,
             COUNT(rv.id) AS totalReviews
      FROM restaurants r
      LEFT JOIN reviews rv ON rv.restaurant_id = r.id
      GROUP BY r.id
      HAVING totalReviews > 0
      ORDER BY averageRating DESC, totalReviews DESC
      LIMIT 5
    `);

        // ส่งผลลัพธ์ออก
        res.json({
            success: true,
            data: {
                totalRestaurants: totalRestaurants || 0,
                totalReviews: totalReviews || 0,
                averageRating: avgRating || 0,
                topRestaurants
            }
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching stats'
        });
    }
});

// ===== Error Handler =====
app.use((err, req, res, next) => {
    console.error('Internal error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// ===== Start Server =====
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});