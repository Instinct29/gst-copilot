import type { Invoice } from "@/data/types";
import { recommend } from "./recommend";

/** Documents that need something from the supplier. A number fixed in our own books (Typo A) is not one of them. */
export const needsSupplier = (i: Invoice) => i.issue !== "ims_checkpoint" && recommend(i).code !== "accept_fix_register";
