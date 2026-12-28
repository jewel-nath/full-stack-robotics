// The robot cut out of cardboard for Build: its corners in units, 12 for 1 cm, its two holes, and where the coin is taped.

export const CARD_CM = 12;
export const SHAPE = [[-96, 104], [-96, -10], [-58, -10], [-58, -66], [-70, -66], [-70, -132], [26, -132], [26, -66], [14, -66], [14, -10], [120, -58], [132, -26], [66, 30], [66, 104]];
export const HOLES = [[-58, -118], [114, -40]];
export const COIN = { at: [6, -112], share: 0.25 }; // of the mass of card and coin together: 5 g on 15 g of card. Assumed
