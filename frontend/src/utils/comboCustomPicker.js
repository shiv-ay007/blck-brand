export function resolveComboCategoryInfo(combo, rawCombo = null) {
  const categoryId = String(
    rawCombo?.category?._id ||
      rawCombo?.category ||
      combo?.categoryId ||
      rawCombo?.products?.[0]?.category?._id ||
      rawCombo?.products?.[0]?.category ||
      combo?.socks?.[0]?.categoryId ||
      ''
  );

  const categoryName = String(
    rawCombo?.category?.name ||
      combo?.categoryName ||
      rawCombo?.products?.[0]?.category?.name ||
      combo?.socks?.[0]?.category ||
      combo?.collectionName ||
      ''
  ).trim();

  return { categoryId, categoryName };
}

export function buildSelectedSocksSummary(selectedSocks = []) {
  if (!Array.isArray(selectedSocks) || !selectedSocks.length) return '';

  const grouped = new Map();
  for (const sock of selectedSocks) {
    const id = String(sock?._id || sock?.id || sock?.name || '');
    if (!id) continue;
    if (grouped.has(id)) {
      grouped.get(id).count += 1;
    } else {
      grouped.set(id, { name: sock?.name || 'BLCK Socks', count: 1 });
    }
  }

  return Array.from(grouped.values())
    .map((entry) => (entry.count > 1 ? `${entry.name} ×${entry.count}` : entry.name))
    .join(' + ');
}

export function buildCustomComboCartPayload(combo, selectedSocks = []) {
  const selectedProductIds = selectedSocks
    .map((sock) => String(sock?._id || sock?.id || ''))
    .filter(Boolean);

  const customKey = selectedProductIds.length
    ? `custom:${selectedProductIds.join(',')}`
    : '';

  return {
    id: combo.id || combo._id,
    _id: combo._id || combo.id,
    name: combo.name,
    image: selectedSocks[0]?.image || combo.image || '/assets/blck-monogram.png',
    samplePrice: Number(combo.price ?? combo.salePrice ?? 0),
    price: Number(combo.price ?? combo.salePrice ?? 0),
    category: '3-PAIR COMBO',
    detailPath: combo.detailPath || `/combo-pair/${combo._id || combo.id}`,
    customKey,
    selectedProductIds,
    selectedSocks: selectedSocks.map((s) => ({
      id: String(s?._id || s?.id || ''),
      name: s?.name || 'BLCK Socks',
      image: s?.image || '',
    })),
    customSelectionText: buildSelectedSocksSummary(selectedSocks),
  };
}
