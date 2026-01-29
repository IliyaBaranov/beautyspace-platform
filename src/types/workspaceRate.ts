export type WorkspaceRateType =
  | "hourly"
  | "shift"
  | "short_term"
  | "long_term";

export const WORKSPACE_RATE_LABELS: Record<WorkspaceRateType, string> = {
  hourly: "Почасовая",
  shift: "Посменная",
  short_term: "Краткосрочная",
  long_term: "Долгосрочная",
};

export type WorkspaceRate = {
  rate_type: WorkspaceRateType;
  price: number;
  currency: string;
};
