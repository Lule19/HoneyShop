"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import ProductCard from "./ProductCard";
import { products as allProducts } from "../data/products";

type Product = (typeof allProducts)[number];

function normalizeText(value: string) {
  return value
    .toLocaleLowerCase("sr-Latn")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

interface ProductSearchProps {
  products: Product[];
  initialQuery?: string;
}

export default function ProductSearch({ products, initialQuery = "" }: ProductSearchProps) {
  const [query, setQuery] = useState(initialQuery);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim());

    if (!normalizedQuery) {
      return products;
    }

    return products.filter((product) =>
      normalizeText(
        [product.title, product.type, product.unit, product.shortDescription].join(" "),
      ).includes(normalizedQuery),
    );
  }, [products, query]);

  return (
    <div>
      <div className="max-w-2xl mx-auto mb-8">
        <label htmlFor="product-search" className="sr-only">
          Pretraži proizvode
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-700"
            size={22}
          />
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pretraži proizvode, npr. bagremov ili propolis..."
            className="w-full rounded-2xl border-2 border-yellow-100 bg-white py-4 pl-12 pr-12 text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Obriši pretragu"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-gray-500 transition hover:bg-yellow-100 hover:text-yellow-800"
            >
              <X size={20} />
            </button>
          )}
        </div>
        <p className="mt-3 text-center text-sm text-gray-500" aria-live="polite">
          {query.trim()
            ? `Pronađeno proizvoda: ${filteredProducts.length}`
            : `Ukupno proizvoda: ${products.length}`}
        </p>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              title={product.title}
              price={product.price.toString()}
              type={product.type}
              image={product.image}
              available={product.available}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-yellow-200 bg-yellow-50 px-6 py-12 text-center">
          <p className="text-lg font-semibold text-gray-800">
            Nema proizvoda koji odgovaraju pretrazi.
          </p>
          <p className="mt-2 text-gray-600">
            Probaj drugi naziv ili obriši tekst iz polja za pretragu.
          </p>
        </div>
      )}
    </div>
  );
}
