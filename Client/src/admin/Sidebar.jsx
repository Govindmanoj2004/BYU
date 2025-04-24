import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  IconButton,
  Typography,
  useTheme,
} from "@mui/material";
import {
  Home as HomeIcon,
  People as PeopleIcon,
  Videocam as VideocamIcon,
  LiveTv as LiveTvIcon,
  Report as ReportIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  Menu as MenuIcon,
} from "@mui/icons-material";

const drawerWidth = 250;

const Sidebar = ({ onToggle }) => {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  // Define routes and map them to navigation items
  const navItems = [
    { text: "All Studios", icon: <HomeIcon />, path: "/admin/allStudios" },
    { text: "All Users", icon: <PeopleIcon />, path: "/admin/allUsers" },
    { text: "All Videos", icon: <VideocamIcon />, path: "/admin/allVideos" },
    { text: "All Livestreams", icon: <LiveTvIcon />, path: "/admin/allLive" },
    { text: "All Complaints", icon: <ReportIcon />, path: "/admin/allComplaints" },
  ];

  // Determine active item based on current location
  useEffect(() => {
    const activeIndex = navItems.findIndex(
      (item) => location.pathname === item.path
    );
    if (activeIndex !== -1) {
      setActiveItem(activeIndex);
    }
  }, [location.pathname]);

  const [activeItem, setActiveItem] = useState(() => {
    const activeIndex = navItems.findIndex(
      (item) => location.pathname === item.path
    );
    return activeIndex !== -1 ? activeIndex : 0;
  });

  const handleDrawerToggle = () => {
    const newOpenState = !open;
    setOpen(newOpenState);

    if (onToggle) {
      onToggle(newOpenState);
    }
  };

  const handleNavClick = (index) => {
    setActiveItem(index);
    navigate(navItems[index].path);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("aid");
    navigate("/");
  };

  const listItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.25,
      },
    }),
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <IconButton
          color="inherit"
          aria-label="open drawer"
          onClick={handleDrawerToggle}
          edge="start"
          sx={{
            position: "fixed",
            left: open ? drawerWidth - 28 : 16,
            top: 16,
            zIndex: 1300,
            bgcolor: "background.paper",
            color: "text.primary",
            boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
            width: 40,
            height: 40,
            borderRadius: "50%",
            "&:hover": {
              bgcolor: "background.paper",
              color: "primary.main",
            },
            transition: theme.transitions.create(["left"], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.shorter,
            }),
          }}
        >
          {open ? <ChevronLeftIcon /> : <MenuIcon />}
        </IconButton>
      </motion.div>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            boxShadow: open ? "2px 0 20px rgba(0,0,0,0.04)" : "none",
            width: drawerWidth,
            boxSizing: "border-box",
            bgcolor: "background.paper",
            borderRight: open ? "1px solid" : "none",
            borderColor: "divider",
            overflowX: "hidden",
            transition: theme.transitions.create(["width"], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.shorter,
            }),
            width: open ? drawerWidth : 72,
          },
        }}
        open={open}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: open ? "flex-start" : "center",
            py: 3.5,
            px: open ? 3 : 0,
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {open ? (
              <Typography
                variant="h5"
                component="div"
                sx={{
                  fontWeight: 600,
                  letterSpacing: "-0.5px",
                  color: "primary.main",
                  cursor: "pointer",
                }}
                onClick={() => navigate("/allStudios")}
              >
                BYU
              </Typography>
            ) : (
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "8px",
                  bgcolor: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
                onClick={() => navigate("/allStudios")}
              >
                <Typography
                  variant="body1"
                  component="div"
                  sx={{
                    fontWeight: 700,
                    color: "white",
                  }}
                >
                  BYU
                </Typography>
              </Box>
            )}
          </motion.div>
        </Box>

        <Box sx={{ px: open ? 2 : 1, mt: 2, mb: 1 }}>
          {open && (
            <Typography
              variant="body2"
              sx={{
                pl: 1,
                color: "text.secondary",
                fontSize: "0.775rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                fontWeight: 500,
              }}
            >
              Navigation
            </Typography>
          )}
        </Box>

        <List sx={{ px: open ? 2 : 1 }}>
          {navItems.map((item, index) => (
            <motion.div
              key={item.text}
              custom={index}
              initial="hidden"
              animate="visible"
              variants={listItemVariants}
            >
              <ListItem
                disablePadding
                sx={{
                  display: "block",
                  mb: 0.5,
                }}
              >
                <ListItemButton
                  onClick={() => handleNavClick(index)}
                  sx={{
                    minHeight: 46,
                    justifyContent: open ? "initial" : "center",
                    borderRadius: "10px",
                    bgcolor:
                      activeItem === index
                        ? "rgba(25, 118, 210, 0.08)"
                        : "transparent",
                    "&:hover": {
                      bgcolor:
                        activeItem === index
                          ? "rgba(25, 118, 210, 0.12)"
                          : "rgba(0, 0, 0, 0.04)",
                    },
                    px: 2,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: open ? 2 : "auto",
                      justifyContent: "center",
                      color:
                        activeItem === index
                          ? "primary.main"
                          : "text.secondary",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    sx={{
                      opacity: open ? 1 : 0,
                      "& .MuiTypography-root": {
                        fontWeight: activeItem === index ? 500 : 400,
                        color:
                          activeItem === index
                            ? "primary.main"
                            : "text.primary",
                        fontSize: "0.9rem",
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            </motion.div>
          ))}
        </List>

        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            width: "100%",
            pb: 2,
            borderTop: "1px solid",
            borderColor: "divider",
            mt: 2,
            pt: 2,
          }}
        >
          <List sx={{ px: open ? 2 : 1 }}>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={listItemVariants}
              custom={navItems.length}
            >
              <ListItem disablePadding sx={{ display: "block" }}>
                <ListItemButton
                  onClick={handleLogout}
                  sx={{
                    minHeight: 46,
                    justifyContent: open ? "initial" : "center",
                    borderRadius: "10px",
                    "&:hover": {
                      bgcolor: "rgba(211, 47, 47, 0.08)",
                    },
                    px: 2,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: open ? 2 : "auto",
                      justifyContent: "center",
                      color: "error.main",
                    }}
                  >
                    <LogoutIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Logout"
                    sx={{
                      opacity: open ? 1 : 0,
                      "& .MuiTypography-root": {
                        color: "error.main",
                        fontSize: "0.9rem",
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            </motion.div>
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Sidebar;
