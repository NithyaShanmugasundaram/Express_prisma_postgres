import { Link, useParams } from 'react-router-dom'

import { useDispatch, useSelector } from 'react-redux'
import { addItem } from '../features/cart/cartSlice'
import { useGetProductQuery } from '../services/productsApi'

function ProductDetailsPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const quantityInCart = useSelector(
    (state) => state.cart.items.find((item) => item.id === id)?.quantity ?? 0,
  )
  const { data: product, error, isLoading, isError, refetch } =
    useGetProductQuery(id)

  if (isLoading) {
    return <p className="state-message" role="status">Loading product…</p>
  }

  if (isError) {
    return (
      <section className="state-message error-state" role="alert">
        <p>{error?.data?.error || 'Could not load this product.'}</p>
        <button className="retry-button" onClick={refetch} type="button">
          Try again
        </button>
      </section>
    )
  }

  if (!product) {
    return <p className="state-message">Product not found.</p>
  }

  const price = Number(product.price)

  return (
    <section className="product-detail">
      <Link className="back-link" to="/">
        ← Back to products
      </Link>
      <div className="product-detail-content">
        <div className="product-detail-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <span className="image-placeholder">Image coming soon</span>
          )}
        </div>
        <div className="product-detail-info">
          <p className="eyebrow">PRODUCT DETAILS</p>
          <h1>{product.name}</h1>
          <p className="product-detail-price">
            {Number.isFinite(price) ? price.toFixed(2) : product.price}
          </p>
          <p className="product-description">
            {product.description || 'No description is available for this product.'}
          </p>
          <button
            className="add-to-cart-button"
            onClick={() =>
              dispatch(
                addItem({
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  imageUrl: product.imageUrl,
                }),
              )
            }
            type="button"
          >
            Add to cart
          </button>
          {quantityInCart > 0 && (
            <p className="cart-confirmation" role="status">
              {quantityInCart} in your cart
            </p>
          )}
          <p className="product-added">
            Added {new Date(product.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </section>
  )
}

export default ProductDetailsPage
