import type {
  Dataset,
  DatasetColumn,
  ExistingScheduledExport,
  Recipient,
  ScheduledExportDraft,
} from "./types";

const makeColumns = (count: number): DatasetColumn[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `field_${index + 1}`,
    label:
      index === 7
        ? "Extremely long operational field name intended to test layout behavior"
        : `Field ${index + 1}`,
    type:
      index % 4 === 0
        ? "date"
        : index % 4 === 1
          ? "number"
          : index % 4 === 2
            ? "boolean"
            : "string",
  }));

export const datasets: Dataset[] = [
  {
    id: "customers",
    name: "Customers",
    description: "Customer profiles and account information.",
    rowCount: 18_420,
    columns: [
      { id: "customer_id", label: "Customer ID", type: "string" },
      { id: "full_name", label: "Full name", type: "string" },
      { id: "email", label: "Email", type: "string" },
      { id: "country", label: "Country", type: "string" },
      { id: "created_at", label: "Created at", type: "date" },
      { id: "is_active", label: "Active", type: "boolean" },
    ],
    status: "active",
    refreshHourUtc: 1,
  },
  {
    id: "orders",
    name: "Orders",
    description: "Completed and pending orders.",
    rowCount: 92_113,
    columns: [
      { id: "order_id", label: "Order ID", type: "string" },
      { id: "customer_id", label: "Customer ID", type: "string" },
      { id: "total", label: "Total", type: "number" },
      { id: "currency", label: "Currency", type: "string" },
      { id: "status", label: "Status", type: "string" },
      { id: "created_at", label: "Created at", type: "date" },
    ],
    status: "active",
    refreshHourUtc: 2,
  },
  {
    id: "product-catalog",
    name: "Product catalog",
    description: "Current product catalogue and availability.",
    rowCount: 4_820,
    columns: [
      { id: "sku", label: "SKU", type: "string" },
      { id: "name", label: "Product name", type: "string" },
      { id: "category", label: "Category", type: "string" },
      { id: "price", label: "Price", type: "number" },
      { id: "available", label: "Available", type: "boolean" },
    ],
    status: "active",
    refreshHourUtc: 0,
  },
  {
    id: "support-tickets",
    name: "Support tickets",
    description: "Support cases, ownership and resolution data.",
    rowCount: 13_904,
    columns: [
      { id: "ticket_id", label: "Ticket ID", type: "string" },
      { id: "subject", label: "Subject", type: "string" },
      { id: "priority", label: "Priority", type: "string" },
      { id: "assignee", label: "Assignee", type: "string" },
      { id: "status", label: "Status", type: "string" },
      { id: "opened_at", label: "Opened at", type: "date" },
    ],
    status: "active",
    refreshHourUtc: 4,
  },
  {
    id: "empty-import",
    name: "Newly connected source - awaiting first successful synchronization",
    description: "The source is connected, but no rows have been imported yet.",
    rowCount: 0,
    columns: [
      { id: "external_id", label: "External ID", type: "string" },
      { id: "received_at", label: "Received at", type: "date" },
    ],
    status: "active",
    refreshHourUtc: 6,
  },
  {
    id: "analytics-wide",
    name: "Analytics events - extended schema",
    description: "A wide event dataset with many optional properties.",
    rowCount: 2_804_991,
    columns: makeColumns(84),
    status: "active",
    refreshHourUtc: 3,
  },
  {
    id: "finance-summary",
    name: "Monthly finance summary",
    description: "Aggregated finance metrics refreshed once per day.",
    rowCount: 120,
    columns: [
      { id: "month", label: "Month", type: "date" },
      { id: "revenue", label: "Revenue", type: "number" },
      { id: "cost", label: "Cost", type: "number" },
      { id: "margin", label: "Margin", type: "number" },
    ],
    status: "active",
    refreshHourUtc: 4,
  },
  {
    id: "legacy-audit",
    name: "Legacy audit archive",
    description: "Historical records retained for compatibility.",
    rowCount: 480_203,
    columns: [
      { id: "event_id", label: "Event ID", type: "string" },
      { id: "actor", label: "Actor", type: "string" },
      { id: "action", label: "Action", type: "string" },
      { id: "occurred_at", label: "Occurred at", type: "date" },
    ],
    status: "legacy",
  },
];

export const recipients: Recipient[] = [
  {
    id: "recipient-ana",
    name: "Ana Silva",
    email: "ana.silva@example.com",
    status: "active",
  },
  {
    id: "recipient-ben",
    name: "Benjamin Walker",
    email: "ben.walker@example.com",
    status: "active",
  },
  {
    id: "recipient-operations",
    name: "International Operations and Revenue Administration Team",
    email: "operations-and-revenue-administration@example.com",
    status: "active",
  },
  {
    id: "recipient-maria",
    name: "Maria Torres",
    email: "maria.torres@example.com",
    status: "inactive",
  },
];

/**
 * Editing this export should immediately surface:
 * - a blocking inactive recipient;
 * - a warning because it runs Mondays at 03:00 UTC, before the dataset refreshes at
 *   04:00 UTC.
 */
export const existingExport: ExistingScheduledExport = {
  id: "export-existing-001",
  name: "Weekly finance summary",
  datasetId: "finance-summary",
  selectedColumnIds: ["month", "revenue", "cost", "margin"],
  filters: [],
  schedule: {
    type: "recurring",
    frequency: "weekly",
    dayOfWeek: 1,
    timeUtc: "03:00",
    endDate: null,
  },
  recipientIds: ["recipient-ana", "recipient-maria"],
  format: "csv",
  createdAt: "2026-05-10T14:00:00.000Z",
  updatedAt: "2026-07-28T09:30:00.000Z",
};

export const emptyDraft: ScheduledExportDraft = {
  name: "",
  datasetId: null,
  selectedColumnIds: [],
  filters: [],
  schedule: null,
  recipientIds: [],
  format: "csv",
};

export const findDatasetById = (datasetId: string | null) =>
  datasets.find((dataset) => dataset.id === datasetId);

export const findRecipientById = (recipientId: string) =>
  recipients.find((recipient) => recipient.id === recipientId);
