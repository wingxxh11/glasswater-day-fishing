// The shore shop, open between spots. Gear changes the cast and the
// fight in ways you can feel: a wider zone, a slower drain, rarer
// fish. Prices are set so one good catch buys one real choice.

export const SHOP_ITEMS = [
  { id: 'rod', name: 'WILLOW ROD', price: 40, blurb: 'Wider catch zone', max: 3 },
  { id: 'line', name: 'SILK LINE', price: 35, blurb: 'Slower progress drain', max: 3 },
  { id: 'bait', name: 'MOON BAIT', price: 30, blurb: 'Rarer fish find you', max: 3 },
];

export function canAfford(state, item) {
  return state.coins >= item.price && state.gear[item.id] < item.max;
}

export function buyItem(state, id) {
  const item = SHOP_ITEMS.find((i) => i.id === id);
  if (!item || !canAfford(state, item)) return false;
  state.coins -= item.price;
  state.gear[item.id] += 1;
  state.shopNote = `${item.name} Lv${state.gear[item.id]}`;
  return true;
}

export function gearSummary(state) {
  const parts = [];
  if (state.gear.rod) parts.push(`ROD ${state.gear.rod}`);
  if (state.gear.line) parts.push(`LINE ${state.gear.line}`);
  if (state.gear.bait) parts.push(`BAIT ${state.gear.bait}`);
  return parts.length ? parts.join(' · ') : 'BARE HANDS';
}
