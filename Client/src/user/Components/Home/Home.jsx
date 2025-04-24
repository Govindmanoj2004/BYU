import { Box, CircularProgress, Typography } from "@mui/material";
import React, { useState, useEffect } from "react";
import Styles from "./Home.module.css";
import VideoBox from "../VideoBox/videoBox";
import { motion } from "framer-motion";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Home = ({ isSidebarExpanded }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const uid = sessionStorage.getItem("uid");

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/videos/${uid}`);
        setVideos(res.data.videos);
      } catch (error) {
        console.error("Error fetching videos:", error);
        setError("Failed to load videos");
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [uid]);

  const handleNavigate = (videoId) => {
    navigate(`/user/play/${videoId}`);
  };

  if (loading) {
    return (
      <Box className={Styles.loadingContainer}>
        <CircularProgress />
        <Typography variant="body1" mt={2}>
          Loading videos...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box className={Styles.errorContainer}>
        <Typography variant="h6" color="error">
          {error}
        </Typography>
      </Box>
    );
  }

  if (videos.length === 0) {
    return (
      <Box className={Styles.emptyContainer}>
        <Typography variant="h6">No videos found</Typography>
      </Box>
    );
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <Box
      className={`${Styles.contentArea} ${
        isSidebarExpanded ? Styles.sidebarExpanded : ""
      }`}
    >
      <Box className={Styles.videoGrid}>
        {videos.map((video, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleNavigate(video._id)}
          >
            <VideoBox video={video} />
          </motion.div>
        ))}
      </Box>
    </Box>
  );
};

export default Home;
