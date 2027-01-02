import EmptyStateCanvas from "./EmptyStateCanvas";
import { EmptySavedCollectionIcon } from "./EmptyStateIcons";

const SavedEmptyState = ({ className = "" }) => (
  <EmptyStateCanvas
    fullBleed
    className={className}
    eyebrow="BOOKMARKS"
    title="No saved shots yet"
    description="Bookmark shots you love to keep them here in your private collection."
    action={{ label: "EXPLORE FEED", to: "/feed" }}
    icon={<EmptySavedCollectionIcon />}
  />
);

export default SavedEmptyState;
