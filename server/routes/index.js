const express = require('express');

const router = express.Router();

//redirect to article controller
router.get('/public', async (req, res, next) => {
  res.redirect('/dashboard');
});

module.exports = router;
