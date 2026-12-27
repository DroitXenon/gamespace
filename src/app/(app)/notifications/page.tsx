import type { Metadata } from "next";
import { AdminPage } from "@/components/admin-page";
import { requireAdmin } from "@/lib/auth";
import { listNotifications } from "@/lib/notification-store";
import { noticeOf } from "@/lib/notifications";
import { NoticeList } from "./notice-list";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const admin = await requireAdmin();
  const now = new Date();
  const notices = (await listNotifications(admin.id)).map((one) => noticeOf(one, now));
  return (
    <AdminPage title="Notifications" back="/">
      {notices.length === 0 ? (
        <p className="text-lg">
          Nothing yet. You&apos;ll see here when someone answers a game night, logs in or changes
          their PIN.
        </p>
      ) : (
        <NoticeList notices={notices} />
      )}
    </AdminPage>
  );
}
