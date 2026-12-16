// CardPreview: a card-shaped picture that updates live as the user types.
// It flips to show the back while the CVV field has focus.
// aria-hidden: screen readers already hear the real form, so the picture is decoration.
import { CARD_LABELS } from '../utils/cardUtils.js';
import {
  previewCardNumber,
  previewCvv,
  previewExpiry,
  previewName,
} from '../utils/cardPreview.js';

export default function CardPreview({ values, cardType, focusedField }) {
  const flipped = focusedField === 'cvv';

  return (
    <div className="card-scene" aria-hidden="true">
      <div className={`card ${flipped ? 'card--flipped' : ''} card--${cardType}`}>
        {/* Front */}
        <div className="card__face card__front">
          <div className="card__top">
            <span className="card__chip" />
            <span className="card__brand">{CARD_LABELS[cardType]}</span>
          </div>
          <div className={`card__number ${focusedField === 'cardNumber' ? 'is-active' : ''}`}>
            {previewCardNumber(values.cardNumber, cardType)}
          </div>
          <div className="card__bottom">
            <div className={focusedField === 'cardholderName' ? 'is-active' : ''}>
              <span className="card__label">Card holder</span>
              <span className="card__value card__name">{previewName(values.cardholderName)}</span>
            </div>
            <div className={focusedField === 'expiry' ? 'is-active' : ''}>
              <span className="card__label">Expires</span>
              <span className="card__value">{previewExpiry(values.expiry)}</span>
            </div>
          </div>
        </div>

        {/* Back */}
        <div className="card__face card__back">
          <div className="card__stripe" />
          <div className="card__cvv-row">
            <span className="card__label">CVV</span>
            <span className="card__cvv">{previewCvv(values.cvv)}</span>
          </div>
          <span className="card__brand card__brand--back">{CARD_LABELS[cardType]}</span>
        </div>
      </div>
    </div>
  );
}
