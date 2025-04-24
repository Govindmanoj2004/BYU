import React, { useState, useEffect, useContext } from "react";
import { Box, Card, Typography, IconButton, useTheme } from "@mui/material";
import { motion } from "framer-motion";
import {
  VisibilityOutlined,
  MonetizationOnOutlined,
  MoreVertOutlined,
} from "@mui/icons-material";
import io from "socket.io-client";
import { SocketContext } from "../../../socketConfig/socketContext";
import axios from "axios";

// Initialize Socket.IO client (update the URL to your backend server)
// const socket = io("http://localhost:5000"); // Replace with your backend URL

const LineChart = ({ streamId }) => {
  const { socket } = useContext(SocketContext);
  const theme = useTheme();
  const [metrics, setMetrics] = useState({
    totalViews: 0,
    totalMessages: 0,
  });

  // Helper function to format large numbers
  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "k";
    }
    return num;
  };

  // Fetch initial data for the live stream
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // Fetch both data in parallel using axios.get
        const [ messagesResponse] = await Promise.all([
          axios.get(`http://localhost:5000/message-count/${streamId}`),
        ]);
        console.log(messagesResponse);

        setMetrics({
          totalMessages: messagesResponse.data.messageCount || 0,
        });
      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
    };

    fetchInitialData();

    // Cleanup on component unmount
    return () => {
      socket.off("viewerCountUpdate");
      socket.off("newMessage");
    };
  }, [streamId]);

  // Listen for real-time updates via Socket.IO
  useEffect(() => {
    // Update viewer count
    socket.on("viewerCountUpdate", ({ streamId: updatedStreamId, viewers }) => {
      if (updatedStreamId === streamId) {
        setMetrics((prev) => ({
          ...prev,
          totalViews: viewers,
        }));
      }
    });

    // Update message count when a new message is received
    socket.on("newMessage", ({ streamId: updatedStreamId }) => {
      if (updatedStreamId === streamId) {
        setMetrics((prev) => ({
          ...prev,
          totalMessages: prev.totalMessages + 1,
        }));
      }
    });

    return () => {
      socket.off("viewerCountUpdate");
      socket.off("newMessage");
    };
  }, [streamId]);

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
      {/* Header */}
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
            Live Stream Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Real-time Metrics
          </Typography>
        </Box>
        <IconButton size="small">
          <MoreVertOutlined fontSize="small" />
        </IconButton>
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
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <VisibilityOutlined
                color="primary"
                fontSize="small"
                sx={{ mr: 1 }}
              />
              <Typography variant="body2" color="text.secondary">
                Current Viewers
              </Typography>
            </Box>
            <Typography variant="h6" fontWeight={600}>
              {formatNumber(metrics.totalViews)}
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
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <MonetizationOnOutlined
                color="secondary"
                fontSize="small"
                sx={{ mr: 1 }}
              />
              <Typography variant="body2" color="text.secondary">
                Total Messages
              </Typography>
            </Box>
            <Typography variant="h6" fontWeight={600}>
              {formatNumber(metrics.totalMessages)}
            </Typography>
          </Box>
        </motion.div>
      </Box>
    </Card>
  );
};

export default LineChart;
