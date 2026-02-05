/**
 * TODO (Assessment Task - Backend 2): Implement validation for POST /api/orders body.
 * Validate that req.body has:
 * - items: array of { productId: string, quantity: number }
 * - each item must have productId (non-empty string) and quantity (positive integer)
 * If invalid, respond with 400 and { error: '...' } and do not call next().
 * If valid, call next().
 */
function validateOrderBody(req, res, next) {
  const { items } = req.body;

  // Check if items array exists
  if (!items) {
    return res.status(400).json({ error: 'items array is required' });
  }

  // Check if items is an array
  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'items must be an array' });
  }

  // Check if items array is not empty
  if (items.length === 0) {
    return res.status(400).json({ error: 'items array cannot be empty' });
  }

  // Validate each item
  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    // Check if productId exists and is a non-empty string
    if (!item.productId || typeof item.productId !== 'string' || item.productId.trim() === '') {
      return res.status(400).json({ 
        error: `items[${i}].productId must be a non-empty string` 
      });
    }

    // Check if quantity exists and is a positive integer
    if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity <= 0) {
      return res.status(400).json({ 
        error: `items[${i}].quantity must be a positive integer` 
      });
    }
  }

  // All validations passed
  next();
}

module.exports = { validateOrderBody };
