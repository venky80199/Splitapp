/**
 * Format a numeric amount as currency string.
 * @param {number} amount
 * @param {string} currency - ISO 4217 currency code, defaults to 'USD'
 * @returns {string} e.g. '$130.00'
 */
export function formatCurrency(amount, currency = 'USD') {
  if (amount === null || amount === undefined || isNaN(amount)) return '-';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount));
  } catch (_) {
    return `$${Number(amount).toFixed(2)}`;
  }
}

/**
 * Format a date string as a human-readable short date.
 * @param {string} dateStr
 * @returns {string} e.g. 'Apr 15, 2025'
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch (_) {
    return dateStr;
  }
}

/**
 * Format a date string as relative ('2 days ago') or absolute ('Apr 15') if older.
 * @param {string} dateStr
 * @returns {string}
 */
export function formatRelativeDate(dateStr) {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSec < 60) return 'just now';
    if (diffMin < 60) return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 365) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (_) {
    return dateStr;
  }
}

/**
 * Get initials from a full name (up to 2 letters).
 * @param {string} name
 * @returns {string} e.g. 'AJ'
 */
export function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/**
 * Get an emoji icon for a category.
 * @param {string} category
 * @returns {string}
 */
export function getCategoryIcon(category) {
  const icons = {
    'food': '🍔',
    'food & drink': '🍔',
    'food_and_drink': '🍔',
    'travel': '✈️',
    'utilities': '💡',
    'entertainment': '🎬',
    'shopping': '🛍️',
    'health': '💊',
    'housing': '🏠',
    'transport': '🚗',
    'education': '📚',
    'other': '📦',
  };
  if (!category) return '📦';
  const key = category.toLowerCase().replace(/_/g, ' ');
  return icons[key] || icons[category.toLowerCase()] || '📦';
}

/**
 * Get a human-readable label for a split type.
 * @param {string} splitType
 * @returns {string}
 */
export function getSplitTypeLabel(splitType) {
  const labels = {
    'equal': 'Equal split',
    'exact': 'Exact amounts',
    'percentage': 'By percentage',
    'shares': 'By shares',
    'proportional': 'Proportional',
  };
  if (!splitType) return 'Split';
  return labels[splitType.toLowerCase()] || splitType;
}
