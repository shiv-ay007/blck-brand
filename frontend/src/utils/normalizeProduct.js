export function normalizeProduct(p) {
  if (!p) return null;

  const id = p._id || p.id;
  const primaryImage =
    p.image?.url || (typeof p.image === 'string' ? p.image : '');

  const gallerySet = new Set();
  if (primaryImage) gallerySet.add(primaryImage);
  if (Array.isArray(p.images)) {
    p.images.forEach((img) => {
      const url = img?.url || (typeof img === 'string' ? img : '');
      if (url) gallerySet.add(url);
    });
  }
  if (Array.isArray(p.gallery)) {
    p.gallery.forEach((img) => {
      const url = typeof img === 'string' ? img : img?.src;
      if (url) gallerySet.add(url);
    });
  }

  const galleryList = Array.from(gallerySet);
  const mainImage = primaryImage || galleryList[0] || '/assets/blck-monogram.png';

  const price = Number(p.price ?? p.samplePrice ?? 0);

  return {
    ...p,
    id,
    _id: id,
    slug: id,
    name: p.name || '',
    subName: p.subName || '',
    skuCode: p.skuCode || '',
    productCode: p.skuCode || p.productCode || (id ? String(id).slice(-6).toUpperCase() : ''),
    image: mainImage,
    gallery: galleryList.length ? galleryList : [mainImage],
    samplePrice: price,
    price,
    compareAt: Number(p.compareAt || 0),
    stock: Number(p.stock ?? 0),
    sizes: Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ['One Size'],
    category: p.category?.name || (typeof p.category === 'string' ? p.category : ''),
    categoryId: p.category?._id || p.collectionId || '',
    color: p.subName || p.color || p.category?.name || 'BLCK Edition',
  };
}
