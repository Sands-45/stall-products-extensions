/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ExtensionLookupGroup } from "@use-stall/types";

const to_page_path = (path: string, item: any) => {
  if (!item?.id) return path;
  return `${path}?id=${item.id}`;
};

export const LOOK_UP: ExtensionLookupGroup[] = [
  {
    id: "products",
    title: "Products",
    description: "A list of all your products",
    data_origin: "local",
    source: "products",
    filters: [],
    sorting: {
      key: "title",
      order: "asc",
    },
    keys: {
      id: "id",
      image: "thumbnail",
      fallback: "./assets/icon.png",
      title: { value: "{{title}}", format: "string" },
      description: {
        value: "{{brand}}",
        format: "string",
        className: "capitalize",
      },
      right: {
        value: "Stock: {{in_stock}}",
        format: "none",
        className: "text-xs",
      },
    },
    actions: [
      {
        id: "view-product",
        label: "View Product",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item) return;
          helpers.navigate(to_page_path("/extensions/products/view-product", item));
        },
      },
      {
        id: "view-product-pricing",
        label: "View Pricing",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item) return;
          helpers.navigate(
            `${to_page_path("/extensions/products/view-product", item)}&tab=pricing`,
          );
        },
      },
      {
        id: "view-product-inventory",
        label: "View Inventory",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item) return;
          helpers.navigate(
            `${to_page_path("/extensions/products/view-product", item)}&tab=inventory`,
          );
        },
      },
      {
        id: "view-product-variants",
        label: "View Variants",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item) return;
          helpers.navigate(
            `${to_page_path("/extensions/products/view-product", item)}&tab=variants`,
          );
        },
      },
    ],
  },
];
