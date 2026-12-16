// TestCardHint: buttons that fill in a fake test card,
// so anyone can try the demo without a real card.
import { TEST_CARDS } from '../utils/testCards.js';

export default function TestCardHint({ onPick, disabled }) {
  return (
    <div className="test-cards">
      <p className="test-cards__title">
        No card? Use a test card (no real money is charged):
      </p>
      <div className="test-cards__list">
        {TEST_CARDS.map((card) => (
          <button
            key={card.label}
            type="button"
            className="chip"
            onClick={() => onPick(card)}
            disabled={disabled}
          >
            {card.label} ···· {card.number.slice(-4)}
          </button>
        ))}
      </div>
    </div>
  );
}
