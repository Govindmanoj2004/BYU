import React, { useState } from "react";
import { Box, CssBaseline, useTheme } from "@mui/material";
import Sidebar from "./Sidebar";
import AdminRouter from "./AdminRouter";

const drawerWidth = 250;

const Admin = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const theme = useTheme();

  // This will be passed to Sidebar component to sync the open state
  const handleSidebarToggle = (isOpen) => {
    setSidebarOpen(isOpen);
  };

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <CssBaseline />

      {/* Pass the toggle handler to Sidebar */}
      <Sidebar onToggle={handleSidebarToggle} />

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 1, // Reduced padding from 3 to 1
          width: { sm: `calc(100% - ${drawerWidth}px)` }, // Fixed width without dynamic adjustment
          // ml: { sm: `${drawerWidth}px` }, // Fixed margin-left without dynamic adjustment
          // transition: theme.transitions.create(["margin", "width"], {
          //   easing: theme.transitions.easing.sharp,
          //   duration: theme.transitions.duration.shorter,
          // }),
          bgcolor: "background.default",
          minHeight: "100vh",
          overflow: "auto",
        }}
        className="hello"
      >
        {/* Add a toolbar spacer if you have a top app bar */}
        <Box sx={{ height: "64px" }} />

        {/* Router content */}
        <AdminRouter />
      </Box>
    </Box>
  );
};

export default Admin;
