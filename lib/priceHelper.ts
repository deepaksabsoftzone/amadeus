import { PricingSettings } from "./pricing";

/**
 * Calculates the display price by applying markup to the raw API price.
 * 
 * @param apiPrice - The raw price from the API (usually string or number).
 * @param settings - The pricing settings (markup type and value).
 * @returns The formatted price as a string (fixed to 2 decimals).
 */
export function calculateDisplayPrice(apiPrice: string | number, settings: PricingSettings | null): string {
    const basePrice = typeof apiPrice === 'string' ? parseFloat(apiPrice) : apiPrice;

    if (isNaN(basePrice)) {
        return "N/A";
    }

    if (!settings) {
        return basePrice.toFixed(2);
    }

    let finalPrice = basePrice;
    const { markup_type, markup_value } = settings;

    if (markup_type === 'percentage') {
        // e.g., 10% markup on 100 -> 110
        finalPrice = basePrice + (basePrice * (markup_value / 100));
    } else if (markup_type === 'fixed') {
        // e.g., 50 markup on 100 -> 150
        finalPrice = basePrice + markup_value;
    }

    return finalPrice.toFixed(2);
}
