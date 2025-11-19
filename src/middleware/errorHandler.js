module.exports = (err, req, res, next) => {
  const isDev = process.env.NODE_ENV !== 'production';
  const status = err && err.status ? err.status : 500;
  const message = err && err.message ? err.message : 'Internal Server Error';
  if (isDev) {
    console.error(err);
    return res.status(status).json({ message, stack: err.stack });
  }
  return res.status(status).json({ message });
};