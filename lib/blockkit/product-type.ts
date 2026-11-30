import type { ProductType } from './types'

/**
 * Whether a player holds one variant of the product at a time, at quantity one: a `TIERED` product's
 * tier or a `CUMULATIVE` product's level. A `STANDARD` product's variants are independent goods.
 */
export function isSingleVariantType(type: ProductType): boolean {
	return type !== 'STANDARD'
}

/** The titles of the variants below the one at `index`, which a tier or level includes. */
export function includedTitles(variants: { title: string }[], index: number): string[] {
	return variants.slice(0, index).map((variant) => {
		return variant.title
	})
}
