/**
 * Format a numeric amount as Indian Rupee currency (INR / ₹)
 * @param {number|string} amount - Monetary amount to format
 * @param {object} [options] - Optional Intl.NumberFormat options
 * @returns {string} Formatted INR currency string (e.g. "₹25,000")
 */
export const formatCurrency = (amount, options = {}) => {
  if (amount === undefined || amount === null || isNaN(Number(amount))) {
    return '₹0';
  }

  const num = Number(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: options.maximumFractionDigits ?? 0,
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
    ...options,
  }).format(num);
};

/**
 * Format a budget range in INR
 * @param {number|string} minBudget
 * @param {number|string} maxBudget
 * @returns {string} Formatted range (e.g. "₹15,000 – ₹30,000" or "₹15,000")
 */
export const formatBudgetRange = (minBudget, maxBudget) => {
  const hasMin = minBudget !== undefined && minBudget !== null && !isNaN(Number(minBudget));
  const hasMax = maxBudget !== undefined && maxBudget !== null && !isNaN(Number(maxBudget));

  if (hasMin && hasMax) {
    const min = Number(minBudget);
    const max = Number(maxBudget);
    if (min === max) {
      return formatCurrency(min);
    }
    return `${formatCurrency(min)} – ${formatCurrency(max)}`;
  }

  if (hasMin) {
    return formatCurrency(minBudget);
  }

  if (hasMax) {
    return formatCurrency(maxBudget);
  }

  return '₹0';
};

export default formatCurrency;
