import type { StallExtension } from "@use-stall/types";
import { db } from "@use-stall/host";
import { LOOK_UP } from "./look-up";

const app: StallExtension = {
  pages: [
    {
      index: false,
      id: "view-product",
      ui: "view_product",
    },
  ],
  lookup: LOOK_UP,
  handlers: {
    products: () => db.catalog.count(),
  },
};

export default app;
