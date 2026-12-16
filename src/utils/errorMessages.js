// Turn error types into sentences a customer understands.
// We never show raw error objects or stack traces to the user.
import { ERROR_TYPE } from '../types/index.js';

export function friendlyMessage(errorType, reason) {
  switch (errorType) {
    case ERROR_TYPE.DECLINED:
      return reason
        ? `Your bank declined this payment: ${reason}.`
        : 'Your bank declined this payment.';
    case ERROR_TYPE.TIMEOUT:
      return 'The bank took too long to respond, so we stopped waiting. You have not been charged.';
    case ERROR_TYPE.NETWORK:
      return 'We could not reach the payment server. Check your internet connection and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
