import type { StallExtension } from "@use-stall/types";
import { LOOK_UP } from "./look-up";

const app: StallExtension = {
  pages: [
    {
      index: false,
      id: "view-product",
      title: "View Product",
      description: "View product details, variants, and inventory",
      ui: "view_product",
    },
  ],
  lookup: LOOK_UP,
};

export default app;
