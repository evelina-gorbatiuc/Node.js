const logger = (req, res, next) => {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  const date = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  console.log(`${req.method} | ${req.originalUrl} | ${date}`);
  next();
};

module.exports = logger;