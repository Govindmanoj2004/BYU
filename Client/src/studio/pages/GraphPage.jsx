import React from "react";
import Charts from "../Components/Charts/charts";
import LineChart from "../Components/Charts/LineChart";
import { Box } from "@mui/material";
import Wifi from "../Components/Wifi/Wifi";

const GraphPage = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" }, // Stack on mobile, row on desktop
        justifyContent: "space-between",
        gap: "20px",
        p: 3, // Add padding around the container
        maxWidth: "100%",
        overflow: "hidden", // Prevent horizontal scrolling
      }}
    >
      <Box
        sx={{
          flex: 1,
          minWidth: 0, // Prevent overflow
          height: "400px", // Set a fixed height or use responsive values
        }}
      >
        <Charts />
      </Box>
      <Box
        sx={{
          flex: 1,
          minWidth: 0, // Prevent overflow
          height: "400px", // Match the height of the first chart
        }}
      >
        <LineChart />
      </Box>
    </Box>
  );
};

export default GraphPage;
