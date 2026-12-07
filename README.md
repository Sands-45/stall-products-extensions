# Stall Products Extension

This extension provides product lookup and product detail views in Stall Flex.

## What It Supports
- Lookup list of products from local source (`products`).
- View product details from lookup.
- Open targeted product tabs directly from lookup actions:
  - pricing
  - inventory
  - variants

## Routes
- `/extensions/products/view-product?id=<product_id>`
- `/extensions/products/view-product?id=<product_id>&tab=pricing`
- `/extensions/products/view-product?id=<product_id>&tab=inventory`
- `/extensions/products/view-product?id=<product_id>&tab=variants`

## Commands
```bash
bun install
bun run dev
bun run check
bun run build
```
