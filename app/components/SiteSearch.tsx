"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { products as allProducts } from "../data/products";

interface SiteSearchProps {
  scrolled: boolean;
  mobileMenuOpen: boolean;
}

function normalizeText(value: string) {
  return value
    .toLocaleLowerCase("sr-Latn")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

export default function SiteSearch({ scrolled, mobileMenuOpen }: SiteSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const matchingProducts = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim());

    if (!normalizedQuery) {
      return [];
    }

    return allProducts
      .filter((product) =>
        normalizeText(
          [product.title, product.type, product.unit, product.shortDescription].join(" "),
        ).includes(normalizedQuery),
      )
      .slice(0, 5);
  }, [query]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const searchTerm = query.trim();

    if (!searchTerm) {
      return;
    }

    setIsOpen(false);
    router.push(`/?search=${encodeURIComponent(searchTerm)}#proizvodi`);
  };

  const buttonStyle =
    scrolled || mobileMenuOpen
      ? "bg-white/20 text-white hover:bg-white/30"
      : "bg-yellow-600 text-white hover:bg-yellow-700 shadow-lg shadow-yellow-200";

  return (
    <div className="relative z-50">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Zatvori pretragu" : "Otvori pretragu"}
        aria-expanded={isOpen}
        className={`relative rounded-full p-3 transition-all duration-300 hover:scale-105 active:scale-95 ${buttonStyle}`}
      >
        {isOpen ? <X size={22} /> : <Search size={22} />}
      </button>

      {isOpen && (
        <div className="fixed left-4 right-4 top-20 z-[60] overflow-hidden rounded-2xl border border-yellow-100 bg-white shadow-xl md:absolute md:left-auto md:right-0 md:top-full md:z-auto md:mt-3 md:w-[22rem]">
          <form onSubmit={handleSubmit} className="p-3">
            <label htmlFor="site-search" className="sr-only">
              Pretraži proizvode
            </label>
            <div className="relative">
              <input
                id="site-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Pretraži proizvode..."
                autoFocus
                className="w-full rounded-xl border border-yellow-100 py-3 pl-3 pr-12 text-gray-800 outline-none focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100"
              />
              <button
                type="submit"
                aria-label="Pokreni pretragu"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-yellow-500 p-2 text-white transition hover:bg-yellow-600"
              >
                <Search size={18} />
              </button>
            </div>
          </form>

          {query.trim() && (
            <div className="border-t border-yellow-100 px-2 pb-2">
              {matchingProducts.length > 0 ? (
                <>
                  <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Proizvodi
                  </p>
                  <ul className="space-y-1" aria-label="Rezultati pretrage">
                    {matchingProducts.map((product) => (
                      <li key={product.id}>
                        <Link
                          href={`/proizvod/${product.id}`}
                          onClick={() => {
                            setIsOpen(false);
                            setQuery("");
                          }}
                          className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-yellow-50"
                        >
                          <Image
                            src={product.image}
                            alt=""
                            width={48}
                            height={48}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-gray-800">
                              {product.title}
                            </span>
                            <span className="block text-sm text-yellow-700">
                              {product.price} RSD / {product.unit}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/?search=${encodeURIComponent(query.trim())}#proizvodi`}
                    onClick={() => setIsOpen(false)}
                    className="mt-2 block rounded-lg px-2 py-2 text-center text-sm font-semibold text-yellow-700 transition hover:bg-yellow-50"
                  >
                    Prikaži sve rezultate
                  </Link>
                </>
              ) : (
                <p className="px-2 py-4 text-sm text-gray-500">
                  Nema proizvoda koji odgovaraju pretrazi.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
