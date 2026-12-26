import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import { BrokenViewfinderIcon } from "../components/illustrations/EmptyStateIcons";

const NotFound = () => (
  <main className="flex h-[calc(100dvh-4rem)] overflow-hidden bg-[#0A0A0A] md:h-dvh">
    <EmptyStateCanvas
      eyebrow="ERROR 404"
      title="Frame not found"
      description="This link doesn’t exist or may have been removed."
      action={{ label: "BACK TO FEED", to: "/" }}
      icon={<BrokenViewfinderIcon />}
    />
  </main>
);

export default NotFound;
