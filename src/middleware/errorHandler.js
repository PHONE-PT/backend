// simple error handler middleware
module.exports = (err, req, res, next) => {
  // log server-side (do not expose stack in production)
  console.error(err);
  const isProd = process.env.NODE_ENV === 'production';
  res.status(err.status || 500).json({
    message: isProd ? 'Internal Server Error' : err.message,
    ...(isProd ? {} : { stack: err.stack })
  });
};