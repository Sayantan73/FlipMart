import { formatPrice, productImageUrl, type CartItem } from '../data/storefront'

type CartPanelProps = {
  items: CartItem[]
  onChangeQuantity: (id: string, change: number) => void
  onRemove: (id: string) => void
}

export default function CartPanel({ items, onChangeQuantity, onRemove }: CartPanelProps) {
  const itemCount = items.reduce((count, item) => count + item.quantity, 0)
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0)

  return (
    <section className="cart-panel" role="dialog" aria-label="Shopping cart">
      <div className="cart-panel-heading"><strong>Your bag</strong><span>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div>
      {items.length === 0 ? (
        <p className="cart-empty">Your bag is waiting for something lovely.</p>
      ) : (
        <>
          <div className="cart-items">
            {items.map(({ product, quantity }) => (
              <article className="cart-item" key={product.id}>
                <img src={productImageUrl(product.image)} alt="" />
                <div className="cart-item-info">
                  <strong>{product.name}</strong>
                  <span>{formatPrice(product.price)}</span>
                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button onClick={() => onChangeQuantity(product.id, -1)} aria-label={`Decrease ${product.name} quantity`}>−</button>
                      <span>{quantity}</span>
                      <button onClick={() => onChangeQuantity(product.id, 1)} aria-label={`Increase ${product.name} quantity`}>+</button>
                    </div>
                    <button className="remove-item" onClick={() => onRemove(product.id)}>Remove</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="cart-subtotal"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <button className="checkout-button" onClick={() => alert('Checkout is coming soon!')}>Continue to checkout</button>
        </>
      )}
    </section>
  )
}
