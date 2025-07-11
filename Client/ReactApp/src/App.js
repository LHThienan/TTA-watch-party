import React, { useState, useContext, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";

import { AuthContext } from "./contexts/AuthContext";
import "./style/css/App.css";
import "./style/css/watchparty.css";
import NavBar from "./components/navbar/NavBar";
import SplashScreen from "./components/SplashScreen";
import ModalCategories from "./components/modal/ModalCategories";

// Pages
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import MediaListOfCategoriePage from "./pages/MediasListOfCategoriePage";
import MediaPresentationPage from "./pages/MediaPresentationPage";
import WatchedMediasPage from "./pages/WatchedMediasPage";
import BookmarkedMediasPage from "./pages/BookmarkedMediasPage";
import ResearchPage from "./pages/ResearchPage";
import TorrentLinkPage from "./pages/TorrentLinkPage";
import WatchPartyPage from "./pages/WatchPartyPage"; // thêm dòng này
import PremiumGuard   from "./components/PremiumGuard";
// Wrapper for MediaPresentationPage
function MediaPresentationWrapper() {
  const { id } = useParams();
  const navigate = useNavigate();
  return (
    <MediaPresentationPage
      mediaId={id}
      onSimilarMediaClick={(mediaId) => navigate(`/media/${mediaId}`)}
      onCloseClick={() => navigate(-1)}
    />
  );
}

// Layout for authenticated routes
function ProtectedLayout() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [splashVisible, setSplashVisible] = useState(true);
  const [homeFailed, setHomeFailed] = useState(false);
  const [modalCategories, setModalCategories] = useState(false);

  // Redirect to login if no token
  useEffect(() => {
    if (!token) {
      navigate("/auth", { replace: true });
    } else {
      // Hide splash immediately after login
      setSplashVisible(false);
    }
  }, [token, navigate]);

  return (
    <>
      <SplashScreen visible={splashVisible} showErrorMessage={homeFailed} />
      <div className="App">
        <NavBar
          onSearchClick={() => navigate("/search")}
          onHomeClick={() => navigate("/")}
          onGenreMenuClick={() => setModalCategories(true)}
          onWatchedMediasClick={() => navigate("/watched")}
          onBookmarkedMediasClick={() => navigate("/bookmarked")}
          onTorrentLinkClick={() => navigate("/torrents")}
          onWatchPartyClick={() => navigate("/watchparty")}
          onLogout={() => {
            logout();
            navigate("/auth", { replace: true });
          }}
          onAppModeSwitch={() => navigate("/")}
        />

        <ModalCategories
          visible={modalCategories}
          onGenreClick={(genreObj) => {
            setModalCategories(false);
            // Chỉ truyền ID (hoặc slug) vào URL
            navigate(`/genre/${genreObj.id}`);
          }}
          onPlatformClick={(platformObj) => {
            setModalCategories(false);
            navigate(`/platform/${platformObj.id}`);
          }}
          onCloseClick={() => setModalCategories(false)}
        />

        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onReady={() => setSplashVisible(false)}
                onFail={() => setHomeFailed(true)}
                onMediaClick={(mediaOrId) => {
                  const id =
                    typeof mediaOrId === "object" ? mediaOrId.id : mediaOrId;
                  navigate(`/media/${id}`);
                }}
              />
            }
          />
          <Route
            path="genre/:genre"
            element={
              <MediaListOfCategoriePage
                type="genre"
                onMediaClick={(m) => navigate(`/media/${m.id}`)}
              />
            }
          />
          <Route
            path="platform/:platform"
            element={
              <MediaListOfCategoriePage
                type="platform"
                onMediaClick={(m) => navigate(`/media/${m.id}`)}
              />
            }
          />
          <Route path="media/:id" element={<MediaPresentationWrapper />} />
          <Route
            path="watched"
            element={
              <WatchedMediasPage
                onMediaClick={(id) => navigate(`/media/${id}`)}
              />
            }
          />
          <Route
            path="bookmarked"
            element={
              <BookmarkedMediasPage
                // đây onMediaClick nhận đúng id và build URL
                onMediaClick={(id) => navigate(`/media/${id}`)}
              />
            }
          />
          <Route
            path="search"
            element={
              <ResearchPage onMediaClick={(m) => navigate(`/media/${m.id}`)} />
            }
          />
          <Route path="torrents" element={<TorrentLinkPage />} />
          <Route
            path="watchparty"
            element={
              <PremiumGuard>
                <WatchPartyPage />
              </PremiumGuard>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/*" element={<ProtectedLayout />} />
    </Routes>
  );
}
