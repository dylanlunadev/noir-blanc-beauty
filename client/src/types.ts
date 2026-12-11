export type Variant = {
    id: string;
    shadeSlug: string;
    shadeName: string;
    swatchHex: string;
    undertone: 'CALIDO' | 'FRIO' | 'NEUTRO';
    priceCop: number;
    stock: number;
    galleryUrls: string[];
};
export type Product = {
    id: string;
    slug: string;
    name: string;
    brand: string;
    category: string;
    subcategory: string;
    description: string;
    usageInstructions: string;
    inciIngredients: string[];
    invimaCode: string;
    skinTypes: string[];
    finish: string;
    isVegan: boolean;
    isCrueltyFree: boolean;
    isWaterproof: boolean;
    featured: boolean;
    variants: Variant[];
};
export type CartLine = {
    variantId: string;
    productName: string;
    shadeName: string;
    priceCop: number;
    quantity: number;
};

