import React, { useState } from "react";
import {
  Box,
  Card,
  Typography,
  Divider,
  IconButton,
  ButtonGroup,
  Button,
  useTheme,
} from "@mui/material";
import { motion } from "framer-motion";
import {
  VisibilityOutlined,
  PeopleOutlined,
  MonetizationOnOutlined,
  MoreVertOutlined,
} from "@mui/icons-material";

// Sample data for the chart
const weekData = [
  { day: "Mon", views: 1200, watching: 80, donations: 20 },
  { day: "Tue", views: 1800, watching: 120, donations: 35 },
  { day: "Wed", views: 1400, watching: 90, donations: 15 },
  { day: "Thu", views: 2200, watching: 150, donations: 40 },
  { day: "Fri", views: 2600, watching: 190, donations: 55 },
  { day: "Sat", views: 3100, watching: 250, donations: 70 },
  { day: "Sun", views: 2800, watching: 210, donations: 60 },
];

const monthData = [
  { day: "W1", views: 7500, watching: 140, donations: 150 },
  { day: "W2", views: 8900, watching: 160, donations: 180 },
  { day: "W3", views: 12000, watching: 190, donations: 220 },
  { day: "W4", views: 15000, watching: 230, donations: 300 },
];

const LineChart = () => {
  const theme = useTheme();
  const [timeFrame, setTimeFrame] = useState("week");
  const [metric, setMetric] = useState("views");

  // Select the appropriate data based on timeFrame
  const chartData = timeFrame === "week" ? weekData : monthData;

  // Calculate total metrics
  const totalViews = chartData.reduce((sum, item) => sum + item.views, 0);
  const avgWatching = Math.round(
    chartData.reduce((sum, item) => sum + item.watching, 0) / chartData.length
  );
  const totalDonations = chartData.reduce(
    (sum, item) => sum + item.donations,
    0
  );

  // Helper function to format large numbers
  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "k";
    }
    return num;
  };

  return (
    <Card
      component={motion.div}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{
        borderRadius: 3,
        boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        p: 3,
        overflow: "visible",
      }}
    >
      {/* Header with title and controls */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={600}>
            Stream Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {timeFrame === "week" ? "Past 7 days" : "Past 30 days"}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center" }}>
          {/* <ButtonGroup
            size="small"
            sx={{
              mr: 1,
              "& .MuiButton-root": {
                textTransform: "none",
                px: 2,
              },
            }}
          >
            <Button
              variant={timeFrame === "week" ? "contained" : "outlined"}
              onClick={() => setTimeFrame("week")}
            >
              Week
            </Button>
            <Button
              variant={timeFrame === "month" ? "contained" : "outlined"}
              onClick={() => setTimeFrame("month")}
            >
              Month
            </Button>
          </ButtonGroup> */}

          <IconButton size="small">
            <MoreVertOutlined fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 300 }}
          style={{ flex: 1, minWidth: "120px" }}
        >
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: "rgba(25, 118, 210, 0.08)",
              display: "flex",
              flexDirection: "column",
              cursor: "pointer",
              border:
                metric === "views"
                  ? `1px solid ${theme.palette.primary.main}`
                  : "none",
            }}
            onClick={() => setMetric("views")}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <VisibilityOutlined
                color="primary"
                fontSize="small"
                sx={{ mr: 1 }}
              />
              <Typography variant="body2" color="text.secondary">
                Total Views
              </Typography>
            </Box>
            <Typography variant="h6" fontWeight={600}>
              {formatNumber(totalViews)}
            </Typography>
          </Box>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 300 }}
          style={{ flex: 1, minWidth: "120px" }}
        >
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: "rgba(76, 175, 80, 0.08)",
              display: "flex",
              flexDirection: "column",
              cursor: "pointer",
              border:
                metric === "watching"
                  ? `1px solid ${theme.palette.success.main}`
                  : "none",
            }}
            onClick={() => setMetric("watching")}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <PeopleOutlined color="success" fontSize="small" sx={{ mr: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Avg. Watching
              </Typography>
            </Box>
            <Typography variant="h6" fontWeight={600}>
              {formatNumber(avgWatching)}
            </Typography>
          </Box>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 300 }}
          style={{ flex: 1, minWidth: "120px" }}
        >
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: "rgba(156, 39, 176, 0.08)",
              display: "flex",
              flexDirection: "column",
              cursor: "pointer",
              border:
                metric === "donations"
                  ? `1px solid ${theme.palette.secondary.main}`
                  : "none",
            }}
            onClick={() => setMetric("donations")}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <MonetizationOnOutlined
                color="secondary"
                fontSize="small"
                sx={{ mr: 1 }}
              />
              <Typography variant="body2" color="text.secondary">
                Donations
              </Typography>
            </Box>
            <Typography variant="h6" fontWeight={600}>
              ${formatNumber(totalDonations)}
            </Typography>
          </Box>
        </motion.div>
      </Box>
    </Card>
  );
};

export default LineChart;
