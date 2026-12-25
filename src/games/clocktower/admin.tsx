import { AdminSection } from "@/components/admin-page";

/** Members are told nobody else can open their notebooks, and that includes the admin. */
export async function ClocktowerAdmin() {
  return (
    <AdminSection
      title="Notebooks"
      note="Notebooks are private to the member who wrote them, so you can't open them here. Deleting a member's account deletes theirs."
    />
  );
}
