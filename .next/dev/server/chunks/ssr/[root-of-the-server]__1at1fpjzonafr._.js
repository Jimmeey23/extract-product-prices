module.exports = [
(()=>{"use strict";return[
"[project]/src/app/ishika-15k-18k/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>IshikaRangePage,
    "metadata",
    ()=>metadata,
    "revalidate",
    ()=>revalidate
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ishika$2d$store$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ishika-store.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/format.ts [app-rsc] (ecmascript)");
;
;
;
const revalidate = 3600;
const metadata = {
    title: "Ishika Agarwal ₹15k–₹18k | KIKI Price Ledger",
    description: "All products from ishikaagarwal.in priced between ₹15,000 and ₹18,000."
};
const MIN_INR = 15000;
const MAX_INR = 18000;
async function IshikaRangePage() {
    let products = [];
    let error = null;
    try {
        products = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ishika$2d$store$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getIshikaProductsInRange"])(MIN_INR, MAX_INR);
    } catch (err) {
        console.error("ishika-15k-18k fetch failed:", err);
        error = "Could not load products from ishikaagarwal.in. Try again shortly.";
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "mb-8 border-b border-[#E7DED0] pb-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs font-semibold uppercase tracking-[0.2em] text-[#B08D57]",
                        children: "ishikaagarwal.in"
                    }, void 0, false, {
                        fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                        lineNumber: 28,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "mt-2 font-serif text-4xl font-semibold text-[#6E1F2A]",
                        children: [
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatInr"])(MIN_INR),
                            " – ",
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatInr"])(MAX_INR)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                        lineNumber: 31,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-2 text-sm text-stone-600",
                        children: error ? "—" : `${products.length} products with a variant priced in this range. Sorted by price, low to high.`
                    }, void 0, false, {
                        fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                        lineNumber: 34,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                lineNumber: 27,
                columnNumber: 7
            }, this),
            error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800",
                children: error
            }, void 0, false, {
                fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                lineNumber: 40,
                columnNumber: 9
            }, this) : products.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-stone-600",
                children: "No products in this range right now."
            }, void 0, false, {
                fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                lineNumber: 42,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4",
                children: products.map((p)=>{
                    const img = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["shopifyImageWithWidth"])(p.imageUrl, 560);
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                            href: p.productUrl,
                            target: "_blank",
                            rel: "noopener noreferrer",
                            className: "group block overflow-hidden rounded-xl border border-[#E7DED0] bg-white transition hover:shadow-md",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "aspect-[3/4] overflow-hidden bg-[#F5EFE6]",
                                    children: img ? // eslint-disable-next-line @next/next/no-img-element
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                        src: img,
                                        alt: p.title,
                                        loading: "lazy",
                                        className: "h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                                        lineNumber: 58,
                                        columnNumber: 23
                                    }, this) : null
                                }, void 0, false, {
                                    fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                                    lineNumber: 55,
                                    columnNumber: 19
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "p-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            className: "line-clamp-1 font-serif text-lg font-semibold",
                                            children: p.title
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                                            lineNumber: 67,
                                            columnNumber: 21
                                        }, this),
                                        p.productType ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-stone-500",
                                            children: p.productType
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                                            lineNumber: 69,
                                            columnNumber: 23
                                        }, this) : null,
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-1 text-sm font-semibold tabular-nums text-[#6E1F2A]",
                                            children: [
                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatPriceRange"])(p.minPriceInr, p.maxPriceInr),
                                                p.compareAtPriceInr && p.compareAtPriceInr > p.maxPriceInr ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "ml-2 font-normal text-stone-400 line-through",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatInr"])(p.compareAtPriceInr)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                                                    lineNumber: 74,
                                                    columnNumber: 25
                                                }, this) : null
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                                            lineNumber: 71,
                                            columnNumber: 21
                                        }, this),
                                        !p.available ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-1 text-xs text-stone-500",
                                            children: "Sold out"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                                            lineNumber: 80,
                                            columnNumber: 23
                                        }, this) : null
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                                    lineNumber: 66,
                                    columnNumber: 19
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                            lineNumber: 49,
                            columnNumber: 17
                        }, this)
                    }, p.id, false, {
                        fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                        lineNumber: 48,
                        columnNumber: 15
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
                lineNumber: 44,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/ishika-15k-18k/page.tsx",
        lineNumber: 26,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/lib/format.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "PRICE_TIERS",
    ()=>PRICE_TIERS,
    "formatInr",
    ()=>formatInr,
    "formatPriceRange",
    ()=>formatPriceRange,
    "shopifyImageWithWidth",
    ()=>shopifyImageWithWidth
]);
const PRICE_TIERS = [
    {
        id: "tier-1800-5000",
        label: "₹1,800 – ₹5,000",
        shortLabel: "₹1.8k–5k",
        min: 1800,
        max: 5000
    },
    {
        id: "tier-5000-10000",
        label: "₹5,000 – ₹10,000",
        shortLabel: "₹5k–10k",
        min: 5000,
        max: 10000
    },
    {
        id: "tier-10000-15000",
        label: "₹10,000 – ₹15,000",
        shortLabel: "₹10k–15k",
        min: 10000,
        max: 15000
    },
    {
        id: "tier-15000-20000",
        label: "₹15,000 – ₹20,000",
        shortLabel: "₹15k–20k",
        min: 15000,
        max: 20000
    },
    {
        id: "tier-20000-25000",
        label: "₹20,000 – ₹25,000",
        shortLabel: "₹20k–25k",
        min: 20000,
        max: 25000
    },
    {
        id: "tier-25000-plus",
        label: "Above ₹25,000",
        shortLabel: "₹25k+",
        min: 25000,
        max: null
    }
];
function formatInr(amount) {
    if (amount == null || Number.isNaN(amount)) return "—";
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}
function formatPriceRange(min, max) {
    if (min == null) return "—";
    if (max != null && max > min) {
        return `${formatInr(min)} – ${formatInr(max)}`;
    }
    return formatInr(min);
}
function shopifyImageWithWidth(url, width = 600) {
    if (!url) return null;
    try {
        const parsed = new URL(url);
        parsed.searchParams.set("width", String(width));
        return parsed.toString();
    } catch  {
        return url;
    }
}
}),
"[project]/src/lib/ishika-store.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getIshikaProductsInRange",
    ()=>getIshikaProductsInRange
]);
const STORE_BASE_URL = "https://ishikaagarwal.in";
async function fetchAllProducts() {
    const all = [];
    for(let page = 1; page <= 20; page += 1){
        const res = await fetch(`${STORE_BASE_URL}/products.json?limit=250&page=${page}`, {
            headers: {
                "User-Agent": "KikiPriceLedger/1.0"
            },
            next: {
                revalidate: 3600
            }
        });
        if (!res.ok) {
            throw new Error(`ishikaagarwal.in products.json page ${page}: ${res.status}`);
        }
        const data = await res.json();
        const items = data.products ?? [];
        all.push(...items);
        if (items.length < 250) break;
    }
    return all;
}
async function getIshikaProductsInRange(minInr, maxInr) {
    const raw = await fetchAllProducts();
    const result = [];
    for (const p of raw){
        const inRange = (p.variants ?? []).filter((v)=>{
            const price = Math.round(Number(v.price) || 0);
            return price >= minInr && price <= maxInr;
        });
        if (inRange.length === 0) continue;
        const prices = inRange.map((v)=>Math.round(Number(v.price)));
        const compareAt = inRange.map((v)=>Math.round(Number(v.compare_at_price) || 0)).filter((n)=>n > 0);
        const image = [
            ...p.images ?? []
        ].sort((a, b)=>a.position - b.position)[0];
        result.push({
            id: p.id,
            title: p.title.trim(),
            handle: p.handle,
            productType: p.product_type || null,
            productUrl: `${STORE_BASE_URL}/products/${p.handle}`,
            imageUrl: image?.src ?? null,
            minPriceInr: Math.min(...prices),
            maxPriceInr: Math.max(...prices),
            compareAtPriceInr: compareAt.length ? Math.max(...compareAt) : null,
            available: inRange.some((v)=>v.available)
        });
    }
    return result.sort((a, b)=>a.minPriceInr - b.minPriceInr);
}
}),
]})(),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/src/app/ishika-15k-18k/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", (function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/ishika-15k-18k/page.tsx [app-rsc] (ecmascript)"));
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1at1fpjzonafr._.js.map