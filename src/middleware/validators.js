const { validationResult } = require('express-validator');

exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // format similar to prior responses
    const formatted = errors.array().map(e => ({
      type: 'field',
      msg: e.msg,
      path: e.param,
      location: e.location,
    }));
    return res.status(400).json({ errors: formatted });
  }
  return next();
};