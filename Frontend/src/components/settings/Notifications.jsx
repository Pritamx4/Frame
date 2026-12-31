import { BellRing } from "lucide-react";
import EmptyStateCanvas from "../illustrations/EmptyStateCanvas";

const Notifications = () => (
  <div className="flex flex-col gap-6 pb-8">
    <div className="flex flex-col gap-1">
      <h1 className="text-xl font-semibold text-ink md:text-2xl">Notifications</h1>
      <p className="text-sm text-muted">Choose how and when Frame gets your attention.</p>
    </div>

    <div className="h-96 min-h-80 w-full">
      <EmptyStateCanvas
        eyebrow="IN DEVELOPMENT"
        title="Notifications are coming soon"
        description="Notification preferences and activity alerts aren’t available just yet. We’re working on a better way to keep you in the loop."
        icon={<BellRing size={44} strokeWidth={1.3} aria-hidden="true" />}
      />
    </div>
  </div>
);

export default Notifications;
