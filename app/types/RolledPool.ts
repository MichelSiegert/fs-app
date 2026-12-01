import { RolledItem } from "./RolledItem";

export interface RolledPool {
    items: readonly RolledItem[];
    pick: (excludeId?: string) => RolledItem;
}