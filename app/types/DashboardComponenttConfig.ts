import { RolledPool } from "./RolledPool";

export interface DashboardComponentConfig {
    id: string;
    name: string;
    component?: React.ComponentType;
    pool?: RolledPool;
    priorityReason?: (now: Date) => boolean;
    isVisible?: (now: Date) => boolean;
}