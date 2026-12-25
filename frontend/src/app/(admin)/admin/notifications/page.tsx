"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminLinks } from "@/modules/navigation/panels";
import { NotificationTypes } from "@/modules/admin/components/notifications/NotificationTypes";
import { NotificationTemplates } from "@/modules/admin/components/notifications/NotificationTemplates";
import { BroadcastForm } from "@/modules/admin/components/notifications/BroadcastForm";

export default function AdminNotificationsPage() {
  return (
    <RoleSidebarShell roleLabel="Admin" title="Notifications & Templates" eyebrow="Messaging" navItems={adminLinks}>
      <Tabs defaultValue="types" className="space-y-4">
        <TabsList>
          <TabsTrigger value="types">Notification Types</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="broadcast">Broadcast</TabsTrigger>
        </TabsList>

        <TabsContent value="types">
          <NotificationTypes />
        </TabsContent>

        <TabsContent value="templates">
          <NotificationTemplates />
        </TabsContent>

        <TabsContent value="broadcast">
          <BroadcastForm />
        </TabsContent>
      </Tabs>
    </RoleSidebarShell>
  );
}
