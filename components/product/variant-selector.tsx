import clsx from 'clsx'
import Link from 'next/link'
import { includedTitles, isSingleVariantType } from '@/lib/blockkit/product-type'
import type { ProductType, ProductVariant } from '@/lib/blockkit/types'
import { formatInterval, formatMoney } from '@/lib/utils'

/** What the picker calls a product's variants. */
const GROUP_LABELS: Record<ProductType, string> = {
	STANDARD: 'Variant',
	TIERED: 'Tier',
	CUMULATIVE: 'Level',
}

/** Links to the product's variants; the chosen one is in the `variant` search param. */
export function VariantSelector({
	handle,
	type,
	variants,
	selectedId,
}: {
	handle: string
	type: ProductType
	variants: ProductVariant[]
	selectedId: string
}) {
	if (variants.length < 2) {
		return null
	}

	const selectedIndex = variants.findIndex((variant) => {
		return variant.id === selectedId
	})
	const included = isSingleVariantType(type) ? includedTitles(variants, selectedIndex) : []

	return (
		<dl className="mb-8">
			<dt className="mb-4 text-sm uppercase tracking-wide">{GROUP_LABELS[type]}</dt>
			<dd className="flex flex-wrap gap-3">
				{variants.map((variant) => {
					const active = variant.id === selectedId

					return (
						<Link
							key={variant.id}
							href={`/product/${handle}?variant=${encodeURIComponent(variant.id)}`}
							replace={true}
							scroll={false}
							aria-current={active}
							title={variant.title}
							className={clsx(
								'flex min-w-12 items-center justify-center rounded-full border bg-neutral-100 px-2 py-1 text-sm dark:border-neutral-800 dark:bg-neutral-900',
								{
									'cursor-default ring-2 ring-blue-600': active,
									'ring-1 ring-transparent transition duration-300 ease-in-out hover:ring-blue-600':
										!active,
								},
							)}
						>
							{variant.title}
							{isSingleVariantType(type) ? (
								<span className="ml-2 text-neutral-500 dark:text-neutral-400">
									{formatMoney(variant.price.amount, variant.price.currencyCode)}
									{formatInterval(variant.price.interval, variant.price.intervalCount)
										? ` ${formatInterval(variant.price.interval, variant.price.intervalCount)}`
										: ''}
								</span>
							) : null}
						</Link>
					)
				})}
			</dd>
			{included.length ? (
				<dd className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
					Includes everything from {included.join(', ')}.
				</dd>
			) : null}
		</dl>
	)
}
