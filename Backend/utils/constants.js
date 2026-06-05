const ROLES = Object.freeze({
  CITIZEN: "citizen",
  AUTHORITY: "authority",
  ADMIN: "admin",
});

const COMPLAINT_STATUS = Object.freeze({
  RAISED: "Raised",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  ARCHIVED: "Archived",
});

const FEEDBACK_COMPLETION_STATUS = Object.freeze({
  COMPLETED: "Completed",
  PARTIAL: "Partial",
  NOT_DONE: "Not Done",
});

const DEPARTMENT_CATEGORY_MAP = Object.freeze({
  "Roads & Infrastructure": "Public Works",
  "Water Supply": "Water Board",
  Electricity: "Electricity Board",
  Sanitation: "Sanitation Dept",
  Environment: "Environment Dept",
  "Public Safety": "Police",
  Healthcare: "Health Dept",
  Education: "Education Dept",
  Transport: "Transport Authority",
  Other: "Public Works",
});

module.exports = {
  ROLES,
  COMPLAINT_STATUS,
  FEEDBACK_COMPLETION_STATUS,
  DEPARTMENT_CATEGORY_MAP,
};
