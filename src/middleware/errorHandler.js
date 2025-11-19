module.exports = (err, req, res, next) => {
  // 개발 모드일 때만 stack 출력 (환경변수로 제어)
  const isDev = process.env.NODE_ENV !== 'production';
  const status = err && err.status ? err.status : 500;
  const message = err && err.message ? err.message : 'Internal Server Error';

  if (isDev) {
    console.error('Unhandled error:', err);
    return res.status(status).json({
      message,
      stack: err && err.stack ? err.stack : undefined,
    });
  }

  return res.status(status).json({ message });
};