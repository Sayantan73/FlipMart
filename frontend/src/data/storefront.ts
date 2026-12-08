export type ProductSection = 'featured' | 'fashion' | 'mens'

export type Product = {
  id: string
  name: string
  image: string
  price: number
  oldPrice?: number
  badge?: string
  rating: number
  category: string
  section: ProductSection
  stock: number
  active: boolean
}

export type CartItem = {
  product: Product
  quantity: number
}

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatPrice(price: number) {
  return currencyFormatter.format(price)
}

export function productImageUrl(image: string) {
  return image.startsWith('http')
    ? image
    : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=560&h=620&q=85`
}

export const slides: { eyebrow: string; title: string; emphasis: string; copy: string; button: string; image: string; color: string }[] = [
  { eyebrow: 'THE ACCESSORY EDIT', title: 'A little more', emphasis: 'extraordinary.', copy: 'The bags you’ll carry everywhere. Find your new favorite, up to 40% off.', button: 'Shop the collection', image: 'photo-1584917865442-de89df76afd3', color: 'sand' },
  { eyebrow: 'THE EVERYDAY ICONS', title: 'Made for your', emphasis: 'every day.', copy: 'Good design, better prices. Meet the pieces worth making room for.', button: 'Explore bestsellers', image: 'photo-1548036328-c9fa89d128fa', color: 'rose' },
  { eyebrow: 'A FRESH POINT OF VIEW', title: 'Your next', emphasis: 'favorite thing.', copy: 'A little something new, from the brands you love. Up to 50% off.', button: 'Discover the edit', image: 'photo-1590874103328-eac38a683ce7', color: 'blue' },
]
