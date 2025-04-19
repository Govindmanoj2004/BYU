import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Chip,
  Skeleton,
  IconButton,
  Button,
  Avatar,
  Tooltip,
  useMediaQuery,
  useTheme,
  Divider,
  Stack,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import io from "socket.io-client";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LiveTvIcon from "@mui/icons-material/LiveTv";
import RefreshIcon from "@mui/icons-material/Refresh";
import VideocamIcon from "@mui/icons-material/Videocam";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import SortIcon from "@mui/icons-material/Sort";
import FilterListIcon from "@mui/icons-material/FilterList";

const socket = io("http://localhost:5000");

const LiveStreams = () => {
  const [liveStreams, setLiveStreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newStreamCount, setNewStreamCount] = useState(0);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));

  const getRandomStreamImage = (id) => {
    const categories = ["gaming", "music", "coding", "art", "talk", "podcast"];
    const randomCategory =
      categories[Math.floor(Math.random() * categories.length)];
    return `https://source.unsplash.com/random/800x450?${randomCategory}&sig=${id}`;
  };

  const fetchLiveStreams = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:5000/liveStreams");
      setLiveStreams(response.data.liveStreams);
      setNewStreamCount(0);
    } catch (error) {
      console.error("Error fetching live streams:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveStreams();

    socket.on("liveStreamStarted", (stream) => {
      setNewStreamCount((prev) => prev + 1);
    });

    return () => {
      socket.off("liveStreamStarted");
    };
  }, []);

  const handleStreamClick = (streamId) => {
    navigate(`/user/live/${streamId}`);
  };

  const handleRefresh = () => {
    fetchLiveStreams();
  };

  const SkeletonLoader = () => (
    <Grid container spacing={3}>
      {[...Array(isMobile ? 2 : isTablet ? 4 : 6)].map((_, index) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              borderRadius: 2,
              overflow: "hidden",
              bgcolor: "background.paper",
              boxShadow: theme.shadows[1],
            }}
          >
            <Skeleton
              variant="rectangular"
              height={160}
              animation="wave"
              sx={{ bgcolor: "grey.100" }}
            />
            <CardContent>
              <Skeleton variant="text" width="80%" height={24} />
              <Box display="flex" alignItems="center" mt={1}>
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="text" width={100} sx={{ ml: 1 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const EmptyState = () => (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="60vh"
      textAlign="center"
      px={2}
    >
      <Box
        sx={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "primary.light",
          mb: 3,
          color: "primary.main",
        }}
      >
        <LiveTvIcon sx={{ fontSize: 60 }} />
      </Box>
      <Typography variant="h5" fontWeight={600} mb={1.5}>
        No live streams available
      </Typography>
      <Typography
        variant="body1"
        color="text.secondary"
        mb={4}
        maxWidth="400px"
      >
        When streams go live, they'll appear here. Be the first to start
        streaming!
      </Typography>
      {/* <Button
        variant="contained"
        startIcon={<VideocamIcon />}
        onClick={handleStartStream}
        sx={{
          borderRadius: 2,
          px: 4,
          py: 1.5,
          fontWeight: 600,
        }}
      >
        Start Streaming
      </Button> */}
    </Box>
  );

  return (
    <Container maxWidth="xl" sx={{ py: isMobile ? 3 : 5 }}>
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={4}
      >
        <Stack direction="row" alignItems="center" spacing={2}>
          <LiveTvIcon sx={{ fontSize: 32, color: "primary.main" }} />
          <Typography variant="h4" component="h1" fontWeight={700}>
            Live Streams
          </Typography>
          {newStreamCount > 0 && (
            <Chip
              label={`${newStreamCount} new`}
              color="primary"
              size="small"
              sx={{ fontWeight: 600 }}
            />
          )}
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          <Tooltip title="Refresh">
            <IconButton
              onClick={handleRefresh}
              size="small"
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                bgcolor: "background.paper",
              }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      <Divider sx={{ mb: 4 }} />

      {/* Content */}
      {loading ? (
        <SkeletonLoader />
      ) : liveStreams.length === 0 ? (
        <EmptyState />
      ) : (
        <Grid container spacing={3}>
          {liveStreams.map((stream) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={stream._id}>
              <Card
                onClick={() => handleStreamClick(stream._id)}
                elevation={0}
                sx={{
                  cursor: "pointer",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  borderRadius: 2,
                  overflow: "hidden",
                  bgcolor: "background.paper",
                  boxShadow: theme.shadows[1],
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: theme.shadows[4],
                  },
                }}
              >
                <Box
                  sx={{
                    position: "relative",
                    pt: "56.25%" /* 16:9 aspect ratio */,
                  }}
                >
                  <CardMedia
                    component="img"
                    image={stream.thumbnail || getRandomStreamImage(stream._id)}
                    alt={stream.title}
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      display: "flex",
                      alignItems: "center",
                      bgcolor: "error.main",
                      color: "common.white",
                      borderRadius: 4,
                      px: 1.5,
                      py: 0.5,
                      zIndex: 1,
                    }}
                  >
                    <FiberManualRecordIcon
                      sx={{
                        fontSize: 12,
                        mr: 0.5,
                        animation: "pulse 1.5s infinite",
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.7rem",
                      }}
                    >
                      LIVE NOW
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      position: "absolute",
                      top: 12,
                      right: 12,
                      display: "flex",
                      alignItems: "center",
                      bgcolor: "rgba(0, 0, 0, 0.7)",
                      color: "common.white",
                      borderRadius: 4,
                      px: 1,
                      py: 0.5,
                      zIndex: 1,
                    }}
                  >
                    <VisibilityIcon sx={{ fontSize: 14, mr: 0.5 }} />
                    <Typography variant="caption" fontWeight={500}>
                      {stream.viewers?.toLocaleString() || 0}
                    </Typography>
                  </Box>
                </Box>

                <CardContent sx={{ flexGrow: 1, p: 2 }}>
                  <Typography
                    variant="subtitle1"
                    component="h3"
                    fontWeight={600}
                    sx={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      mb: 1,
                    }}
                  >
                    {stream.title}
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      mt: 1,
                    }}
                  >
                    <Avatar
                      src={`https://i.pravatar.cc/150?u=${stream._id}`}
                      sx={{ width: 24, height: 24 }}
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      fontWeight={500}
                      noWrap
                      sx={{ ml: 1 }}
                    >
                      {stream.studioId?.studioName || "Unknown Studio"}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Mobile Go Live button */}
      {/* {isMobile && (
        <Box
          sx={{
            position: "fixed",
            bottom: 20,
            right: 20,
            zIndex: 1000,
          }}
        >
          <Button
            variant="contained"
            color="primary"
            onClick={handleStartStream}
            startIcon={<VideocamIcon />}
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.5,
              fontWeight: 600,
              boxShadow: theme.shadows[6],
            }}
          >
            Go Live
          </Button>
        </Box>
      )} */}
    </Container>
  );
};

export default LiveStreams;
