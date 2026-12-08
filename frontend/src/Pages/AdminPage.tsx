import { useEffect, useState, type FormEvent } from 'react'
import type { AuthUser } from '../services/auth'
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  getAdminSummary,
  productSections,
  updateProduct,
  type AdminSummary,
  type ProductInput,
} from '../services/catalog'
import { formatPrice, productImageUrl, type Product, type ProductSection } from '../data/storefront'
import './AdminPage.css'

type ProductDraft = {
  name: string
  image: string
  price: string
  oldPrice: string
  badge: string
  category: string
  section: ProductSection
  stock: string
  active: boolean
}

const emptyDraft: ProductDraft = {
  name: '',
  image: '',
  price: '',
  oldPrice: '',
  badge: '',
  category: '',
  section: 'featured',
  stock: '0',
  active: true,
}

function draftFromProduct(product: Product): ProductDraft {
  return {
    name: product.name,
    image: product.image,
    price: String(product.price),
    oldPrice: product.oldPrice === undefined ? '' : String(product.oldPrice),
    badge: product.badge || '',
    category: product.category,
    section: product.section,
    stock: String(product.stock),
    active: product.active,
  }
}

function productInputFromDraft(draft: ProductDraft, rating: number): ProductInput {
  return {
    name: draft.name.trim(),
    image: draft.image.trim(),
    price: Number(draft.price),
    oldPrice: draft.oldPrice.trim() ? Number(draft.oldPrice) : undefined,
    badge: draft.badge.trim(),
    rating,
    category: draft.category.trim(),
    section: draft.section,
    stock: Number(draft.stock),
    active: draft.active,
  }
}

export default function AdminPage({
  user,
  isLoading,
  onLogout,
}: {
  user: AuthUser | null
  isLoading: boolean
  onLogout: () => Promise<void>
}) {
  const [products, setProducts] = useState<Product[]>([])
  const [summary, setSummary] = useState<AdminSummary | null>(null)
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (isLoading || user?.role !== 'admin') return

    let active = true
    Promise.all([getAdminProducts(), getAdminSummary()])
      .then(([nextProducts, nextSummary]) => {
        if (!active) return
        setProducts(nextProducts)
        setSummary(nextSummary)
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load admin data.')
      })
      .finally(() => {
        if (active) setIsLoadingData(false)
      })

    return () => { active = false }
  }, [isLoading, user])

  async function refreshDashboard() {
    const [nextProducts, nextSummary] = await Promise.all([getAdminProducts(), getAdminSummary()])
    setProducts(nextProducts)
    setSummary(nextSummary)
  }

  function startCreate() {
    setEditingProduct(null)
    setDraft(emptyDraft)
    setError('')
    setNotice('')
    setIsFormOpen(true)
  }

  function startEdit(product: Product) {
    setEditingProduct(product)
    setDraft(draftFromProduct(product))
    setError('')
    setNotice('')
    setIsFormOpen(true)
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    setNotice('')

    try {
      const input = productInputFromDraft(draft, editingProduct?.rating ?? 4.8)
      if (editingProduct) {
        await updateProduct(editingProduct.id, input)
        setNotice('Product updated.')
      } else {
        await createProduct(input)
        setNotice('Product created.')
      }

      await refreshDashboard()
      setIsFormOpen(false)
      setEditingProduct(null)
      setDraft(emptyDraft)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to save product.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return

    setError('')
    setNotice('')
    try {
      await deleteProduct(product.id)
      await refreshDashboard()
      setNotice('Product deleted.')
      if (editingProduct?.id === product.id) {
        setIsFormOpen(false)
        setEditingProduct(null)
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to delete product.')
    }
  }

  if (isLoading) {
    return <main className="admin-access" role="status">Checking administrator access…</main>
  }

  if (!user || user.role !== 'admin') {
    return (
      <main className="admin-access">
        <section>
          <a className="brand" href="#" aria-label="Flipmart home"><span className="brand-mark">f<span>.</span></span><span>flipmart</span></a>
          <h1>Administrator access required</h1>
          <p>Sign in with an administrator account to manage the store.</p>
          <a className="admin-primary-link" href="#account">Go to sign in</a>
          <a className="admin-secondary-link" href="#">Return to store</a>
        </section>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <a className="brand" href="#" aria-label="Flipmart store"><span className="brand-mark">f<span>.</span></span><span>flipmart</span></a>
        <div className="admin-topbar-actions">
          <span className="admin-user">{user.name || user.email}</span>
          <a href="#">View store</a>
          <button type="button" onClick={() => void onLogout()}>Log out</button>
        </div>
      </header>

      <div className="admin-content">
        <div className="admin-heading">
          <div>
            <span className="admin-kicker">FLIPMART OPERATIONS</span>
            <h1>Store dashboard</h1>
            <p>Manage catalog products, visibility, and inventory.</p>
          </div>
          <button className="admin-primary-button" type="button" onClick={startCreate}>Add product</button>
        </div>

        {error && <p className="admin-alert" role="alert">{error}</p>}
        {notice && <p className="admin-notice" role="status">{notice}</p>}

        <section className="admin-stats" aria-label="Store overview">
          <article><span>Total products</span><strong>{summary?.totalProducts ?? '—'}</strong></article>
          <article><span>Published</span><strong>{summary?.activeProducts ?? '—'}</strong></article>
          <article><span>Low stock (5 or fewer)</span><strong>{summary?.lowStockProducts ?? '—'}</strong></article>
          <article><span>Customer accounts</span><strong>{summary?.customers ?? '—'}</strong></article>
        </section>

        {isFormOpen && (
          <section className="admin-panel admin-product-form-panel">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-kicker">{editingProduct ? 'EDIT LISTING' : 'NEW LISTING'}</span>
                <h2>{editingProduct ? 'Update product' : 'Add a product'}</h2>
              </div>
              <button className="admin-close-button" type="button" onClick={() => setIsFormOpen(false)}>Cancel</button>
            </div>
            <form className="admin-product-form" onSubmit={handleSave}>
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
              <label className="admin-checkbox">
                <input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
                Published in the storefront
              </label>
              <div className="admin-form-actions">
                <button className="admin-primary-button" type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving…' : editingProduct ? 'Save changes' : 'Create product'}
                </button>
                <button className="admin-close-button" type="button" onClick={() => setIsFormOpen(false)}>Cancel</button>
              </div>
            </form>
          </section>
        )}

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-kicker">CATALOG</span>
              <h2>Products and inventory</h2>
            </div>
            <span className="admin-product-count">{products.length} listings</span>
          </div>
          {isLoadingData ? (
            <p className="admin-empty" role="status">Loading products…</p>
          ) : products.length === 0 ? (
            <div className="admin-empty">
              <strong>No products yet</strong>
              <p>Add your first product or run the product seed command to load the starter catalog.</p>
              <button className="admin-primary-button" type="button" onClick={startCreate}>Add product</button>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-product-table">
                <thead>
                  <tr><th>Product</th><th>Section</th><th>Price</th><th>Stock</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="admin-product-cell">
                          <img src={productImageUrl(product.image)} alt="" />
                          <div><strong>{product.name}</strong><span>{product.category}</span></div>
                        </div>
                      </td>
                      <td>{productSections.find((section) => section.value === product.section)?.label}</td>
                      <td>{formatPrice(product.price)}</td>
                      <td><span className={product.stock <= 5 ? 'admin-stock-low' : ''}>{product.stock}</span></td>
                      <td><span className={`admin-status ${product.active ? 'is-published' : 'is-draft'}`}>{product.active ? 'Published' : 'Hidden'}</span></td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" onClick={() => startEdit(product)} aria-label={`Edit ${product.name}`}>Edit</button>
                          <button type="button" className="is-delete" onClick={() => void handleDelete(product)} aria-label={`Delete ${product.name}`}>Delete</button>
                        </div>
                      </td>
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
