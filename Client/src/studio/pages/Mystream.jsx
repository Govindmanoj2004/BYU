import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  TextField,
  IconButton,
} from "@mui/material";
import {
  Info,
  Videocam,
  Key,
  CopyAll,
  AddPhotoAlternate,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import Chart from "../Components/Charts/LineChart";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import axios from "axios";
import VideoPlayer from "../Components/VideoPlayer/VideoPlayer";

const data = [
  { time: "10:00", viewers: 50 },
  { time: "10:15", viewers: 75 },
  { time: "10:30", viewers: 120 },
  { time: "10:45", viewers: 200 },
  { time: "11:00", viewers: 250 },
];

const Mystream = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const tags = ["Gaming", "Live", "Esports"];
  const [hasStreamKey, setHasStreamKey] = useState(false);
  const [streamKey, setStreamKey] = useState("");
  const [isStreamActive, setIsStreamActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [liveStreamId, setliveStreamId] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // 1. First fetch the stream key
        const studioId = sessionStorage.getItem("sid");
        if (!studioId) {
          setLoading(false);
          return;
        }

        const keyResponse = await axios.get(
          `http://localhost:5000/api/stream-key/${studioId}`
        );

        if (keyResponse.data?.key) {
          setStreamKey(keyResponse.data.key);
          setHasStreamKey(true);

          // 2. Then use that key to fetch the live stream ID
          const streamResponse = await axios.get(
            `http://localhost:5000/livestream/by-stream-key/${keyResponse.data.key}`
          );

          if (streamResponse.data?.livestreamId) {
            setliveStreamId(streamResponse.data.livestreamId);
            console.log("LiveStream ID:", streamResponse.data.livestreamId);
          }
        }
      } catch (error) {
        console.error("Error in fetch operations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const generateStreamKey = () => {
    const key = [...Array(32)]
      .map(() => Math.floor(Math.random() * 16).toString(16))
      .join("")
      .toUpperCase();
    setStreamKey(key);
    setHasStreamKey(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(streamKey);
  };

  const startStream = () => {
    setIsStreamActive(true);
    saveStreamKey();
  };

  const saveStreamKey = async () => {
    try {
      const response = await axios.post("http://localhost:5000/streamKeySave", {
        studioId: sessionStorage.getItem("sid"),
        key: streamKey,
      });
      console.log("Saved Stream Key:", response.data);
    } catch (error) {
      console.error("Error saving stream key:", error);
    }
  };

  const cardStyles = {
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
    backgroundColor: "#ffffff",
    border: "1px solid rgba(0, 0, 0, 0.08)",
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "calc(100vh - 120px)",
          width: "100vw",
          p: 3,
        }}
      >
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  // Stream Key Generation View
  if (!hasStreamKey) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "calc(100vh - 120px)",
          width: "100vw",
          p: 3,
          pb: 20,
        }}
      >
        <Card
          sx={{
            ...cardStyles,
            p: 4,
            maxWidth: 500,
            width: "100%",
            textAlign: "center",
            margin: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Videocam sx={{ fontSize: 64, color: "primary.main", mb: 2 }} />
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
            Set Up Your Stream
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Generate a stream key to start your live broadcast. Keep this key
            secure.
          </Typography>

          <Button
            variant="contained"
            size="large"
            startIcon={<Key />}
            onClick={generateStreamKey}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              px: 4,
              py: 1.5,
              mb: 3,
              width: "100%",
              maxWidth: "300px",
            }}
          >
            Generate Stream Key
          </Button>

          {streamKey && (
            <Box
              sx={{
                width: "100%",
                mt: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Your Stream Key:
              </Typography>
              <Box
                sx={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  p: 2,
                  backgroundColor: "rgba(0, 0, 0, 0.02)",
                  borderRadius: "8px",
                  border: "1px solid rgba(0, 0, 0, 0.1)",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "monospace",
                    wordBreak: "break-all",
                  }}
                >
                  {streamKey}
                </Typography>
                <Button
                  size="small"
                  startIcon={<CopyAll />}
                  onClick={copyToClipboard}
                  sx={{ minWidth: 0, ml: "auto" }}
                >
                  Copy
                </Button>
              </Box>
              <Button
                variant="contained"
                color="success"
                fullWidth
                sx={{
                  mt: 3,
                  py: 1.5,
                  borderRadius: "8px",
                  maxWidth: "300px",
                }}
                onClick={startStream}
              >
                Start Streaming
              </Button>
            </Box>
          )}
        </Card>
      </Box>
    );
  }

  // Ready to Stream View
  if (!isStreamActive) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "calc(100vh - 60px)",
          width: "100vw",
          p: 3,
          pb: 10,
          backgroundColor: "#f9f9f9",
        }}
      >
        <Card
          sx={{
            ...cardStyles,
            p: 4,
            maxWidth: 500,
            width: "100%",
            textAlign: "center",
            margin: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Videocam sx={{ fontSize: 64, color: "primary.main", mb: 2 }} />
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
            Ready to Go Live
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Configure your streaming software with the provided key and start
            your broadcast.
          </Typography>

          <Box
            sx={{
              width: "100%",
              mt: 3,
              mb: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Stream Key:
            </Typography>
            <Box
              sx={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 1,
                p: 2,
                backgroundColor: "rgba(0, 0, 0, 0.02)",
                borderRadius: "8px",
                border: "1px solid rgba(0, 0, 0, 0.1)",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "monospace",
                  wordBreak: "break-all",
                }}
              >
                {streamKey}
              </Typography>
              <Button
                size="small"
                startIcon={<CopyAll />}
                onClick={copyToClipboard}
                sx={{ minWidth: 0, ml: "auto" }}
              >
                Copy
              </Button>
            </Box>
          </Box>

          <Button
            variant="contained"
            color="success"
            size="large"
            fullWidth
            onClick={startStream}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              py: 1.5,
              maxWidth: "300px",
            }}
          >
            Start Streaming
          </Button>
        </Card>
      </Box>
    );
  }

  // Live Stream Dashboard View - Compact Layout
  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 60px)",
        width: "100vw",
        p: 3,
        pb: 10,
        backgroundColor: "#f9f9f9",
        display: "flex",
        flexDirection: isSmallScreen ? "column" : "row",
        gap: 3,
      }}
    >
      {/* Main Content Area */}
      <Box
        sx={{
          flex: 3,
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        {/* Video Player and Stream Details */}
        <Box
          sx={{
            display: "flex",
            flexDirection: isSmallScreen ? "column" : "row",
            gap: 3,
          }}
        >
          {/* Video Player - Compact Size */}
          <Card sx={{ ...cardStyles, flex: 2 }}>
            <CardContent sx={{ height: "100%", p: 0 }}>
              <motion.div
                style={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: "#000",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {/* <iframe
                  width="100%"
                  height={isSmallScreen ? "250px" : "300px"}
                  src="https://www.youtube.com/embed/YOUR_LIVE_STREAM_ID"
                  title="YouTube Live Stream"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe> */}
                <VideoPlayer streamKey={streamKey} streamId={liveStreamId} />
              </motion.div>
            </CardContent>
          </Card>

          {/* Stream Details - Right Side */}
          <Card
            sx={{
              flex: 1,
              boxShadow: "none",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 3,
                }}
              >
                <Typography variant="subtitle1" fontWeight={500}>
                  Stream Info
                </Typography>
                <IconButton size="small" sx={{ color: "text.secondary" }}>
                  <Info fontSize="small" />
                </IconButton>
              </Box>

              <TextField
                label="Title"
                variant="outlined"
                fullWidth
                size="small"
                defaultValue="My Awesome Stream"
                sx={{ mb: 3 }}
              />

              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  flexWrap: "wrap",
                  mb: 3,
                }}
              >
                {tags.map((tag, index) => (
                  <Chip
                    key={index}
                    label={tag}
                    size="small"
                    variant="outlined"
                    sx={{ borderRadius: 1 }}
                  />
                ))}
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  Stream Key:
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    p: 1.5,
                    backgroundColor: "action.hover",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "monospace",
                      fontSize: "0.75rem",
                      color: "text.secondary",
                      flex: 1,
                    }}
                  >
                    {streamKey.substring(0, 12)}...
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={copyToClipboard}
                    sx={{ color: "text.secondary" }}
                  >
                    <CopyAll fontSize="small" />
                  </IconButton>
                </Box>
              </Box>

              <Button
                variant="outlined"
                fullWidth
                size="medium"
                startIcon={<AddPhotoAlternate />}
                sx={{
                  borderRadius: 1,
                  py: 1,
                  textTransform: "none",
                }}
              >
                Add Thumbnail
              </Button>
            </CardContent>
          </Card>
        </Box>

        {/* Analytics Chart */}
        <Card>
          <Chart data={data} height={200} />
        </Card>
      </Box>

      {/* Live Chat - Minimal Design */}
      <Card
        sx={{
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
          borderRadius: "12px",
          border: "1px solid rgba(0, 0, 0, 0.06)",
          overflow: "hidden",
          flex: 1,
        }}
      >
        <CardContent
          sx={{
            p: 0,
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Box
              sx={{
                p: 2.5,
                borderBottom: "1px solid rgba(0, 0, 0, 0.06)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  fontSize: "1.1rem",
                  color: "#1a1a1a",
                }}
              >
                Live Chat
              </Typography>
            </Box>
          </motion.div>

          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              p: 1.5,
              backgroundColor: "rgba(249, 250, 251, 0.8)",
            }}
          >
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.07,
                  },
                },
              }}
            >
              {[
                "Welcome to the stream!",
                "User1: Hello everyone!",
                "User2: How's it going?",
                "User3: Great content!",
                "User4: When did you start streaming?",
                "User5: This is awesome!",
              ].map((msg, i) => (
                <motion.div
                  key={i}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      mb: 1.5,
                      p: 1.5,
                      borderRadius: "8px",
                      backgroundColor:
                        i % 2 === 0
                          ? "rgba(255, 255, 255, 0.9)"
                          : "rgba(240, 242, 245, 0.9)",
                      boxShadow:
                        i % 2 === 0 ? "none" : "0 1px 3px rgba(0, 0, 0, 0.02)",
                      fontSize: "0.9rem",
                      lineHeight: 1.5,
                    }}
                  >
                    {msg}
                  </Typography>
                </motion.div>
              ))}
            </motion.div>
          </Box>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Box
              sx={{
                p: 2,
                borderTop: "1px solid rgba(0, 0, 0, 0.06)",
                backgroundColor: "white",
              }}
            >
              <TextField
                placeholder="Send a message..."
                variant="outlined"
                fullWidth
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "24px",
                    backgroundColor: "rgba(249, 250, 251, 0.8)",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      backgroundColor: "rgba(246, 248, 250, 0.95)",
                    },
                    "&.Mui-focused": {
                      boxShadow: "0 0 0 2px rgba(66, 133, 244, 0.15)",
                    },
                  },
                  "& .MuiOutlinedInput-input": {
                    padding: "10px 16px",
                  },
                }}
                InputProps={{
                  endAdornment: (
                    <motion.div whileTap={{ scale: 0.95 }}>
                      <IconButton
                        size="small"
                        sx={{
                          color: "primary.main",
                          mr: 0.5,
                        }}
                      >
                        {/* <SendIcon fontSize="small" /> */}
                      </IconButton>
                    </motion.div>
                  ),
                }}
              />
            </Box>
          </motion.div>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Mystream;
