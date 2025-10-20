const express = require('express');
const router = express.Router();
const db = require('../db/db');
const { validateReview } = require('../middleware/validation'); // ฟังก์ชันตรวจสอบข้อมูลรีวิว

// -----------------------------
// GET /api/reviews/:restaurantId
// ดึงรีวิวทั้งหมดของร้าน
// -----------------------------
router.get('/:restaurantId', async (req, res) => {
  try {
    const { restaurantId } = req.params;

    // ตรวจสอบว่าร้านมีอยู่ไหม
    const restaurant = await db.get('SELECT * FROM restaurants WHERE id = ?', [restaurantId]);
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found' });

    // ดึงรีวิวทั้งหมดเรียงล่าสุดก่อน
    const reviews = await db.all(
      'SELECT * FROM reviews WHERE restaurant_id = ? ORDER BY created_at DESC',
      [restaurantId]
    );

    res.json({ success: true, data: reviews, total: reviews.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error fetching reviews' });
  }
});

// -----------------------------
// POST /api/reviews
// เพิ่มรีวิวใหม่
// -----------------------------
router.post('/', validateReview, async (req, res) => {
  try {
    const { restaurantId, userName, rating, comment, visitDate } = req.body;

    // ตรวจสอบว่าร้านมีอยู่ไหม
    const restaurant = await db.get('SELECT id FROM restaurants WHERE id = ?', [restaurantId]);
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found' });

    // บันทึกรีวิวลงฐานข้อมูล
    const result = await db.run(
      `INSERT INTO reviews (restaurant_id, user_name, rating, comment, visit_date)
       VALUES (?, ?, ?, ?, ?)`,
      [
        restaurantId,
        userName.trim(),
        rating,
        comment.trim(),
        visitDate || new Date().toISOString().split('T')[0] // ถ้าไม่ได้ระบุ visitDate ให้ใช้วันที่ปัจจุบัน
      ]
    );

    // ตอบกลับข้อมูลรีวิวที่เพิ่ม
    res.status(201).json({
      success: true,
      message: 'Review added',
      data: {
        id: result.id,
        restaurantId,
        userName,
        rating,
        comment,
        visitDate: visitDate || new Date().toISOString().split('T')[0]
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error adding review' });
  }
});

module.exports = router;
