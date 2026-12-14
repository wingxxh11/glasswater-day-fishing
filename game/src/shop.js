export const SHOP_ITEMS = [ {id: 'rod',name: 'WILLOW ROD',price: 40,blurb: 'Wider catch zone',max: 3},
  {id: 'line',name: 'SILK LINE',price: 35,blurb: 'Slower progress drain',max: 3},
  {id: 'bait',name: 'MOON BAIT',price: 30,blurb: 'Rarer fish find you',max: 3},
];

export function canAfford(st,item) { return st.coins >= item.price && st.gear[item.id] < item.max;
}

export function buyItem(st,id) { const item = SHOP_ITEMS.find((i) => i.id === id);
  if (!item || !canAfford(st,item)) return false; st.coins -= item.price; st.gear[item.id] += 1;
  st.shopNote = `${item.name} upgraded to Lv${st.gear[item.id]} · -${item.price}c`; return true;
}

export function gearSummary(st) { const parts = [];
  if (st.gear.rod)parts.push(`ROD ${st.gear.rod}`); if (st.gear.line)parts.push(`LINE ${st.gear.line}`);
  if (st.gear.bait)parts.push(`BAIT ${st.gear.bait}`); return parts.length ? parts.join(' · ') : 'BARE HANDS';
}
