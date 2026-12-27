import type { Metadata } from "next";
import { AdminPage } from "@/components/admin-page";
import { requireAdmin } from "@/lib/auth";
import { listNotifications } from "@/lib/notification-store";
import { noticeOf } from "@/lib/notifications";
import { alertsKey, savedPhone } from "@/lib/phone-store";
import { NoticeList } from "./notice-list";
import { PhoneAlerts } from "./phone-alerts";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const admin = await requireAdmin();
  const now = new Date();
  const publicKey = alertsKey();
  const [found, saved] = await Promise.all([
    listNotifications(admin.id),
    publicKey ? savedPhone() : null,
  ]);
  const notices = found.map((one) => noticeOf(one, now));
  return (
    <AdminPage title="Notifications" back="/">
      {publicKey && <PhoneAlerts publicKey={publicKey} saved={saved?.phone.endpoint ?? null} />}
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
