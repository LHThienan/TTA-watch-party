import React, { useState, useRef, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useOnClickOutside } from '../../helpers/customHooks';
import AppMode from '../../services/appMode';
import { AuthContext } from '../../contexts/AuthContext';

import "../../style/css/nav-bar.css";
import logo from '../../assets/logo_full.svg';
import SearchIcon from '../../assets/search.svg';
import HomeIcon from '../../assets/home.svg';
import CategoriesIcon from '../../assets/categories.svg';
import EyeIcon from '../../assets/eye.svg';
import BookmarkIcon from '../../assets/bookmark.svg';
import LinkIcon from '../../assets/link.svg';
import BurgerMenuIcon from '../../assets/burger_menu.svg';
import LogoutIcon from '../../assets/logout.svg';
import PartyIcon from '../../assets/PartyIcon.svg';

export default function NavBar({
  onSearchClick,
  onHomeClick,
  onGenreMenuClick,
  onWatchedMediasClick,
  onBookmarkedMediasClick,
  onTorrentLinkClick,
  onWatchPartyClick,
  onAppModeSwitch
}) {
  const { token, logout } = useContext(AuthContext);
  const nav = useNavigate();

  const [showSideMenu, setShowSideMenu] = useState(false);
  const [showDropDownModeMenu, setShowDropDownModeMenu] = useState(false);
  const dropdownRef = useRef(null);

  useOnClickOutside(dropdownRef, () => setShowDropDownModeMenu(false));

  // Right-side menu items, including Home restored
  const menus = [
    { label: "Home", icon: HomeIcon, onClick: onHomeClick },
    { label: "Search", icon: SearchIcon, onClick: onSearchClick },
    { label: "Watch history", icon: EyeIcon, onClick: onWatchedMediasClick },
    { label: "Bookmark list", icon: BookmarkIcon, onClick: onBookmarkedMediasClick },
    { label: "Categories", icon: CategoriesIcon, onClick: onGenreMenuClick },
    { label: "Stream torrent", icon: LinkIcon, onClick: onTorrentLinkClick, desktopOnly: true }
  ];

  const onAppModeClick = mode => {
    setShowDropDownModeMenu(false);
    if (!mode.isActive) {
      AppMode.switchActiveMode();
      onAppModeSwitch(AppMode.getActiveMode());
    }
  };

  const handleLogout = () => {
    logout();
    nav('/auth', { replace: true });
  };

  return (
    <div className="nav-bar-container">
      {/* Left: Movies/Series modes + Watch Party */}
      <div className="nav-bar-left">
        <div className="desktop-menu">
          {AppMode.modes.map(m => (
            <h3
              key={m.label}
              className={`mode ${m.isActive ? 'active' : ''}`}
              onClick={() => onAppModeClick(m)}
            >
              {m.label}
            </h3>
          ))}
          {/* Watch Party button next to modes */}
          <div className="nav-bar-btn" onClick={onWatchPartyClick} title="Watch Party">
            <img alt="Watch Party" src={PartyIcon} />
          </div>
        </div>
        <div className="mobile-menu">
          <div className="nav-bar-btn" onClick={() => setShowDropDownModeMenu(!showDropDownModeMenu)}>
            <img alt={AppMode.getActiveMode().label} src={AppMode.getActiveMode().logo} />
          </div>
          <div ref={dropdownRef} className={`drop-down-menu ${showDropDownModeMenu ? 'show' : 'hide'}`}>
            {AppMode.modes.map(m => (
              <MenuItem
                key={m.label}
                label={m.label}
                icon={m.logo}
                onClick={() => onAppModeClick(m)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Middle: logo */}
      <div className="nav-bar-middle">
        <Link to="/">
          <img className="nav-bar-logo" alt="Medflix" src={logo} />
        </Link>
      </div>

      {/* Right: default actions including Home */}
      <div className="nav-bar-right">
        <div className="desktop-menu">
          {menus.map(menu => (
            <div
              key={menu.label}
              className="nav-bar-btn"
              onClick={menu.onClick}
            >
              <img alt={menu.label} src={menu.icon} />
            </div>
          ))}

          {token ? (
            <div className="nav-bar-btn" onClick={handleLogout}>
              <img alt="Logout" src={LogoutIcon} />
            </div>
          ) : (
            <div className="nav-bar-btn" onClick={() => nav('/auth')}>
              <img alt="Login" src={LinkIcon} />
            </div>
          )}
        </div>

        <div className="mobile-menu">
          <div className="nav-bar-btn" onClick={() => setShowSideMenu(true)}>
            <img alt="menu" src={BurgerMenuIcon} />
          </div>
          <div
            className={`slide-right-menu-container ${showSideMenu ? 'show' : 'hide'}`}
            onClick={() => setShowSideMenu(false)}
          >
            <div className="slide-right-menu">
              {menus.filter(m => !m.desktopOnly).map(menu => (
                <MenuItem
                  key={menu.label}
                  label={menu.label}
                  icon={menu.icon}
                  onClick={menu.onClick}
                />
              ))}
              {token ? (
                <MenuItem label="Logout" icon={LogoutIcon} onClick={handleLogout} />
              ) : (
                <MenuItem label="Login" icon={LinkIcon} onClick={() => nav('/auth')} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuItem({ label, icon, onClick }) {
  return (
    <div className="menu-item" onClick={onClick}>
      <img alt={label} src={icon} />
      <h3>{label}</h3>
    </div>
  );
}
