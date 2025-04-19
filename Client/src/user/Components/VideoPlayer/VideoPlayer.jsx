// src/Components/VideoPlayer/VideoPlayer.jsx
import React, { useEffect, useRef, useState } from "react";
import flvjs from "flv.js";
import { Box, IconButton, Typography, Button } from "@mui/material";
import { PlayArrow, Pause, VolumeUp, VolumeOff, Fullscreen, FullscreenExit, Settings } from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import io from "socket.io-client";
import "./VideoPlayer.css"; // Optional for custom styles

const socket = io("http://localhost:5000"); // Adjust to your backend URL

const VideoPlayer = ({ streamKey, streamId }) => {
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const controlsTimeoutRef = useRef(null);

  useEffect(() => {
    if (!flvjs.isSupported()) {
      setError("Your browser doesn't support FLV playback");
      return;
    }

    if (!streamKey) {
      setError("No stream key provided");
      return;
    }

    const player = flvjs.createPlayer({
      type: "flv",
      url: `http://localhost:8000/live/${streamKey}.flv`,
      isLive: true,
    });

    player.attachMediaElement(videoRef.current);
    player.load();
    videoRef.current.muted = true;
    setIsMuted(true);

    player.play().then(() => {
      setIsLive(true);
      setIsPlaying(true);
      // Join the live stream room
      socket.emit("joinLiveStream", { streamId });
    }).catch((err) => {
      console.error("Failed to play:", err);
      setError("Failed to connect to stream");
    });

    // Listen for viewer count updates
    socket.on("viewerCountUpdate", ({ streamId: updatedStreamId, viewers }) => {
      if (updatedStreamId === streamId) {
        setViewerCount(viewers);
      }
    });

    playerRef.current = player;

    return () => {
      socket.emit("leaveLiveStream", { streamId });
      socket.off("viewerCountUpdate");
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [streamKey, streamId]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoRef.current.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const retryConnection = () => {
    setError(null);
    if (playerRef.current) {
      playerRef.current.unload();
      playerRef.current.load();
      playerRef.current.play().then(() => setIsPlaying(true));
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
  };

  return (
    <Box
      position="relative"
      width="100%"
      maxWidth="1280px"
      margin="0 auto"
      bgcolor="black"
      borderRadius={2}
      overflow="hidden"
      aspectRatio="16/9"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {error ? (
        <Box
          position="absolute"
          top={0}
          left={0}
          width="100%"
          height="100%"
          display="flex"
          justifyContent="center"
          alignItems="center"
          bgcolor="rgba(0, 0, 0, 0.8)"
          zIndex={30}
        >
          <Box textAlign="center" color="white" p={3} maxWidth="80%">
            <Typography variant="h4" gutterBottom>
              ❌
            </Typography>
            <Typography variant="body1" gutterBottom>
              {error}
            </Typography>
            <Button variant="contained" color="error" onClick={retryConnection}>
              Try Again
            </Button>
          </Box>
        </Box>
      ) : (
        <>
          <video
            ref={videoRef}
            style={{ width: "100%", height: "100%", objectFit: "contain", cursor: "pointer" }}
            onClick={togglePlay}
            playsInline
          />

          {isLive && (
            <Box position="absolute" top={12} right={12} display="flex" alignItems="center" gap={1} zIndex={10}>
              <Box bgcolor="red" color="white" fontSize="0.8rem" fontWeight="bold" px={1} borderRadius={1}>
                LIVE
              </Box>
              <Box bgcolor="rgba(0, 0, 0, 0.6)" color="white" fontSize="0.8rem" px={1} borderRadius={1}>
                👁️ {viewerCount}
              </Box>
            </Box>
          )}

          <AnimatePresence>
            {!isPlaying && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "rgba(0, 0, 0, 0.3)",
                  zIndex: 5,
                  cursor: "pointer",
                }}
                onClick={togglePlay}
              >
                <PlayArrow sx={{ fontSize: "5rem", color: "white", opacity: 0.8 }} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showControls && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: "linear-gradient(transparent, rgba(0, 0, 0, 0.7))",
                  padding: "10px 0",
                  zIndex: 20,
                }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center" px={2}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <IconButton onClick={togglePlay} color="inherit">
                      {isPlaying ? <Pause sx={{ color: "white" }} /> : <PlayArrow sx={{ color: "white" }} />}
                    </IconButton>
                    <IconButton onClick={toggleMute} color="inherit">
                      {isMuted ? <VolumeOff sx={{ color: "white" }} /> : <VolumeUp sx={{ color: "white" }} />}
                    </IconButton>
                    <Typography variant="body2" color="white">
                      LIVE
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    <IconButton color="inherit">
                      <Settings sx={{ color: "white" }} />
                    </IconButton>
                    <IconButton onClick={toggleFullscreen} color="inherit">
                      {isFullscreen ? <FullscreenExit sx={{ color: "white" }} /> : <Fullscreen sx={{ color: "white" }} />}
                    </IconButton>
                  </Box>
                </Box>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </Box>
  );
};

export default VideoPlayer;