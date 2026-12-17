// ============================================================
// PRODUCTSHOWCASE.JSX — Product Cards Grid (Day 9)
// ============================================================
// Displays a grid of coffee products with images, prices,
// descriptions, and "Add to Cart" buttons. This is a
// data-driven UI pattern.
//
// WHAT YOU WILL LEARN:
// - Defining an array of objects (product data)
// - Rendering a list of complex components with .map()
// - Accessing object properties inside JSX
// - Conditional rendering (badges only on some products)
// - Using motion.div for hover animations
// - Composing multiple UI components together
//
// CONCEPTS COVERED:
// - Array of objects as a data source
// - .map() with object destructuring
// - The key prop (using product.name)
// - Conditional rendering with && operator
// - ScrollReveal and StaggerContainer for animations
//
// ============================================================

// STEP 1: Imports
// From "framer-motion": import { motion }
// Import UI components: ScrollReveal (+ StaggerContainer, StaggerItem),
//   Badge, Button, Separator
// Import 6 coffee bag images:
//   imgEthiopianHarrar, imgColombianSupremo, imgKenyaAA,
//   imgPanamaGeisha, imgKona, imgGuatemalaAntigua

/* --- YOUR IMPORTS GO HERE --- */
import { useState } from "react";
import { motion as Motion } from "framer-motion";
import ScrollReveal, { StaggerContainer, StaggerItem } from "./ui/ScrollReveal";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Separator from "./ui/Separator";

// STEP 2: Define the products array (outside the component)
// Each product is an object with these properties:
//   { name, origin, price, roast, notes, image, badge }
//
// const products = [
//   {
//     name: "Ethiopian Harrar",
//     origin: "Ethiopia",
//     price: "$18.99",
//     roast: "Medium",
//     notes: "Blueberry, dark chocolate, wine",
//     image: imgEthiopianHarrar,
//     badge: "Best Seller"
//   },
//   // Add 5 more products:
//   // Colombian Supremo ($16.99, Medium-Dark, badge: null)
//   // Kenya AA ($21.99, Light, badge: "Staff Pick")
//   // Panama Geisha ($34.99, Light, badge: "Limited")
//   // Kona ($29.99, Medium, badge: null)
//   // Guatemala Antigua ($17.99, Dark, badge: "New")
// ];

/* --- YOUR PRODUCTS DATA GOES HERE --- */

// STEP 3: Create and export ProductShowcase
// export default function ProductShowcase() { ... }
//
// JSX Structure:
//   <div className="product-showcase">
//
//     Section header:
//       - Badge: "Curated Selection"
//       - <h2> title: "Shop Our" / "Finest Beans"
//       - Separator
//       - Subtitle paragraph
//
//     Product grid:
//       <StaggerContainer className="product-grid">
//         {products.map((product) => (
//           <StaggerItem key={product.name}>
//             <motion.div className="product-card" whileHover={{ y: -8 }}>
//
//               Image area:
//                 <div className="product-card-image">
//                   <img src={product.image} />
//                   Conditional badge:
//                   {product.badge && <span className="product-badge">{product.badge}</span>}
//                 </div>
//
//               Info area:
//                 <div className="product-card-info">
//                   <h3>{product.name}</h3>
//                   <span className="product-price">{product.price}</span>
//                   <p>{product.origin} . {product.roast} Roast</p>
//                   <p>{product.notes}</p>
//                   <Button>Add to Cart</Button>
//                 </div>
//
//             </motion.div>
//           </StaggerItem>
//         ))}
//       </StaggerContainer>
//
//     Bottom CTA:
//       <Button variant="accent" size="lg">View All Coffee</Button>
//   </div>

/* --- YOUR COMPONENT CODE GOES HERE --- */
export default function ProductShowcase({ products = [], addToCart }) {
    const [roastFilter, setRoastFilter] = useState("");
    const [originFilter, setOriginFilter] = useState("");
    const [notesSearch, setNotesSearch] = useState("");
    const [sortBy, setSortBy] = useState("popularity");

    const roastOptions = [...new Set(products.map((product) => product.roast))].sort();
    const originOptions = [...new Set(products.map((product) => product.origin))].sort();
    const hasActiveFilters = roastFilter || originFilter || notesSearch.trim();

    const search = notesSearch.trim().toLocaleLowerCase();
    const visibleProducts = products
        .map((product, index) => ({ product, index }))
        .filter(({ product }) =>
            (!roastFilter || product.roast === roastFilter) &&
            (!originFilter || product.origin === originFilter) &&
            (!search || product.notes.toLocaleLowerCase().includes(search))
        )
        .sort((first, second) => {
            if (sortBy === "price-ascending") {
                return first.product.price - second.product.price || first.index - second.index;
            }

            if (sortBy === "price-descending") {
                return second.product.price - first.product.price || first.index - second.index;
            }

            const popularityDifference =
                Number(second.product.badge === "Best Seller") -
                Number(first.product.badge === "Best Seller");
            return popularityDifference || first.index - second.index;
        })
        .map(({ product }) => product);

    const clearFilters = () => {
        setRoastFilter("");
        setOriginFilter("");
        setNotesSearch("");
        setSortBy("popularity");
    };

    return (
        <div className="product-showcase">
            <ScrollReveal animation="fadeUp">
                <Badge variant="accent" className="mb-4">
                    Curated Selection
                </Badge>
            </ScrollReveal>

            <ScrollReveal animation="fadeUp" delay={0.1}>
                <h2 className="product-showcase-title">
                    Shop Our 
                    <br />
                    <span className="muted">Finest Beans</span>
                </h2>
            </ScrollReveal>

            <ScrollReveal animation="fadeIn" delay={0.15}>
                <Separator className="mx-auto mb-4 max-w-48"/>
            </ScrollReveal>

            <ScrollReveal animation="fadeUp" delay={0.15}>
                <p className="product-showcase-subtitle">
                    Hand-selected single-origin coffees, roasted to order. Each bag ships within 48 hours for maximum freshness.
                </p>
            </ScrollReveal>

            <div className="product-filters" aria-label="Filter and sort products">
                <label className="product-filter">
                    <span>Roast</span>
                    <select
                        value={roastFilter}
                        onChange={(event) => setRoastFilter(event.target.value)}
                    >
                        <option value="">All roasts</option>
                        {roastOptions.map((roast) => (
                            <option key={roast} value={roast}>{roast}</option>
                        ))}
                    </select>
                </label>

                <label className="product-filter">
                    <span>Origin</span>
                    <select
                        value={originFilter}
                        onChange={(event) => setOriginFilter(event.target.value)}
                    >
                        <option value="">All origins</option>
                        {originOptions.map((origin) => (
                            <option key={origin} value={origin}>{origin}</option>
                        ))}
                    </select>
                </label>

                <label className="product-filter">
                    <span>Tasting notes</span>
                    <input
                        type="search"
                        value={notesSearch}
                        onChange={(event) => setNotesSearch(event.target.value)}
                        placeholder="Try chocolate or citrus"
                    />
                </label>

                <label className="product-filter">
                    <span>Sort by</span>
                    <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                        <option value="popularity">Most popular</option>
                        <option value="price-ascending">Price: low to high</option>
                        <option value="price-descending">Price: high to low</option>
                    </select>
                </label>
            </div>

            <div className="product-filter-summary">
                <span role="status" aria-live="polite">
                    Showing {visibleProducts.length} of {products.length} coffees
                </span>
                {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Clear filters
                    </Button>
                )}
            </div>

            {visibleProducts.length ? (
            <StaggerContainer staggerDelay={0.1} className="product-grid">
                { visibleProducts.map((product) => (
                    <StaggerItem key={product.name} animation="fadeUp">
                        <Motion.div 
                            className="product-card"
                            whileHover={{ y: -8, transition: { duration: 0.25 } }}
                        >
                            <div className="product-card-image">
                                <img src={product.image} alt={product.name} loading="lazy" />
                                { product.badge && (
                                    <span className="product-badge">{product.badge}</span>
                                ) }
                            </div>

                            <div className="product-card-info">
                                <div className="product-card-header">
                                    <h3>{product.name}</h3>
                                    <span className="product-price">${product.price.toFixed(2)}</span>
                                </div>
                                <p className="product-origin">
                                    {product.origin} · {product.roast} Roast
                                </p>

                                <p className="product-notes">{product.notes}</p>

                                <Button
                                    variant="primary"
                                    size="sm"
                                    className="w-full mt-3"
                                    onClick={() => addToCart(product)}
                                >
                                    Add to Cart
                                </Button>
                            </div>
                        </Motion.div>
                    </StaggerItem>
                )) }
            </StaggerContainer>
            ) : (
                <p className="product-filter-empty" role="status">
                    No coffees match those filters. Try a different search or clear the filters.
                </p>
            )}

            <ScrollReveal animation="fadeUp" delay={0.2}>
                <div className="product-showcase-cta">
                    <Button variant="accent" size="lg">
                        View All Coffee
                    </Button>
                </div>
            </ScrollReveal>
        </div>
    );
}