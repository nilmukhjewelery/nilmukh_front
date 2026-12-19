import type { Product } from "@/types/Product";

export type ProductSpecification = {
  label: string;
  value: string;
};

export type ProductColorOption = {
  name: string;
  imageIndex?: number;
};

export type ProductSizeOption = {
  label: string;
  inStock: boolean;
};

export type ProductBoxOption = {
  qtyPerBox: number;
  boxCount: number;
  unitPrice: number;
  price: number;
  inStock: boolean;
};

export type ProductDetailExtras = {
  shortDescription: string;
  longDescription: string;
  highlights: string[];
  careInstructions: string;
  specifications: ProductSpecification[];
  colors: ProductColorOption[];
  sizes: ProductSizeOption[];
  boxOptions: ProductBoxOption[];
  inStock: boolean;
  offers: string[];
};

export type ProductDetail = Product & ProductDetailExtras;
