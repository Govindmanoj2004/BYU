import React from "react";
import "./sidebar.scss";
import HomeIcon from "@mui/icons-material/Home";
import HistoryIcon from "@mui/icons-material/History";
import PlaylistPlayIcon from "@mui/icons-material/PlaylistPlay";
import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import LogoutIcon from "@mui/icons-material/Logout";
import IconButton from "@mui/material/IconButton";
import ReportGmailerrorredOutlinedIcon from "@mui/icons-material/ReportGmailerrorredOutlined";
import QuestionMarkOutlinedIcon from "@mui/icons-material/QuestionMarkOutlined";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import LiveTvIcon from '@mui/icons-material/LiveTv';

const Sidebar = () => {
  const [isShrinkView, setIsShrinkView] = React.useState(true);
  const [isDarkMode, setIsDarkMode] = React.useState(false);
  const location = useLocation();

  const handleSidebarView = () => {
    setIsShrinkView(!isShrinkView);
  };

  const handleThemeChange = () => {
    setIsDarkMode(!isDarkMode);
    document.body.classList.toggle("dark");
  };
  const handleMouseEnter = () => {
    setIsShrinkView(false);
  };

  const handleMouseLeave = () => {
    setIsShrinkView(true);
  };
  const isActive = (path) => location.pathname === path;

  const navigate = useNavigate();

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`sidebar-container${isShrinkView ? " shrink" : ""}`}
    >
      <div className="sidebar-wrapper">
      <motion.div 
          className="sidebar-logoContainer"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="sidebar-logoWrapper">
            <span className="sidebar-logoText">BYU</span>
          </div>
        </motion.div>
        <ul className="sidebar-list">
          <li
            className={`sidebar-listItem${isActive("/") ? " active" : ""}`}
            onClick={() => navigate("/user/")}
          >
            <a className="sidebar-listLink">
              <HomeIcon className="sidebar-listIcon" />
              <span className="sidebar-listItemText">Home</span>
            </a>
          </li>
          <li
            className={`sidebar-listItem${
              isActive("/history") ? " active" : ""
            }`}
            onClick={() => navigate("/user/live-streams")}
          >
            <a className="sidebar-listLink">
              <LiveTvIcon className="sidebar-listIcon" />
              <span className="sidebar-listItemText">Live Stream</span>
            </a>
          </li>
          <li
            className="sidebar-listItem"
            onClick={() => navigate("/user/playlist")}
          >
            <a>
              <PlaylistPlayIcon className="sidebar-listIcon" />
              <span className="sidebar-listItemText">Playlist</span>
            </a>
          </li>
          <li
            className={`sidebar-listItem${isActive("/liked") ? " active" : ""}`}
            onClick={() => navigate("/user/liked")}
          >
            <a className="">
              <ThumbUpOffAltIcon className="sidebar-listIcon" />
              <span className="sidebar-listItemText">Liked Videos</span>
            </a>
          </li>
          <li
            className="sidebar-listItem"
            onClick={() => navigate("/user/settings")}
          >
            <a>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="sidebar-listIcon"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
              </svg>
              <span className="sidebar-listItemText">Settings</span>
            </a>
          </li>
          <li
            className={`sidebar-listItem${
              isActive("/report") ? " active" : ""
            }`}
            onClick={() => navigate("/user/report")}
          >
            <a>
              <ReportGmailerrorredOutlinedIcon className="sidebar-listIcon" />
              <span className="sidebar-listItemText">Report</span>
            </a>
          </li>
          <li
            className={`sidebar-listItem${isActive("/about") ? " active" : ""}`}
            onClick={() => navigate("/user/about")}
          >
            <a>
              <QuestionMarkOutlinedIcon className="sidebar-listIcon" />
              <span className="sidebar-listItemText">About</span>
            </a>
          </li>
        </ul>
        <div className="sidebar-profileSection">
          <IconButton aria-label="More">
            <LogoutIcon sx={{ marginLeft: "auto", color: "red" }} />
          </IconButton>
          <span>Logout</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
