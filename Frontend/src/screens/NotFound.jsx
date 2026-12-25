import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";

const NotFound = () => (
  <main className="h-[calc(100dvh-4rem)] overflow-hidden bg-[#0A0A0A] md:h-dvh">
    <EmptyStateCanvas
      eyebrow="ERROR 404"
      title="Frame not found"
      description="This link doesn’t exist or may have been removed."
      action={{ label: "BACK TO FEED", to: "/" }}
      icon={
        <svg
          className="h-10 w-10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
          aria-hidden="true"
        >
          <path d="M8 3H5a2 2 0 0 0-2 2v3" />
          <path d="M16 3h3a2 2 0 0 1 2 2v3" />
          <path d="M21 16v3a2 2 0 0 1-2 2h-3" />
          <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
          <path d="m9 9 6 6m0-6-6 6" />
        </svg>
      }
    />
  </main>
);

export default NotFound;
