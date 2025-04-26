import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Fade,
  Card,
  Chip,
  Container,
  Divider,
  Avatar,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import CommentIcon from "@mui/icons-material/Comment";
import { alpha } from "@mui/material/styles";

const GraphPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const studioId = sessionStorage.getItem("sid");
  const API_BASE_URL = "http://localhost:5000";

  // Fetch videos when component mounts
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/StudioallVideos`, {
          params: { studioId },
        });
        setVideos(response.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch videos");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [studioId]);

  // Handle delete confirmation dialog
  const handleDeleteClick = (video) => {
    setSelectedVideo(video);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedVideo(null);
  };

  // Handle video deletion
  const handleDeleteConfirm = async () => {
    if (!selectedVideo) return;

    try {
      await axios.delete(`${API_BASE_URL}/video/${selectedVideo._id}`, {
        params: { studioId },
      });
      setVideos(videos.filter((video) => video._id !== selectedVideo._id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete video");
      console.error(err);
    } finally {
      handleCloseDialog();
    }
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: 2,
          overflow: "hidden",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Box
          sx={{
            p: { xs: 2, sm: 3 },
            display: "flex",
            alignItems: "center",
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
          }}
        >
          <VideoLibraryIcon
            sx={{
              mr: 2,
              color: "primary.main",
            }}
          />
          <Typography
            variant="h5"
            component="h1"
            fontWeight="medium"
            color="primary.main"
          >
            My Videos
          </Typography>
        </Box>

        <Divider />

        {error && (
          <Box sx={{ p: 2 }}>
            <Alert
              severity="error"
              variant="outlined"
              sx={{
                borderRadius: 1,
              }}
            >
              {error}
            </Alert>
          </Box>
        )}

        <Box sx={{ p: { xs: 1, sm: 2 } }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress size={40} thickness={4} />
            </Box>
          ) : videos.length === 0 ? (
            <Box
              sx={{
                py: 8,
                textAlign: "center",
                bgcolor: (theme) =>
                  alpha(theme.palette.background.default, 0.5),
                borderRadius: 1,
              }}
            >
              <Typography variant="body1" color="text.secondary">
                No videos found for this studio
              </Typography>
            </Box>
          ) : (
            <Fade in={!loading}>
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  borderRadius: 1,
                  overflow: "hidden",
                }}
              >
                <Table sx={{ minWidth: 650 }} aria-label="videos table">
                  <TableHead>
                    <TableRow
                      sx={{
                        bgcolor: (theme) =>
                          alpha(theme.palette.background.default, 0.7),
                      }}
                    >
                      <TableCell sx={{ fontWeight: "medium" }}>Video</TableCell>
                      <TableCell sx={{ fontWeight: "medium" }}>Title</TableCell>
                      <TableCell sx={{ fontWeight: "medium" }}>Stats</TableCell>
                      <TableCell sx={{ fontWeight: "medium" }}>
                        Created
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: "medium" }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {videos.map((video) => (
                      <TableRow
                        key={video._id}
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                          "&:hover": {
                            bgcolor: (theme) =>
                              alpha(theme.palette.primary.main, 0.04),
                          },
                          transition: "background-color 0.2s ease",
                        }}
                      >
                        <TableCell sx={{ py: 1.5 }}>
                          <Avatar
                            variant="rounded"
                            src={video.videoThumbnail}
                            alt={video.videoTitle}
                            sx={{ width: 80, height: 60 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {video.videoTitle}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                              mt: 0.5,
                            }}
                          >
                            {video.videoDescription}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <ThumbUpIcon
                              fontSize="small"
                              sx={{ mr: 1, color: "text.secondary" }}
                            />
                            <Typography variant="body2" sx={{ mr: 2 }}>
                              {video.videoLike}
                            </Typography>
                            <CommentIcon
                              fontSize="small"
                              sx={{ mr: 1, color: "text.secondary" }}
                            />
                            <Typography variant="body2">
                              {video.videoComment}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {formatDate(video.createdAt)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box
                            sx={{ display: "flex", justifyContent: "flex-end" }}
                          >
                            <IconButton
                              aria-label="view"
                              color="primary"
                              size="small"
                              sx={{
                                "&:hover": {
                                  bgcolor: (theme) =>
                                    alpha(theme.palette.primary.main, 0.1),
                                },
                              }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              aria-label="delete"
                              onClick={() => handleDeleteClick(video)}
                              color="error"
                              size="small"
                              sx={{
                                "&:hover": {
                                  bgcolor: (theme) =>
                                    alpha(theme.palette.error.main, 0.1),
                                },
                                ml: 1,
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Fade>
          )}
        </Box>
      </Card>

      {/* Delete confirmation dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        PaperProps={{
          elevation: 2,
          sx: { borderRadius: 2 },
        }}
      >
        <DialogTitle id="alert-dialog-title" sx={{ pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <DeleteIcon color="error" sx={{ mr: 1.5 }} />
            <Typography variant="h6">Delete Video</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete the video{" "}
            <strong>{selectedVideo?.videoTitle}</strong>? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleCloseDialog}
            variant="outlined"
            sx={{ borderRadius: 1.5 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            sx={{ borderRadius: 1.5 }}
            disableElevation
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default GraphPage;
