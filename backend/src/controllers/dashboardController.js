const db = require('../config/db');

exports.getStats = async (req, res, next) => {
  try {
    // 1. Ambil total data
    const counts = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM products) AS total_products,
        (SELECT COUNT(*) FROM categories) AS total_categories,
        (SELECT COUNT(*) FROM suppliers) AS total_suppliers,
        (SELECT COALESCE(SUM(stock), 0) FROM products) AS total_stock,
        (SELECT COUNT(*) FROM products WHERE stock <= min_stock AND stock > 0) AS low_stock,
        (SELECT COUNT(*) FROM products WHERE stock = 0) AS out_of_stock,
        (SELECT COUNT(*) FROM stock_in) AS total_stock_in,
        (SELECT COUNT(*) FROM stock_out) AS total_stock_out
    `);

    // 2. Ambil data grafik barang masuk & keluar (7 hari terakhir)
    const chartData = await db.query(`
      SELECT 
        TO_CHAR(d.date, 'DD Mon') AS label,
        COALESCE(si.total, 0) AS total_in,
        COALESCE(so.total, 0) AS total_out
      FROM (
        SELECT CURRENT_DATE - i AS date FROM generate_series(0, 6) i
      ) d
      LEFT JOIN (
        SELECT transaction_date, SUM(quantity) AS total FROM stock_in 
        GROUP BY transaction_date
      ) si ON d.date = si.transaction_date
      LEFT JOIN (
        SELECT transaction_date, SUM(quantity) AS total FROM stock_out 
        GROUP BY transaction_date
      ) so ON d.date = so.transaction_date
      ORDER BY d.date ASC
    `);

    // 3. Ambil aktivitas terbaru (5 data)
    const activities = await db.query(`
      SELECT al.*, u.full_name 
      FROM activity_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC LIMIT 5
    `);

    // 4. Ambil produk hampir habis
    const lowStockProducts = await db.query(`
      SELECT id, name, code, stock, min_stock 
      FROM products WHERE stock <= min_stock 
      ORDER BY stock ASC LIMIT 5
    `);

    res.json({
      stats: counts.rows[0],
      charts: chartData.rows,
      activities: activities.rows,
      lowStockProducts: lowStockProducts.rows
    });
  } catch (e) { next(e); }
};