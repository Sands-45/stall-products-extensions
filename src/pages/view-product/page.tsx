import React from "react";
import { host } from "@use-stall/extensions/host";
import { motion } from "framer-motion";
import type {
  RuntimeProps,
  UnifiedCategoryType,
  UnifiedCollectionType,
  UnifiedInventoryItemType,
  UnifiedLocationType,
  UnifiedProductType,
  UnifiedVariantsType,
} from "@use-stall/types";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageTransitionVariants } from "../../constants/motion";
import {
  capitalize_words,
  format_currency,
  format_date,
  format_quantity,
  main_variant,
  pick_price,
  safe_to_string,
  sum_stock,
} from "./utils";

const { db, session, useLiveQuery } = host;

const product_metrics = [
  { key: "in_stock", label: "In Stock" },
  { key: "on_hand", label: "On Hand" },
  { key: "committed", label: "Committed" },
  { key: "unavailable", label: "Unavailable" },
  { key: "low_stock_threshold", label: "Low Stock Threshold" },
] as const;

const get_initial_tab = (tab_query: string | null) => {
  if (tab_query === "pricing") return "pricing";
  if (tab_query === "inventory") return "inventory";
  if (tab_query === "variants") return "variants";
  return "overview";
};

const to_string_array = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
};

const ViewProductPage = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [search_params] = useSearchParams();

  const product_id = search_params.get("id") ?? "";
  const tab_query = search_params.get("tab");
  const [active_tab, set_active_tab] = React.useState<string>(() =>
    get_initial_tab(tab_query),
  );

  React.useEffect(() => {
    set_active_tab(get_initial_tab(tab_query));
  }, [tab_query]);

  const product = useLiveQuery(
    () => db.products.get(product_id),
    [product_id],
  ) as UnifiedProductType | undefined;

  const variant_list = useLiveQuery(
    () =>
      db.variants
        .where("product_id")
        .equals(product_id)
        .toArray(),
    [product_id],
    [],
  ) as UnifiedVariantsType[];

  const inventory_levels = useLiveQuery(
    () =>
      db.inventory_levels
        .where("product_id")
        .equals(product_id)
        .toArray(),
    [product_id],
    [],
  ) as UnifiedInventoryItemType[];

  const location_list = useLiveQuery(
    () => db.locations.toArray(),
    [],
    [],
  ) as UnifiedLocationType[];

  const category_ids = React.useMemo(
    () => to_string_array(product?.categories),
    [product?.categories],
  );
  const categories = useLiveQuery(
    () => {
      if (!category_ids.length) return Promise.resolve([]);
      return db.categories.where("id").anyOf(category_ids).toArray();
    },
    [category_ids.join(",")],
    [],
  ) as UnifiedCategoryType[];

  const collection_ids = React.useMemo(
    () => to_string_array(product?.collections),
    [product?.collections],
  );
  const collections = useLiveQuery(
    () => {
      if (!collection_ids.length) return Promise.resolve([]);
      return db.collections
        .where("id")
        .anyOf(collection_ids)
        .toArray();
    },
    [collection_ids.join(",")],
    [],
  ) as UnifiedCollectionType[];

  const location_name_by_id = React.useMemo(() => {
    return (location_list ?? []).reduce<Record<string, string>>((acc, location) => {
      acc[location.id] = location.name;
      return acc;
    }, {});
  }, [location_list]);

  const variant_title_by_id = React.useMemo(() => {
    return (variant_list ?? []).reduce<Record<string, string>>((acc, variant) => {
      acc[variant.id] = variant.title;
      return acc;
    }, {});
  }, [variant_list]);

  const product_tags = React.useMemo(
    () => to_string_array(product?.tags),
    [product?.tags],
  );

  const product_image = product?.thumbnail || product?.images?.[0] || "";

  const location = session.location()?.id ?? "";
  const currency = session.currency() || base_currency || "USD";
  const main = main_variant(variant_list);
  const price = pick_price(main?.prices ?? [], location);

  if (!product_id) {
    return (
      <div className="h-full w-full flex items-center justify-center p-5">
        <p className="text-sm text-muted-foreground">
          Missing product id in route. Open a product from Lookup.
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="h-full w-full flex items-center justify-center p-5">
        <p className="text-sm text-muted-foreground">Loading product details...</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={PageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      key="view-product"
      className="h-full w-full overflow-hidden overflow-y-auto p-5 flex justify-center"
    >
      <div className="w-full max-w-5xl min-h-full h-fit pb-6">
        <div className="sticky -top-5 z-10 backdrop-blur-sm py-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Back
          </button>
        </div>

        <div className="mt-3 grid gap-4">
          <section className="rounded-xl border border-border bg-background p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              {product_image ? (
                <img
                  src={product_image}
                  alt={product.title}
                  className="h-24 w-24 shrink-0 rounded-lg border border-border object-cover"
                />
              ) : (
                <div className="h-24 w-24 shrink-0 rounded-lg border border-border bg-muted flex items-center justify-center text-xs text-muted-foreground">
                  No image
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-semibold break-words">{product.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground break-words">
                  {product.description || "No description provided"}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md border border-border px-2 py-1">
                    {capitalize_words(product.status)}
                  </span>
                  <span className="rounded-md border border-border px-2 py-1">
                    {capitalize_words(product.type)}
                  </span>
                  <span className="rounded-md border border-border px-2 py-1">
                    SKU: {safe_to_string(main?.sku)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-background p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => set_active_tab("overview")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "overview"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => set_active_tab("pricing")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "pricing"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Pricing
              </button>
              <button
                type="button"
                onClick={() => set_active_tab("inventory")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "inventory"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Inventory
              </button>
              <button
                type="button"
                onClick={() => set_active_tab("variants")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "variants"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Variants
              </button>
            </div>

            {active_tab === "overview" && (
              <div className="grid gap-4">
                <div className="grid gap-2 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Handle</span>
                    <span className="font-medium">{safe_to_string(product.handle)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Brand</span>
                    <span className="font-medium">{safe_to_string(product.brand)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Weight</span>
                    <span className="font-medium">{safe_to_string(
                        [main?.weight, main?.weight_unit].filter(Boolean).join(" "),
                      )}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Created At</span>
                    <span className="font-medium">{format_date(product.created_at)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Updated At</span>
                    <span className="font-medium">{format_date(product.updated_at)}</span>
                  </div>
                </div>

                <div className="grid gap-2">
                  <h2 className="text-sm font-semibold">Tags</h2>
                  <div className="flex flex-wrap gap-2">
                    {product_tags.length > 0 ? (
                      product_tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-border px-2 py-1 text-xs"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-muted-foreground">No tags</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-2">
                  <h2 className="text-sm font-semibold">Categories</h2>
                  <div className="flex flex-wrap gap-2">
                    {categories.length > 0 ? (
                      categories.map((category) => (
                        <span
                          key={category.id}
                          className="rounded-md border border-border px-2 py-1 text-xs"
                        >
                          {category.name}
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-muted-foreground">No categories</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-2">
                  <h2 className="text-sm font-semibold">Collections</h2>
                  <div className="flex flex-wrap gap-2">
                    {collections.length > 0 ? (
                      collections.map((collection) => (
                        <span
                          key={collection.id}
                          className="rounded-md border border-border px-2 py-1 text-xs"
                        >
                          {collection.name}
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-muted-foreground">No collections</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {active_tab === "pricing" && (
              <div className="grid gap-2 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Currency</span>
                  <span className="font-medium">
                    {safe_to_string(currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">
                    {format_currency(price?.price, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Sale Price</span>
                  <span className="font-medium">
                    {format_currency(price?.sale_price, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Cost Price</span>
                  <span className="font-medium">
                    {format_currency(price?.cost_price, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">On Sale</span>
                  <span className="font-medium">{price?.on_sale ? "Yes" : "No"}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Taxable</span>
                  <span className="font-medium">{product.taxable ? "Yes" : "No"}</span>
                </div>
              </div>
            )}

            {active_tab === "inventory" && (
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                  {product_metrics.map((metric) => (
                    <div
                      key={metric.key}
                      className="rounded-md border border-border p-3 text-center"
                    >
                      <p className="text-xs text-muted-foreground">{metric.label}</p>
                      <p className="mt-1 text-sm font-semibold">
                        {format_quantity(sum_stock(inventory_levels, metric.key))}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-md border border-border overflow-hidden">
                  <div className="grid grid-cols-5 gap-2 border-b border-border bg-muted px-3 py-2 text-xs font-semibold">
                    <span>Location</span>
                    <span>Variant</span>
                    <span className="text-right">In Stock</span>
                    <span className="text-right">On Hand</span>
                    <span className="text-right">Committed</span>
                  </div>

                  <div className="divide-y divide-border">
                    {inventory_levels.length > 0 ? (
                      inventory_levels.map((level) => (
                        <div
                          key={level.id}
                          className="grid grid-cols-5 gap-2 px-3 py-2 text-xs"
                        >
                          <span>{location_name_by_id[level.location_id] || level.location_id}</span>
                          <span>{variant_title_by_id[level.variant_id] || "-"}</span>
                          <span className="text-right">{format_quantity(level.in_stock)}</span>
                          <span className="text-right">{format_quantity(level.on_hand)}</span>
                          <span className="text-right">{format_quantity(level.committed)}</span>
                        </div>
                      ))
                    ) : (
                      <p className="p-3 text-xs text-muted-foreground">
                        No inventory levels found for this product.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {active_tab === "variants" && (
              <div className="grid gap-2">
                {variant_list.length > 0 ? (
                  variant_list.map((variant) => (
                    <div
                      key={variant.id}
                      className="rounded-md border border-border p-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{variant.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format_currency(
                            pick_price(variant.prices, location)?.price,
                            currency,
                          )}
                        </p>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs md:grid-cols-4">
                        <span>SKU: {safe_to_string(variant.sku)}</span>
                        <span>Barcode: {safe_to_string(variant.barcode)}</span>
                        <span>In Stock: {format_quantity(
                            sum_stock(
                              inventory_levels.filter((level) => level.variant_id === variant.id),
                              "in_stock",
                            ),
                          )}</span>
                        <span>Status: {capitalize_words(variant.status)}</span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {Array.isArray(variant.attributes) &&
                        variant.attributes.length > 0
                          ? variant.attributes.map((attribute) => (
                              <span
                                key={`${variant.id}-${attribute.id}-${attribute.option}`}
                                className="rounded-md border border-border px-2 py-1 text-xs"
                              >
                                {attribute.name}: {attribute.option}
                              </span>
                            ))
                          : null}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No variants found for this product.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(ViewProductPage);
