import React, { useState } from "react";
import "./sidebar.scss";
import HomeIcon from "@mui/icons-material/Home";
import PlaylistPlayIcon from "@mui/icons-material/PlaylistPlay";
import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import LogoutIcon from "@mui/icons-material/Logout";
import IconButton from "@mui/material/IconButton";
import ReportGmailerrorredOutlinedIcon from "@mui/icons-material/ReportGmailerrorredOutlined";
import QuestionMarkOutlinedIcon from "@mui/icons-material/QuestionMarkOutlined";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import LiveTvIcon from "@mui/icons-material/LiveTv";
import Badge from "@mui/material/Badge";
import Modal from "@mui/material/Modal";
import { Box, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const Sidebar = () => {
  const [isShrinkView, setIsShrinkView] = React.useState(true);
  const [isDarkMode, setIsDarkMode] = React.useState(false);
  const location = useLocation();

  //modal
  const [openModal, setOpenModal] = useState(false);
  const handleOpen = () => {
    setOpenModal(true);
    setIsShrinkView(false); // Expand sidebar when modal opens
  };
  const handleClose = () => {
    setOpenModal(false);
    setIsShrinkView(true); // Shrink sidebar when modal closes
  };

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
          <div className="sidebar-logoWrapper" onClick={handleOpen}>
            <Badge
              variant="dot"
              overlap="circular"
              sx={{
                "& .MuiBadge-badge": {
                  right: 0,
                  top: 5,
                  backgroundColor: "#1976d2",
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  padding: 0,
                  minWidth: 0,
                },
              }}
            >
              <motion.span
                className="sidebar-logoText"
                whileHover={{ scale: 1.05 }}
              >
                BYU
              </motion.span>
            </Badge>
          </div>
          {/* Modal */}
          <Modal
            open={openModal}
            onClose={handleClose}
            aria-labelledby="stream-notifications-modal"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backdropFilter: "blur(4px)",
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
            >
              <Box
                sx={{
                  backgroundColor: "background.paper",
                  borderRadius: "20px",
                  boxShadow: 24,
                  p: 4,
                  outline: "none",
                  maxWidth: "450px",
                  width: "90vw",
                  border: "1px solid",
                  borderColor: "divider",
                  maxHeight: "80vh",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                }}
              >
                {/* Close button */}
                <IconButton
                  aria-label="close"
                  onClick={handleClose}
                  sx={{
                    position: "absolute",
                    right: 12,
                    top: 12,
                    color: (theme) => theme.palette.grey[500],
                  }}
                >
                  <CloseIcon />
                </IconButton>

                {/* Header */}
                <Box sx={{ textAlign: "center", mb: 3 }}>
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 700, color: "text.primary" }}
                  >
                    Stream Notifications
                  </Typography>
                </Box>

                {/* Notification List */}
                <Box
                  sx={{
                    flex: 1,
                    overflowY: "auto",
                    px: 1,
                    "&::-webkit-scrollbar": { width: "6px" },
                    "&::-webkit-scrollbar-thumb": {
                      backgroundColor: "grey.300",
                      borderRadius: "8px",
                    },
                  }}
                >
                  {[
                    {
                      id: 1,
                      type: "live",
                      streamer: "StreamMaster",
                      message: "is now live streaming!",
                      time: "Just now",
                    },
                    {
                      id: 2,
                      type: "video",
                      streamer: "GameVibe",
                      message: "uploaded a new video: Epic Moments!",
                      time: "1 hour ago",
                    },
                    {
                      id: 3,
                      type: "live",
                      streamer: "PixelPro",
                      message: "is live with a new game!",
                      time: "2 hours ago",
                    },
                    {
                      id: 4,
                      type: "video",
                      streamer: "TechBit",
                      message: "posted a new tutorial video.",
                      time: "3 hours ago",
                    },
                    {
                      id: 5,
                      type: "live",
                      streamer: "CoolCrafter",
                      message: "is streaming live now!",
                      time: "4 hours ago",
                    },
                  ].map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: notification.id * 0.1 }}
                      sx={{
                        p: 2,
                        mb: 2, // Increased spacing between notifications
                        borderRadius: "12px",
                        backgroundColor:
                          notification.type === "live"
                            ? "rgba(244, 67, 54, 0.08)"
                            : "rgba(25, 118, 210, 0.08)",
                        borderLeft:
                          notification.type === "live"
                            ? "4px solid #f44336"
                            : "4px solid #1976d2",
                        cursor: "pointer",
                        transition: "background-color 0.2s",
                        "&:hover": {
                          backgroundColor:
                            notification.type === "live"
                              ? "rgba(244, 67, 54, 0.12)"
                              : "rgba(25, 118, 210, 0.12)",
                        },
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Box
                          sx={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            backgroundColor:
                              notification.type === "live"
                                ? "#f44336"
                                : "#1976d2",
                            mr: 1.5,
                          }}
                        />
                        <Box>
                          <Typography
                            sx={{
                              fontWeight: 600,
                              color: "text.primary",
                              fontSize: "1rem",
                            }}
                          >
                            {notification.streamer}{" "}
                            <Typography
                              component="span"
                              sx={{ fontWeight: 400, color: "text.secondary" }}
                            >
                              {notification.message}
                            </Typography>
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "0.75rem",
                              color: "text.disabled",
                              mt: 0.5,
                            }}
                          >
                            {notification.time}
                          </Typography>
                        </Box>
                      </Box>
                    </motion.div>
                  ))}
                </Box>
              </Box>
            </motion.div>
          </Modal>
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
