// Fake card numbers for testing. They pass the Luhn check but are not real
// cards, so nothing can ever be charged. Safe to show in a demo.
export const TEST_CARDS = [
  { label: 'Visa', number: '4242424242424242', cvv: '123', expiry: '12/30' },
  { label: 'Mastercard', number: '5555555555554444', cvv: '123', expiry: '12/30' },
  { label: 'Amex', number: '378282246310005', cvv: '1234', expiry: '12/30' },
];
