import { useState } from 'react';
import { GameButton } from './GameButton';

type ShopCategory = 'Characters' | 'Skins' | 'Outfits' | 'Emotes' | 'Victory Animations';

const CATEGORIES: ShopCategory[] = [
  'Characters',
  'Skins',
  'Outfits',
  'Emotes',
  'Victory Animations',
];

const PLACEHOLDER_ITEMS: Record<
  ShopCategory,
  { name: string; price: string; rarity: string; icon: string }[]
> = {
  Characters: [
    { name: 'Lady Thunder', price: '1,200 🪙', rarity: 'Epic', icon: '⚡' },
    { name: 'Robo-Slap 9000', price: '250 💎', rarity: 'Legendary', icon: '🤖' },
  ],
  Skins: [
    { name: 'Neon Beast', price: '800 🪙', rarity: 'Rare', icon: '🟣' },
    { name: 'Cyber Professor', price: '150 💎', rarity: 'Epic', icon: '🕶️' },
  ],
  Outfits: [
    { name: 'Golden Championship Belt', price: '600 🪙', rarity: 'Rare', icon: '🥇' },
    { name: 'Disco Tracksuit', price: '950 🪙', rarity: 'Epic', icon: '🕺' },
  ],
  Emotes: [
    { name: 'Dust Off Shoulder', price: '400 🪙', rarity: 'Common', icon: '😏' },
    { name: 'Panic Dance', price: '550 🪙', rarity: 'Rare', icon: '😱' },
  ],
  'Victory Animations': [
    { name: 'Mic Drop Flip', price: '1,100 🪙', rarity: 'Epic', icon: '🎤' },
    { name: 'Confetti Cannon', price: '180 💎', rarity: 'Legendary', icon: '🎉' },
  ],
};

/**
 * Cosmetic shop layout with placeholder catalog items (no real purchases).
 */
export function ShopScreen() {
  const [category, setCategory] = useState<ShopCategory>('Characters');
  const [previewNote, setPreviewNote] = useState<string | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 className="sa-modal-title">Cosmetic Shop</h2>
        <span style={{ fontSize: 12, color: '#facc15', fontWeight: 800 }}>
          PREVIEW CATALOG ONLY
        </span>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {CATEGORIES.map((cat) => (
          <GameButton
            key={cat}
            variant={category === cat ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setCategory(cat);
              setPreviewNote(null);
            }}
          >
            {cat}
          </GameButton>
        ))}
      </div>

      <div className="sa-grid-2">
        {PLACEHOLDER_ITEMS[category].map((item) => (
          <div key={item.name} className="sa-item-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 24,
                  background: 'rgba(168, 85, 247, 0.2)',
                  border: '1px solid rgba(168, 85, 247, 0.45)',
                }}
              >
                {item.icon}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 900 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: '#38bdf8', fontWeight: 700 }}>
                  {item.rarity} · {item.price}
                </div>
              </div>
            </div>
            <GameButton
              variant="secondary"
              size="sm"
              onClick={() =>
                setPreviewNote(
                  `"${item.name}" is a placeholder preview item. Shop purchasing is not enabled yet.`,
                )
              }
            >
              Preview Item
            </GameButton>
          </div>
        ))}
      </div>

      {previewNote && <div className="sa-notice-banner warn">{previewNote}</div>}
    </div>
  );
}
