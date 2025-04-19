// src/Components/VideoPlayer/VideoPlayer.jsx
import React, { useEffect, useRef, useState } from "react";
import flvjs from "flv.js";
import { Box } from "@mui/material";
import io from "socket.io-client";
import "./VideoPlayer.css"; // Optional for custom styles

const socket = io("http://localhost:5000"); // Adjust to your backend URL

const VideoPlayer = ({ streamKey, streamId }) => {
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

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

    player
      .play()
      .then(() => {
        setIsLive(true);
        setIsPlaying(true);
        // Join the live stream room but don't update UI with viewer count
        socket.emit("joinLiveStream", { streamId });
      })
      .catch((err) => {
        console.error("Failed to play:", err);
        setError("Failed to connect to stream");
      });

    playerRef.current = player;

    return () => {
      socket.emit("leaveLiveStream", { streamId });
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [streamKey, streamId]);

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
            {error}
          </Box>
        </Box>
      ) : (
        <video
          ref={videoRef}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
          playsInline
        />
      )}
    </Box>
  );
};

export default VideoPlayer;
