export type Role = "platform_admin" | "institution_admin" | "principal" | "teacher" | "student" | "parent" | "accountant" | "librarian" | "transport_manager" | "branch_admin" | "staff";

export type InstitutionChoice = { id: string; name: string; roleName: string; roleLabel: string };
export type Identity = {
  userId: string;
  email: string;
  fullName: string;
  role: Role;
  roleLabel: string;
  institutionId?: string;
  institutionName: string;
  institutions: InstitutionChoice[];
  isPlatformAdmin: boolean;
};

export type NavItem = { id: string; label: string; icon: string };
export type RoleConfig = { label: string; opening: string; nav: NavItem[]; metrics: { label: string; table: string }[] };

const common = [{ id: "overview", label: "Overview", icon: "house" }];
export const roleConfig: Record<Role, RoleConfig> = {
  platform_admin: {
    label: "Platform administrator", opening: "Platform register",
    nav: [...common, { id: "institutions", label: "Institutions", icon: "building" }, { id: "profiles", label: "Accounts", icon: "people" }, { id: "audit", label: "Audit trail", icon: "clipboard-check" }],
    metrics: [{ label: "Institutions", table: "institutions" }, { label: "Accounts", table: "profiles" }, { label: "Audit entries", table: "audit_logs" }]
  },
  institution_admin: {
    label: "Institution administrator", opening: "Institution register",
    nav: [...common, { id: "members", label: "Users & access", icon: "people" }, { id: "students", label: "Students", icon: "mortarboard" }, { id: "classes", label: "Classes", icon: "book" }, { id: "years", label: "Academic years", icon: "calendar-check" }, { id: "announcements", label: "Announcements", icon: "bell" }],
    metrics: [{ label: "Students", table: "students" }, { label: "Staff", table: "employees" }, { label: "Access records", table: "memberships" }]
  },
  principal: {
    label: "Principal", opening: "School overview",
    nav: [...common, { id: "students", label: "Students", icon: "mortarboard" }, { id: "staff", label: "Staff", icon: "people" }, { id: "enrolments", label: "Enrolments", icon: "clipboard-check" }, { id: "announcements", label: "Announcements", icon: "bell" }],
    metrics: [{ label: "Students", table: "students" }, { label: "Staff", table: "employees" }, { label: "Enrolments", table: "enrollments" }]
  },
  teacher: {
    label: "Teacher", opening: "Teaching desk",
    nav: [...common, { id: "attendance", label: "Attendance", icon: "calendar-check" }, { id: "assignments", label: "Assignments", icon: "clipboard-check" }, { id: "timetable", label: "Timetable", icon: "book" }, { id: "classes", label: "Classes", icon: "mortarboard" }],
    metrics: [{ label: "Attendance sessions", table: "attendance_sessions" }, { label: "Assignments", table: "assignments" }, { label: "Timetable periods", table: "timetable_slots" }]
  },
  student: {
    label: "Student", opening: "Learning record",
    nav: [...common, { id: "profile", label: "My profile", icon: "person" }, { id: "marks", label: "Marks & results", icon: "bar-chart" }, { id: "assignments", label: "Assignments", icon: "clipboard-check" }, { id: "certificates", label: "Certificates", icon: "file-earmark-text" }, { id: "library", label: "Library", icon: "book" }],
    metrics: [{ label: "Marks", table: "marks" }, { label: "Assignments", table: "assignments" }, { label: "Certificates", table: "certificates" }]
  },
  parent: {
    label: "Parent / guardian", opening: "Family record",
    nav: [...common, { id: "children", label: "Children", icon: "people" }, { id: "invoices", label: "Invoices", icon: "receipt" }, { id: "child-attendance", label: "Attendance", icon: "calendar-check" }, { id: "marks", label: "Marks", icon: "bar-chart" }, { id: "announcements", label: "Announcements", icon: "bell" }],
    metrics: [{ label: "Children", table: "students" }, { label: "Invoices", table: "fee_invoices" }, { label: "Attendance records", table: "attendance_records" }]
  },
  accountant: {
    label: "Accountant", opening: "Finance register",
    nav: [...common, { id: "invoices", label: "Invoices", icon: "receipt" }, { id: "payments", label: "Payments", icon: "cash" }, { id: "discounts", label: "Discounts", icon: "credit-card" }],
    metrics: [{ label: "Invoices", table: "fee_invoices" }, { label: "Payments", table: "fee_payments" }, { label: "Discounts", table: "fee_discounts" }]
  },
  librarian: {
    label: "Librarian", opening: "Library register",
    nav: [...common, { id: "books", label: "Books", icon: "book" }, { id: "issues", label: "Loans & returns", icon: "journal-bookmark" }, { id: "announcements", label: "Notices", icon: "bell" }],
    metrics: [{ label: "Titles", table: "library_books" }, { label: "Loans", table: "book_issues" }]
  },
  transport_manager: {
    label: "Driver & transport", opening: "Transport register",
    nav: [...common, { id: "routes", label: "Routes", icon: "bus-front" }, { id: "allocations", label: "Student allocations", icon: "people" }, { id: "vehicles", label: "Vehicles", icon: "bus-front" }, { id: "announcements", label: "Notices", icon: "bell" }],
    metrics: [{ label: "Routes", table: "routes" }, { label: "Allocations", table: "transport_allocations" }, { label: "Vehicles", table: "vehicles" }]
  },
  branch_admin: {
    label: "Branch administrator", opening: "Branch register",
    nav: [...common, { id: "students", label: "Students", icon: "mortarboard" }, { id: "staff", label: "Staff", icon: "people" }, { id: "attendance", label: "Attendance", icon: "calendar-check" }],
    metrics: [{ label: "Students", table: "students" }, { label: "Staff", table: "employees" }, { label: "Attendance sessions", table: "attendance_sessions" }]
  },
  staff: {
    label: "Administrative staff", opening: "School register",
    nav: [...common, { id: "students", label: "Students", icon: "mortarboard" }, { id: "attendance", label: "Attendance", icon: "calendar-check" }, { id: "announcements", label: "Announcements", icon: "bell" }],
    metrics: [{ label: "Students", table: "students" }, { label: "Attendance sessions", table: "attendance_sessions" }]
  }
};

export function roleFromName(name?: string | null, platform = false): Role | null {
  if (platform) return "platform_admin";
  if (!name) return null;
  const supported: Role[] = ["institution_admin", "principal", "teacher", "student", "parent", "accountant", "librarian", "transport_manager", "branch_admin", "staff"];
  return supported.includes(name as Role) ? name as Role : null;
}
