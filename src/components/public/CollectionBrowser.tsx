"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import type { Blog, Product } from "@/lib/catalogue";
import { productCategories } from "@/lib/product-categories";
import { BlogCards, ProductCards } from "./Editorial";

type Props = { products: Product[]; initialCategory?: string; initialSearch?: string; blogs?: never } | { blogs: Blog[]; products?: never; initialCategory?: never; initialSearch?: never };

export default function CollectionBrowser({ products, blogs, initialCategory, initialSearch }: Props) {
  const [search, setSearch] = useState(initialSearch || "");
  const [category, setCategory] = useState(initialCategory || "");
  const query = search.trim().toLowerCase();
  const categories = products ? productCategories.map(({ name }) => name).filter((name) => products.some((product) => product.category === name))
    : [...new Set(blogs?.map((blog) => blog.category))].sort();
  const matchingProducts = products?.filter((product) => (!category || product.category === category) && [product.name, product.short_description, product.category].some((text) => text?.toLowerCase().includes(query)));
  const matchingBlogs = blogs?.filter((blog) => (!category || blog.category === category) && [blog.title, blog.excerpt, blog.category].some((text) => text?.toLowerCase().includes(query)));
  const count = matchingProducts?.length ?? matchingBlogs?.length ?? 0;
  const item = products ? "product" : "article";

  return <>
    <div className="collection-tools">
      <label className="field">Search {item}s<span className="collection-search"><Search size={17} aria-hidden="true" /><input type="search" value={search} placeholder={products ? "Try pineapple or cassava" : "Try packaging or samples"} onChange={(event) => setSearch(event.target.value)} /></span></label>
      {categories.length > 1 && <label className="field">{products ? "Category" : "Topic"}<select value={category} onChange={(event) => setCategory(event.target.value)}>
        <option value="">{products ? "All products" : "All topics"}</option>{categories.map((name) => <option key={name}>{name}</option>)}
      </select></label>}
      <p className="description" aria-live="polite">{count} {item}{count === 1 ? "" : "s"}</p>
    </div>
    {count === 0 ? <p className="description">No {item}s match your search.</p>
      : matchingProducts ? <div className="product-collection"><ProductCards products={matchingProducts} /></div>
      : <BlogCards blogs={matchingBlogs || []} />}
  </>;
}

