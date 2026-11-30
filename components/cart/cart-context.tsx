'use client'

import { createContext, type ReactNode, use, useContext, useMemo, useOptimistic } from 'react'
import type { Cart, CartItem, Product, ProductVariant } from '@/lib/blockkit/types'
import { isSingleVariantType } from '@/lib/blockkit/product-type'
import { MAX_LINE_QUANTITY } from '@/lib/constants'

type UpdateType = 'plus' | 'minus' | 'delete'

type CartAction =
	| { type: 'UPDATE_ITEM'; payload: { priceId: string; updateType: UpdateType } }
	| { type: 'ADD_ITEM'; payload: { product: Product; variant: ProductVariant } }

type CartContextType = {
	cartPromise: Promise<Cart>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

/** The line after a quantity change, or null once it's removed. */
function updateCartItem(item: CartItem, updateType: UpdateType): CartItem | null {
	if (updateType === 'delete') {
		return null
	}

	const quantity = Math.min(
		updateType === 'plus' ? item.quantity + 1 : item.quantity - 1,
		isSingleVariantType(item.productType) ? 1 : MAX_LINE_QUANTITY,
	)

	if (quantity === 0) {
		return null
	}

	return {
		...item,
		quantity,
		cost: { ...item.cost, amount: item.product.price.amount * quantity },
	}
}

/** The product's line with one more unit, or a new line for it. */
function createOrUpdateCartItem(
	existingItem: CartItem | undefined,
	product: Product,
	variant: ProductVariant,
): CartItem {
	const quantity = isSingleVariantType(product.type)
		? 1
		: Math.min((existingItem?.quantity ?? 0) + 1, MAX_LINE_QUANTITY)

	return {
		priceId: variant.price.id,
		quantity,
		productType: product.type,
		variantTitle: product.variants.length > 1 ? variant.title : null,
		cost: { amount: variant.price.amount * quantity, currencyCode: variant.price.currencyCode },
		product: {
			id: product.id,
			handle: product.handle,
			title: product.title,
			featuredImage: variant.images[0] ?? product.featuredImage,
			price: variant.price,
		},
	}
}

/** The cart with `lines`, its totals recomputed. */
function withLines(cart: Cart, lines: CartItem[]): Cart {
	return {
		...cart,
		lines,
		totalQuantity: lines.reduce((sum, item) => {
			return sum + item.quantity
		}, 0),
		totalAmount: {
			...cart.totalAmount,
			amount: lines.reduce((sum, item) => {
				return sum + item.cost.amount
			}, 0),
		},
	}
}

function cartReducer(state: Cart, action: CartAction): Cart {
	switch (action.type) {
		case 'UPDATE_ITEM': {
			const { priceId, updateType } = action.payload
			const lines = state.lines
				.map((item) => {
					return item.priceId === priceId ? updateCartItem(item, updateType) : item
				})
				.filter((item): item is CartItem => {
					return item !== null
				})

			return withLines(state, lines)
		}
		case 'ADD_ITEM': {
			const { product, variant } = action.payload
			const existingItem = state.lines.find((item) => {
				return item.priceId === variant.price.id
			})
			const updatedItem = createOrUpdateCartItem(existingItem, product, variant)
			// A tier or level replaces the product's other variants in the cart.
			const others = isSingleVariantType(product.type)
				? state.lines.filter((item) => {
						return item.product.id !== product.id || item.priceId === variant.price.id
					})
				: state.lines
			const lines = existingItem
				? others.map((item) => {
						return item.priceId === variant.price.id ? updatedItem : item
					})
				: [...others, updatedItem]

			return withLines(state, lines)
		}
		default:
			return state
	}
}

export function CartProvider({
	children,
	cartPromise,
}: {
	children: ReactNode
	cartPromise: Promise<Cart>
}) {
	return <CartContext.Provider value={{ cartPromise }}>{children}</CartContext.Provider>
}

export function useCart() {
	const context = useContext(CartContext)

	if (context === undefined) {
		throw new Error('useCart must be used within a CartProvider')
	}

	const initialCart = use(context.cartPromise)
	const [optimisticCart, updateOptimisticCart] = useOptimistic(initialCart, cartReducer)

	return useMemo(() => {
		return {
			cart: optimisticCart,
			updateCartItem: (priceId: string, updateType: UpdateType) => {
				updateOptimisticCart({ type: 'UPDATE_ITEM', payload: { priceId, updateType } })
			},
			addCartItem: (product: Product, variant: ProductVariant) => {
				updateOptimisticCart({ type: 'ADD_ITEM', payload: { product, variant } })
			},
		}
	}, [optimisticCart, updateOptimisticCart])
}
