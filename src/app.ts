import type { StallExtension } from "@use-stall/types";
import { host } from "@use-stall/extensions/host";
import { LOOK_UP } from "./look-up";

const { db } = host;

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
