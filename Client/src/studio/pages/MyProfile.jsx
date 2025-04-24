import React from "react";
import { useNavigate } from "react-router-dom";
import Status from "../Components/Status/Status";
import { Box, IconButton } from "@mui/material";
import Alert from "../Components/Alert/alert";
import Comp from "./../Components/Card/card";
import Weather from "../Components/Weather/Weather";
import Wifi from "../Components/Wifi/Wifi";
import { motion } from "framer-motion";
import {
  Person as PersonIcon,
  Home as HomeIcon,
  Analytics as AnalyticsIcon,
  Info as AboutIcon,
  LiveTv as StreamIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";

const MyProfile = () => {
  const navigate = useNavigate();

  const Widget = ({ icon: Icon, route, color = "primary.main" }) => {
    return (
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <IconButton
          onClick={() => navigate(route)}
          sx={{
            width: "100%",
            height: "100%",
            borderRadius: "16px",
            backgroundColor: "background.paper",
            boxShadow: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon sx={{ fontSize: 60, color }} />
        </IconButton>
      </motion.div>
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        height: "100%",
        width: "100%",
      }}
    >
      {/* Left Column */}
      <Box sx={{ display: "flex", flexDirection: "column", flex: 3 }}>
        {/* Top Row - Navigation Widgets */}
        <Box
          sx={{
            display: "flex",
            width: "100%",
            height: "380px",
            flexDirection: "row",
            gap: "10px",
            justifyContent: "space-evenly",
            alignItems: "center",
            padding: "10px",
          }}
        >
          <Widget icon={HomeIcon} route="/studio/" color="success.main" />
          <Widget
            icon={AnalyticsIcon}
            route="/studio/analytics"
            color="info.main"
          />
          <Widget icon={AboutIcon} route="/studio/about" color="warning.main" />
          <Widget
            icon={StreamIcon}
            route="/studio/mystream"
            color="error.main"
          />
          <Widget
            icon={SettingsIcon}
            route="/studio/settings"
            color="secondary.main"
          />
        </Box>

        {/* Bottom Section - Weather and Wifi */}
        <Box
          sx={{
            display: "flex",
            width: "100%",
            flexDirection: "row",
            justifyContent: "center", // Center horizontally
            alignItems: "center", // Center vertically
            gap: "20px", // Increased gap for better spacing
            padding: "10px",
          }}
        >
          <Box sx={{ flex: 1,display: "flex",justifyContent: "center", alignItems: "center", }}>
            <Weather />
          </Box>
          <Box sx={{ flex: 1,display: "flex",justifyContent: "center", alignItems: "center", }}>
            <Wifi />
          </Box>
        </Box>
      </Box>

      {/* Right Column - Alert */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          width: "100%",
          padding: "10px",
        }}
      >
        <Alert />
      </Box>
    </Box>
  );
};

export default MyProfile;
