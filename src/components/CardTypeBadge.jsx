// CardTypeBadge: small coloured label showing the detected card brand.
import { CARD_TYPE } from '../types/index.js';
import { CARD_LABELS } from '../utils/cardUtils.js';

export default function CardTypeBadge({ cardType }) {
  if (cardType === CARD_TYPE.UNKNOWN) return null;
  return (
    <span className={`badge badge--${cardType}`} aria-live="polite">
      {CARD_LABELS[cardType]}
    </span>
  );
}
