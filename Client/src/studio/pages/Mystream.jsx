import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  CircularProgress,
  IconButton,
} from "@mui/material";
import { Videocam, Key, CopyAll } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import axios from "axios";
import VideoPlayer from "../Components/VideoPlayer/VideoPlayer";
import LiveChat from "../Components/Livechat/Livechat";
import Chart from "../Components/Charts/LineChart";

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
  const [hasStreamKey, setHasStreamKey] = useState(false);
  const [streamKey, setStreamKey] = useState("");
  const [isStreamActive, setIsStreamActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [liveStreamId, setliveStreamId] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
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

          const streamResponse = await axios.get(
            `http://localhost:5000/livestream/by-stream-key/${keyResponse.data.key}`
          );

          if (streamResponse.data?.livestreamId) {
            setliveStreamId(streamResponse.data.livestreamId);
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
      await axios.post("http://localhost:5000/streamKeySave", {
        studioId: sessionStorage.getItem("sid"),
        key: streamKey,
      });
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
          width: "100%",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!hasStreamKey) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "calc(100vh - 120px)",
          width: "100%",
          p: 3,
        }}
      >
        <Card
          sx={{
            ...cardStyles,
            p: 4,
            maxWidth: 500,
            width: "100%",
            textAlign: "center",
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
            <Box sx={{ width: "100%", mt: 3 }}>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Your Stream Key:
              </Typography>
              <Box
                sx={{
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
                  sx={{ fontFamily: "monospace", wordBreak: "break-all" }}
                >
                  {streamKey}
                </Typography>
                <IconButton onClick={copyToClipboard} size="small">
                  <CopyAll fontSize="small" />
                </IconButton>
              </Box>
              <Button
                variant="contained"
                color="success"
                fullWidth
                sx={{ mt: 3, py: 1.5, borderRadius: "8px" }}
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

  if (!isStreamActive) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "calc(100vh - 120px)",
          width: "100%",
          p: 3,
        }}
      >
        <Card
          sx={{
            ...cardStyles,
            p: 4,
            maxWidth: 500,
            width: "100%",
            textAlign: "center",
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

          <Box sx={{ width: "100%", mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Stream Key:
            </Typography>
            <Box
              sx={{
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
                sx={{ fontFamily: "monospace", wordBreak: "break-all" }}
              >
                {streamKey}
              </Typography>
              <IconButton onClick={copyToClipboard} size="small">
                <CopyAll fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          <Button
            variant="contained"
            color="success"
            size="large"
            fullWidth
            onClick={startStream}
            sx={{ py: 1.5, borderRadius: "8px" }}
          >
            Start Streaming
          </Button>
        </Card>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: isSmallScreen ? "column" : "row",
        gap: 3,
        width: "100%",
        p: 3,
        minHeight: "calc(100vh - 120px)",
      }}
    >
      {/* Main Content */}
      <Box sx={{ flex: 3, display: "flex", flexDirection: "column", gap: 3 }}>
        <Card sx={cardStyles}>
          <CardContent sx={{ p: 0 }}>
            <Box
              sx={{
                width: "100%",
                height: isSmallScreen ? "250px" : "400px",
                backgroundColor: "#000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <VideoPlayer streamKey={streamKey} streamId={liveStreamId} />
            </Box>
          </CardContent>
        </Card>

        <Card sx={cardStyles}>
          <CardContent>
            <Chart data={data} height={200} streamId={liveStreamId} />
          </CardContent>
        </Card>
      </Box>

      {/* Chat Sidebar */}
      <Box
        sx={{
          flex: 1,
          minWidth: isSmallScreen ? "100%" : "350px",
          maxWidth: isSmallScreen ? "100%" : "400px",
        }}
      >
        <LiveChat streamId={liveStreamId} />
      </Box>
    </Box>
  );
};

export default Mystream;
