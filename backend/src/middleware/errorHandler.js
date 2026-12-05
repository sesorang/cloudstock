const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  if (err.code === '23505') {
    return res.status(400).json({ message: 'Data duplikat / sudah ada' });
  }
  if (err.code === '23503') {
    return res.status(400).json({ message: 'Relasi data tidak valid' });
  }
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;