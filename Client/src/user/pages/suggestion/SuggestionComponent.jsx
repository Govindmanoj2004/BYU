"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Box,
  Typography,
  CardMedia,
  Stack,
  Skeleton,
  useTheme,
  Avatar,
  Card,
  Chip,
  Divider,
  CircularProgress,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

// Motion components
const MotionBox = motion(Box);
const MotionCardMedia = motion(CardMedia);
const MotionCard = motion(Card);

// Framer Motion variants for coordinated animations
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05, // Faster staggering
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 }, // Reduced y offset
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 400, // Increased stiffness for faster movement
      damping: 22, // Slightly reduced damping
      mass: 0.8, // Added lower mass for faster response
    },
  },
};

const imageVariants = {
  hover: {
    scale: 1.04, // Slightly reduced scale for subtlety
    transition: {
      duration: 0.15, // Much faster transition
      ease: "easeOut",
    },
  },
};

const SuggestionComponent = ({ videoId }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const theme = useTheme();

  useEffect(() => {
    const fetchRelatedVideos = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `http://localhost:5000/relatedVideos/${videoId}`
        );
        setVideos(res.data.videos);
      } catch (error) {
        console.error("Error fetching related videos:", error);
        setError("Failed to load suggestions");
      } finally {
        setTimeout(() => setLoading(false), 100); // Reduced delay
      }
    };

    fetchRelatedVideos();
  }, [videoId]);

  const formatDuration = (seconds) => {
    if (!seconds) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${
      remainingSeconds < 10 ? "0" + remainingSeconds : remainingSeconds
    }`;
  };

  const getTimeAgo = () => {
    // Simulated random upload time for demo
    const times = ["2 hours ago", "1 day ago", "1 week ago", "3 months ago"];
    return times[Math.floor(Math.random() * times.length)];
  };

  const renderSkeletons = () => (
    <MotionBox
      component={motion.div}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <Stack spacing={2}>
        {[...Array(4)].map((_, index) => (
          <MotionCard
            key={index}
            variants={itemVariants}
            elevation={0}
            sx={{
              display: "flex",
              gap: 2,
              p: 1.5,
              bgcolor:
                theme.palette.mode === "dark"
                  ? "rgba(255,255,255,0.03)"
                  : "rgba(0,0,0,0.02)",
              borderRadius: 2,
            }}
          >
            <Skeleton
              variant="rectangular"
              width={160}
              height={90}
              sx={{ borderRadius: 1.5 }}
            />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="85%" height={24} />
              <Skeleton
                variant="text"
                width="60%"
                height={18}
                sx={{ mt: 0.5 }}
              />
              <Box
                sx={{ display: "flex", alignItems: "center", mt: 1, gap: 1 }}
              >
                <Skeleton variant="circular" width={20} height={20} />
                <Skeleton variant="text" width={80} height={14} />
              </Box>
            </Box>
          </MotionCard>
        ))}
      </Stack>
    </MotionBox>
  );

  const renderVideoItem = (video) => {
    // Mock duration for demo purposes
    const duration = Math.floor(Math.random() * 600) + 60; // 1-10 minutes in seconds

    return (
      <Link
        to={`/user/play/${video._id}`}
        key={video._id}
        style={{ textDecoration: "none" }}
      >
        <MotionCard
          variants={itemVariants}
          whileHover={{
            y: -2, // Reduced movement for faster perception
            boxShadow: theme.shadows[2],
            transition: { duration: 0.15 }, // Fast transition
          }}
          sx={{
            display: "flex",
            gap: 2,
            mb: 2,
            color: "inherit",
            bgcolor:
              theme.palette.mode === "dark"
                ? "rgba(255,255,255,0.03)"
                : "rgba(0,0,0,0.02)",
            borderRadius: 2,
            overflow: "hidden",
            p: 1.5,
            border: `1px solid ${
              theme.palette.mode === "dark"
                ? "rgba(255,255,255,0.1)"
                : "rgba(0,0,0,0.06)"
            }`,
            transition: "all 0.15s ease", // Faster base transition
          }}
        >
          <Box sx={{ position: "relative", flexShrink: 0 }}>
            <MotionCardMedia
              component="img"
              variants={imageVariants}
              whileHover="hover"
              sx={{
                width: 160,
                height: 90,
                borderRadius: 1.5,
                backgroundColor:
                  theme.palette.mode === "dark"
                    ? theme.palette.grey[900]
                    : theme.palette.grey[100],
                objectFit: "cover",
              }}
              image={video.videoThumbnail}
              alt={video.videoTitle || "Video thumbnail"}
              loading="lazy"
            />
            {/* <Box
              sx={{
                position: "absolute",
                bottom: 6,
                right: 6,
                bgcolor: "rgba(0, 0, 0, 0.75)",
                color: "#fff",
                fontSize: "0.7rem",
                py: 0.3,
                px: 0.6,
                borderRadius: 0.8,
                fontWeight: 600,
                letterSpacing: "0.5px",
              }}
            >
              {formatDuration(duration)}
            </Box> */}
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              sx={{
                color:"black",
                mb: 0.7,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                lineHeight: 1.3,
                fontWeight: 600,
                fontSize: "0.95rem",
              }}
            >
              {video.videoTitle || "Untitled video"}
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 0.8,
              }}
            >
              <Avatar
                src={video.channelImage}
                sx={{
                  width: 22,
                  height: 22,
                  border: `1px solid ${
                    theme.palette.mode === "dark"
                      ? "rgba(255,255,255,0.2)"
                      : "rgba(0,0,0,0.1)"
                  }`,
                }}
              />
              <Typography
                variant="caption"
                sx={{
                  color: theme.palette.text.secondary,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  fontWeight: 500,
                  fontSize: "0.8rem",
                }}
              >
                {video.channelName || "Unknown channel"}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <FavoriteBorderIcon
                  sx={{ fontSize: 14, color: theme.palette.text.secondary }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    color: theme.palette.text.secondary,
                  }}
                >
                  {video.videoLike}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <AccessTimeIcon
                  sx={{ fontSize: 14, color: theme.palette.text.secondary }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    color: theme.palette.text.secondary,
                  }}
                >
                  {getTimeAgo()}
                </Typography>
              </Box>
            </Box>
          </Box>
        </MotionCard>
      </Link>
    );
  };

  return (
    <MotionBox
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }} // Faster initial transition
      sx={{
        width: "100%",
        p: { xs: 2, sm: 3 },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Typography
          component={motion.h2}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }} // Faster transition
          variant="h6"
          sx={{
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          Suggested Videos
          <Chip
            label={videos.length || "0"}
            size="small"
            sx={{
              height: 20,
              fontSize: "0.7rem",
              fontWeight: 600,
              bgcolor: theme.palette.primary.main,
              color: "#fff",
            }}
          />
        </Typography>
      </Box>

      <Divider sx={{ mb: 3, opacity: 0.6 }} />

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }} // Faster transition
          >
            {renderSkeletons()}
          </motion.div>
        ) : error ? (
          <MotionCard
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} // Faster transition
            sx={{
              color: theme.palette.error.main,
              textAlign: "center",
              p: 3,
              borderRadius: 2,
              border: `1px solid ${theme.palette.error.light}`,
              bgcolor:
                theme.palette.mode === "dark"
                  ? "rgba(211, 47, 47, 0.1)"
                  : "rgba(211, 47, 47, 0.05)",
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
              <ErrorOutlineIcon
                sx={{ fontSize: 40, color: theme.palette.error.main }}
              />
            </Box>
            <Typography variant="body2" fontWeight={500}>
              {error}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                mt: 1,
                display: "block",
                color: theme.palette.text.secondary,
              }}
            >
              Please try refreshing the page
            </Typography>
          </MotionCard>
        ) : (
          <MotionBox
            key="content"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }} // Faster transition
          >
            {videos.length > 0 ? (
              <Stack spacing={0}>
                {videos.map((video) => renderVideoItem(video))}
              </Stack>
            ) : (
              <MotionCard
                variants={itemVariants}
                sx={{
                  color: theme.palette.text.secondary,
                  textAlign: "center",
                  p: 4,
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  bgcolor:
                    theme.palette.mode === "dark"
                      ? "rgba(255,255,255,0.03)"
                      : "rgba(0,0,0,0.02)",
                }}
              >
                <Typography variant="body1" fontWeight={500}>
                  No suggestions available
                </Typography>
                <Typography variant="caption" sx={{ mt: 1, display: "block" }}>
                  Try exploring other videos in the library
                </Typography>
              </MotionCard>
            )}
          </MotionBox>
        )}
      </AnimatePresence>
    </MotionBox>
  );
};

export default SuggestionComponent;
