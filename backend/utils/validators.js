const MENU_CATEGORIES = [
  'Coffee',
  'Tea',
  'Cold Beverages',
  'Breakfast',
  'Burgers',
  'Sandwiches',
  'Pizza',
  'Pasta',
  'Desserts',
  'Snacks'
];

const ORDER_STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
const RESERVATION_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const ORDER_TYPES = ['Dine In', 'Takeaway'];
const PAYMENT_METHODS = ['Cash at Counter', 'Pay at Café'];

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidPhone(phone) {
  if (typeof phone !== 'string') return false;
  const digits = phone.replace(/[\s\-+()]/g, '');
  return /^\d{10,15}$/.test(digits);
}

function sanitizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isFutureOrTodayDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const today = new Date();
  const todayStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');
  return dateStr >= todayStr;
}

module.exports = {
  MENU_CATEGORIES,
  ORDER_STATUSES,
  RESERVATION_STATUSES,
  ORDER_TYPES,
  PAYMENT_METHODS,
  isValidEmail,
  isValidPhone,
  sanitizeString,
  isFutureOrTodayDate
};
