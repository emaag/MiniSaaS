// Shared types for API responses and form state

// Union type constraining valid project statuses.
// Mirrors the string values stored in the database.
export type ProjectStatus = "active" | "on_hold" | "completed";

// Represents a project as returned by the API with its assigned user eagerly loaded.
// DateTime fields are serialized as ISO strings over JSON.
export interface ProjectWithUser {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  deadline: string;
  budget: number;
  assignedToId: string;
  assignedTo: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Minimal user representation for populating the "Assigned To" dropdown.
// Password and other sensitive fields are excluded at the API query level.
export interface UserSummary {
  id: string;
  name: string;
  email: string;
}

// Form state shape for the add/edit modal.
// Budget is typed as number | string because HTML number inputs
// produce string values, and we want to allow empty state ("") for UX
// while still accepting pre-filled numeric values when editing.
export interface ProjectFormData {
  name: string;
  description: string;
  status: ProjectStatus;
  deadline: string;
  budget: number | string;
  assignedToId: string;
}
