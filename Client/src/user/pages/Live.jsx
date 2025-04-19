import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import VideoPlayer from "../Components/VideoPlayer/VideoPlayer";
import { Box, Typography, Container } from "@mui/material";
import LiveChat from "../Components/Livechat/Livechat";

const Live = () => {
  const { streamId } = useParams();

  const uid = sessionStorage.getItem("uid");
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStream = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/liveStream/${streamId}`
        );
        console.log(response.data);
        setStream(response.data.liveStream);
      } catch (err) {
        console.error("Error fetching stream:", err);
        setError("Failed to load live stream");
      }
    };

    if (streamId) {
      fetchStream();
    }
  }, [streamId]);

  if (error) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" color="error">
            {error}
          </Typography>
        </Box>
      </Container>
    );
  }

  if (!stream) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography>Loading...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" disableGutters>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
          p: { xs: 1, sm: 2, md: 3 },
        }}
      >
        {/* Main content area with video */}
        <Box
          sx={{
            flex: "1 1 70%",
            minWidth: 0, // Prevents flex items from overflowing
          }}
        >
          <Typography variant="h5" gutterBottom>
            {stream.title}
          </Typography>
          <VideoPlayer streamKey={stream.streamKey} streamId={stream._id} />
          {stream.studioId?.studioName && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Streamed by: {stream.studioId.studioName}
            </Typography>
          )}
        </Box>

        {/* Chat sidebar */}
        <Box
          sx={{
            flex: "1 1 30%",
            minWidth: { xs: "100%", md: "300px" },
            maxWidth: { md: "400px" },
          }}
        >
          <LiveChat streamId={streamId} />
        </Box>
      </Box>
    </Container>
  );
};

export default Live;
