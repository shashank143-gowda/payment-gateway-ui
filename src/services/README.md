Talking to the "outside world" lives here. `mockGateway.js` (added in a later
commit) pretends to be a bank: it takes a payment and an AbortSignal and
randomly returns success, failure or a slow reply that times out.
