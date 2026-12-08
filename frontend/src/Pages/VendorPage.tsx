import { useEffect, useState, type FormEvent } from 'react'
import type { AuthUser } from '../services/auth'
import {
  createVendorProduct,
  getVendorProducts,
  productSections,
  type VendorProductInput,
} from '../services/catalog'
import { formatPrice, productImageUrl, type Product, type ProductSection } from '../data/storefront'
import './VendorPage.css'

type ProductDraft = {
  name: string
  image: string
  category: string
  section: ProductSection
  price: string
  oldPrice: string
  stock: string
  badge: string
}

const emptyDraft: ProductDraft = {
  name: '',
  image: '',
  category: '',
  section: 'featured',
  price: '',
  oldPrice: '',
  stock: '1',
  badge: '',
}

type VendorPageProps = {
  user: AuthUser | null
  isLoading: boolean
  error: string
  onLogin: (email: string, password: string) => Promise<void>
  onSignup: (name: string, email: string, password: string) => Promise<void>
  onLogout: () => Promise<void>
  onClearError: () => void
}

export default function VendorPage({
  user,
  isLoading,
  error,
  onLogin,
  onSignup,
  onLogout,
  onClearError,
}: VendorPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft)
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [productError, setProductError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (isLoading || user?.role !== 'vendor') return

    let active = true
    getVendorProducts()
      .then((vendorProducts) => {
        if (active) setProducts(vendorProducts)
      })
      .catch((requestError: unknown) => {
        if (active) setProductError(requestError instanceof Error ? requestError.message : 'Unable to load your products.')
      })
      .finally(() => {
        if (active) setIsLoadingProducts(false)
      })

    return () => { active = false }
  }, [isLoading, user])

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === 'signup' && password !== confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }

    setFormError('')
    onClearError()
    setIsSubmitting(true)
    try {
      if (mode === 'signup') await onSignup(name.trim(), email.trim(), password)
      else await onLogin(email.trim(), password)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setProductError('')
    setNotice('')

    const product: VendorProductInput = {
      name: draft.name.trim(),
      image: draft.image.trim(),
      category: draft.category.trim(),
      section: draft.section,
      price: Number(draft.price),
      oldPrice: draft.oldPrice.trim() ? Number(draft.oldPrice) : undefined,
      stock: Number(draft.stock),
      badge: draft.badge.trim(),
    }

    try {
      const createdProduct = await createVendorProduct(product)
      setProducts((current) => [createdProduct, ...current])
      setDraft(emptyDraft)
      setNotice('Your product is live in the storefront.')
    } catch (requestError) {
      setProductError(requestError instanceof Error ? requestError.message : 'Unable to add this product.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <main className="vendor-access" role="status">Checking your account…</main>
  }

  if (user?.role === 'vendor') {
    return (
      <main className="vendor-dashboard">
        <header className="vendor-topbar">
          <a className="brand" href="#" aria-label="Flipmart store"><span className="brand-mark">f<span>.</span></span><span>flipmart</span></a>
          <div className="vendor-topbar-actions">
            <span>{user.name || user.email}</span>
            <a href="#">View store</a>
            <button type="button" onClick={() => void onLogout()}>Log out</button>
          </div>
        </header>
        <div className="vendor-content">
          <div className="vendor-heading">
            <div>
              <span className="admin-kicker">FLIPMART SELLER STUDIO</span>
              <h1>Your store</h1>
              <p>Publish products to the Flipmart storefront and manage your listings.</p>
            </div>
            <span className="vendor-listing-count">{products.length} {products.length === 1 ? 'product' : 'products'}</span>
          </div>

          {(productError || notice) && (
            <p className={productError ? 'admin-alert' : 'admin-notice'} role={productError ? 'alert' : 'status'}>
              {productError || notice}
            </p>
          )}

          <section className="admin-panel vendor-upload-panel">
            <div className="admin-panel-heading">
              <div><span className="admin-kicker">NEW LISTING</span><h2>Upload a product</h2></div>
            </div>
            <form className="admin-product-form" onSubmit={handleCreateProduct}>
              <label>
                Product name
                <input required maxLength={120} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
              </label>
              <label>
                Image URL or Unsplash photo ID
                <input required maxLength={1000} value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="photo-... or https://..." />
              </label>
              <label>
                Category
                <input required maxLength={80} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} placeholder="Electronics, Clothing..." />
              </label>
              <label>
                Storefront section
                <select value={draft.section} onChange={(event) => setDraft({ ...draft, section: event.target.value as ProductSection })}>
                  {productSections.map((section) => <option key={section.value} value={section.value}>{section.label}</option>)}
                </select>
              </label>
              <label>
                Price (USD)
                <input required type="number" min="0" step="0.01" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} />
              </label>
              <label>
                Original price (optional)
                <input type="number" min="0" step="0.01" value={draft.oldPrice} onChange={(event) => setDraft({ ...draft, oldPrice: event.target.value })} />
              </label>
              <label>
                Stock quantity
                <input required type="number" min="0" step="1" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} />
              </label>
              <label>
                Badge (optional)
                <input maxLength={40} value={draft.badge} onChange={(event) => setDraft({ ...draft, badge: event.target.value })} placeholder="New, Sale..." />
              </label>
              <div className="admin-form-actions">
                <button className="admin-primary-button" type="submit" disabled={isSaving}>
                  {isSaving ? 'Publishing…' : 'Publish product'}
                </button>
              </div>
            </form>
          </section>

          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div><span className="admin-kicker">YOUR CATALOG</span><h2>Published products</h2></div>
              <span className="admin-product-count">{products.length} listings</span>
            </div>
            {isLoadingProducts ? (
              <p className="admin-empty" role="status">Loading your products…</p>
            ) : products.length === 0 ? (
              <div className="admin-empty"><strong>No products yet</strong><p>Your published listings will appear here.</p></div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-product-table">
                  <thead><tr><th>Product</th><th>Section</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td><div className="admin-product-cell"><img src={productImageUrl(product.image)} alt="" /><div><strong>{product.name}</strong><span>{product.category}</span></div></div></td>
                        <td>{productSections.find((section) => section.value === product.section)?.label}</td>
                        <td>{formatPrice(product.price)}</td>
                        <td>{product.stock}</td>
                        <td><span className="admin-status is-published">Published</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    )
  }

  if (user) {
    return (
      <main className="vendor-access">
        <section>
          <a className="brand" href="#" aria-label="Flipmart home"><span className="brand-mark">f<span>.</span></span><span>flipmart</span></a>
          <h1>Vendor account required</h1>
          <p>You’re signed in as {user.email}. Sign out to create or access a vendor account.</p>
          <button className="admin-primary-button" type="button" onClick={() => void onLogout()}>Sign out</button>
          {user.role === 'admin' && <a className="admin-secondary-link" href="#admin">Go to admin dashboard</a>}
          <a className="admin-secondary-link" href="#">Return to store</a>
        </section>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="vendor-auth-title">
        <a className="brand auth-brand" href="#" aria-label="Flipmart home"><span className="brand-mark">f<span>.</span></span><span>flipmart</span></a>
        <div className="auth-content">
          <span className="auth-kicker">FLIPMART SELLER STUDIO</span>
          <h1 id="vendor-auth-title">{mode === 'signup' ? 'Open your seller account' : 'Welcome back, seller'}</h1>
          <p className="auth-description">{mode === 'signup' ? 'Join independent brands selling thoughtful finds on Flipmart.' : 'Sign in to publish and manage your products.'}</p>
          {(formError || error) && <p className="auth-error" role="alert">{formError || error}</p>}
          <form className="auth-form" onSubmit={handleAuth}>
            {mode === 'signup' && (
              <>
                <label htmlFor="vendor-name">Store owner name</label>
                <input autoComplete="name" id="vendor-name" maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" required />
              </>
            )}
            <label htmlFor="vendor-email">Email address</label>
            <input autoComplete="email" id="vendor-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
            <label htmlFor="vendor-password">Password</label>
            <input autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} id="vendor-password" type="password" minLength={mode === 'signup' ? 8 : undefined} maxLength={mode === 'signup' ? 72 : undefined} value={password} onChange={(event) => { setPassword(event.target.value); setFormError('') }} placeholder="At least 8 characters" required />
            {mode === 'signup' && (
              <>
                <label htmlFor="vendor-confirm-password">Confirm password</label>
                <input autoComplete="new-password" id="vendor-confirm-password" type="password" minLength={8} maxLength={72} value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setFormError('') }} placeholder="Enter your password again" required />
              </>
            )}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait…' : mode === 'signup' ? 'Create vendor account' : 'Sign in'}
            </button>
          </form>
          <button className="auth-switch" type="button" onClick={() => {
            setMode(mode === 'signup' ? 'login' : 'signup')
            setPassword('')
            setConfirmPassword('')
            setFormError('')
            onClearError()
          }}>
            {mode === 'signup' ? 'Already a vendor? Sign in' : 'New to selling on Flipmart? Create an account'}
          </button>
          <a className="auth-back-link" href="#">Back to the store</a>
        </div>
      </section>
    </main>
  )
}
