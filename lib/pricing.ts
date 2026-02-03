export type MarkupType = 'percentage' | 'fixed';

export interface PricingSettings {
    id?: string; // Optional as it might not be needed for calculation
    markup_type: MarkupType;
    markup_value: number;
}

/**
 * Calculates the final price based on the base price and pricing settings.
 * 
 * @param basePrice - The original price from the API
 * @param settings - The pricing rules (markup type and value)
 * @returns The final price including markup
 */
export function applyMarkup(basePrice: number, settings: PricingSettings | null): number {
    if (!settings) {
        return basePrice;
    }

    const { markup_type, markup_value } = settings;

    if (markup_type === 'percentage') {
        // Example: 100 + (100 * 10 / 100) = 110
        return basePrice + (basePrice * markup_value / 100);
    } else if (markup_type === 'fixed') {
        // Example: 100 + 20 = 120
        return basePrice + markup_value;
    }

    return basePrice;
}
