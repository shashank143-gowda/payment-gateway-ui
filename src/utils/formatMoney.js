// Show an amount with the right currency symbol and separators.
// formatMoney('1250.5', 'INR') -> "₹1,250.50"   formatMoney(20, 'USD') -> "$20.00"
export function formatMoney(amount, currency) {
  const value = Number(amount);
  if (Number.isNaN(value)) return '';
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}
