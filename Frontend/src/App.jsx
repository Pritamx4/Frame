import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from "react-router-dom";
import Navigation from "./components/navigation/Navigation";
import CreatePost from "./screens/CreatePost";
import Feed from "./screens/Feed";
import Auth from "./screens/Auth";
import UserProfile from "./screens/UserProfile";
import PostDetail from "./screens/PostDetail";
import NotFound from "./screens/NotFound";
import Settings from "./screens/Settings";
import EditProfile from "./components/settings/EditProfile";
import UpdatePassword from "./components/settings/UpdatePassword";
import AccountSettings from "./components/settings/AccountSettings";
import AppearanceSettings from "./components/settings/AppearanceSettings";
import PrivacySettings from "./components/settings/PrivacySettings";
import Notifications from "./components/settings/Notifications";
import NotificationsScreen from "./screens/Notifications";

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
        <Routes>
          {/* Option 3: Unified Bento Gallery & Continuous Feed */}
          <Route path="/" element={<Feed />} />
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/create" element={<CreatePost />} />
          <Route path="/post/:postId" element={<PostDetail />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/notifications" element={<NotificationsScreen />} />
          <Route path="/profile/:username" element={<LegacyProfileRedirect />} />
          <Route path="/settings" element={<Settings />}>
            <Route path="profile" element={<EditProfile/>} />
            <Route path="password" element={<UpdatePassword/>} />
            <Route path="manage" element={<AccountSettings/>} />
            <Route path="privacy" element={<PrivacySettings />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="appearance" element={<AppearanceSettings/>} />
          </Route>
          <Route path="/:username" element={<UserProfile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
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
