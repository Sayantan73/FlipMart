import { useEffect, useState } from 'react'
import BenefitRow from '../components/BenefitRow'
import CollectionBanner from '../components/CollectionBanner'
import Footer from '../components/Footer'
import HeroSlider from '../components/HeroSlider'
import MensFashionFeature from '../components/MensFashionFeature'
import Navbar from '../components/Navbar'
import Newsletter from '../components/Newsletter'
import PremiumProducts from '../components/PremiumProducts'
import ProductSection from '../components/ProductSection'
import PromoNote from '../components/PromoNote'
import SearchResults from '../components/SearchResults'
import VendorSection from '../components/VendorSection'
import type { CartItem, Product } from '../data/storefront'
import { getProducts } from '../services/catalog'

export default function Home({ accountName, isAdmin = false, isVendor = false }: { accountName?: string; isAdmin?: boolean; isVendor?: boolean }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [searchText, setSearchText] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [isCatalogLoading, setIsCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState('')

  useEffect(() => {
    let active = true

    getProducts()
      .then((catalog) => {
        if (active) setProducts(catalog)
      })
      .catch((error: unknown) => {
        if (active) setCatalogError(error instanceof Error ? error.message : 'Unable to load products.')
      })
      .finally(() => {
        if (active) setIsCatalogLoading(false)
      })

    return () => { active = false }
  }, [])

  function addToCart(product: Product) {
    setCartItems((items) => {
      const currentItem = items.find((item) => item.product.id === product.id)
      if (currentItem) {
        return items.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      }
      return [...items, { product, quantity: 1 }]
    })
  }

  function changeCartQuantity(id: string, change: number) {
    setCartItems((items) => items
      .map((item) => item.product.id === id ? { ...item, quantity: item.quantity + change } : item)
      .filter((item) => item.quantity > 0))
  }

  function removeCartItem(id: string) {
    setCartItems((items) => items.filter((item) => item.product.id !== id))
  }

  const normalizedQuery = searchQuery.toLocaleLowerCase()
  const searchResults = products.filter((product) =>
    product.name.toLocaleLowerCase().includes(normalizedQuery) ||
    product.category?.toLocaleLowerCase().includes(normalizedQuery),
  )

  return (
    <>
      <Navbar
        accountName={accountName}
        isAdmin={isAdmin}
        isVendor={isVendor}
        cartItems={cartItems}
        searchQuery={searchText}
        onSearchChange={setSearchText}
        onSearch={setSearchQuery}
        onChangeCartQuantity={changeCartQuantity}
        onRemoveCartItem={removeCartItem}
      />
      <main className="page-shell">
        <PromoNote />
        <HeroSlider />
        <BenefitRow />
        {isCatalogLoading ? (
          <p className="catalog-state" role="status">Loading products…</p>
        ) : catalogError ? (
          <p className="catalog-state catalog-error" role="alert">Unable to load products: {catalogError}</p>
        ) : products.length === 0 ? (
          <p className="catalog-state">There are no products available right now.</p>
        ) : searchQuery ? (
          <SearchResults
            query={searchQuery}
            products={searchResults}
            onAddToCart={addToCart}
            onClear={() => { setSearchText(''); setSearchQuery('') }}
          />
        ) : (
          <>
            <PremiumProducts products={products.filter((product) => product.section === 'featured')} onAddToCart={addToCart} />
            <CollectionBanner />
            <ProductSection id="fashion" title="Clothing and Girls Collections" link="Explore fashion" products={products.filter((product) => product.section === 'fashion')} onAddToCart={addToCart} className="fashion-section" gridClassName="fashion-grid" />
            <MensFashionFeature products={products.filter((product) => product.section === 'mens')} onAddToCart={addToCart} />
          </>
        )}
        <VendorSection />
        <Newsletter />
      </main>
      <Footer />
    </>
  )
}
