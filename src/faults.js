// Fire drills switch one of three pre-written faults on in the practice copy.
// Set FAULT to one of these names. Production never sets it.
export const FAULTS = ['REFUNDS_ERRORS', 'SLOW_CHECKOUT', 'BAD_CONFIG'];

export function activeFault(env = process.env) {
  const f = env.FAULT;
  return FAULTS.includes(f) ? f : null;
}
