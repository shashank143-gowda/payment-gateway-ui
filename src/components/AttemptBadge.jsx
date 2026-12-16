// AttemptBadge: "Attempt 2 of 3" with three small dots.
import { MAX_ATTEMPTS } from '../types/index.js';

export default function AttemptBadge({ attempt }) {
  const dots = Array.from({ length: MAX_ATTEMPTS }, (_, i) => i < attempt);
  return (
    <p className="attempt">
      <span className="attempt__dots" aria-hidden="true">
        {dots.map((used, i) => (
          <span key={i} className={`attempt__dot ${used ? 'is-used' : ''}`} />
        ))}
      </span>
      Attempt {attempt} of {MAX_ATTEMPTS}
    </p>
  );
}
