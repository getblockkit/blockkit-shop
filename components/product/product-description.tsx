import { AddToCart } from '@/components/cart/add-to-cart'
import Price from '@/components/price'
import type { Product, ProductVariant } from '@/lib/blockkit/types'
import { VariantSelector } from './variant-selector'

export function ProductDescription({
	product,
	variant,
}: {
	product: Product
	variant: ProductVariant
}) {
	return (
		<>
			<div className="mb-6 flex flex-col border-b pb-6 dark:border-neutral-700">
				<h1 className="mb-2 text-5xl font-medium">{product.title}</h1>
				<div className="mr-auto w-auto rounded-full bg-blue-600 p-2 text-sm text-white">
					<Price
						amount={variant.price.amount}
						currencyCode={variant.price.currencyCode}
						interval={variant.price.interval}
						intervalCount={variant.price.intervalCount}
					/>
				</div>
			</div>
			<VariantSelector
				handle={product.handle}
				type={product.type}
				variants={product.variants}
				selectedId={variant.id}
			/>
			{product.description ? (
				<p className="mb-6 whitespace-pre-line text-sm leading-tight dark:text-white/[60%]">
					{product.description}
				</p>
			) : null}
			<AddToCart product={product} variant={variant} />
		</>
	)
}
