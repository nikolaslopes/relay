export const SEVERITIES = ["info", "warning", "critical"] as const;
export const STATUSES = ["open", "acknowledged", "resolved"] as const;

export type Severity = (typeof SEVERITIES)[number];
export type Status = (typeof STATUSES)[number];

export type OperationalEvent = {
  id: string;
  timestamp: number;
  severity: Severity;
  status: Status;
  source: string;
  title: string;
  message: string;
};
