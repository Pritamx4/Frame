import { lazy, Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import Navigation from "./components/navigation/Navigation";
import Loading from "./components/ui/Loading";
import Feed from "./screens/Feed";

const CreatePost = lazy(() => import("./screens/CreatePost"));
const Auth = lazy(() => import("./screens/Auth"));
const UserProfile = lazy(() => import("./screens/UserProfile"));
const PostDetail = lazy(() => import("./screens/PostDetail"));
const NotificationsScreen = lazy(() => import("./screens/Notifications"));
const Saved = lazy(() => import("./screens/Saved"));
const NotFound = lazy(() => import("./screens/NotFound"));
const Settings = lazy(() => import("./screens/Settings"));
const EditProfile = lazy(() => import("./components/settings/EditProfile"));
const UpdatePassword = lazy(() => import("./components/settings/UpdatePassword"));
const AccountSettings = lazy(() => import("./components/settings/AccountSettings"));
const AppearanceSettings = lazy(() => import("./components/settings/AppearanceSettings"));
const PrivacySettings = lazy(() => import("./components/settings/PrivacySettings"));
const Notifications = lazy(() => import("./components/settings/Notifications"));
const YourActivity = lazy(() => import("./components/settings/YourActivity"));

const LegacyProfileRedirect = () => {
  const { username } = useParams();
  return <Navigate to={`/${encodeURIComponent(username || "")}`} replace />;
};

const AppLayout = () => {
  const { pathname } = useLocation();
  const isSettings = pathname.startsWith("/settings");

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-bg text-ink md:min-h-screen md:flex-row">
      <Navigation />
      <div
        className={`min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto ${
          isSettings ? "pb-0" : "pb-16 md:pb-0"
        }`}
      >
        <Suspense fallback={<Loading />}>
          <Routes>
            {/* Option 3: Unified Bento Gallery & Continuous Feed */}
            <Route path="/" element={<Feed />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/create" element={<CreatePost />} />
            <Route path="/post/:postId" element={<PostDetail />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/notifications" element={<NotificationsScreen />} />
            <Route path="/profile/:username" element={<LegacyProfileRedirect />} />
            <Route path="/settings" element={<Settings />}>
              <Route path="profile" element={<EditProfile />} />
              <Route path="password" element={<UpdatePassword />} />
              <Route path="manage" element={<AccountSettings />} />
              <Route path="activity" element={<YourActivity />} />
              <Route path="privacy" element={<PrivacySettings />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="appearance" element={<AppearanceSettings />} />
            </Route>
            <Route path="/:username" element={<UserProfile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </div>
  );
};

const App = () => (
  <Router>
    <AppLayout />
  </Router>
);

export default App;
