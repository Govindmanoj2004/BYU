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
  Avatar,
  Container,
  Divider,
  Chip,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  PlayCircle as PlayIcon,
  ThumbUp as LikeIcon,
  Comment as CommentIcon,
  Theaters as StudioIcon,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";

const Videos = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);

  // Fetch all videos on component mount
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const response = await axios.get("http://localhost:5000/allVideos");
        setVideos(response.data);
      } catch (err) {
        setError("Failed to fetch videos");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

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
      await axios.delete(
        `http://localhost:5000/AdminDelete/${selectedVideo._id}`
      );
      setVideos(videos.filter((video) => video._id !== selectedVideo._id));
    } catch (err) {
      setError("Failed to delete video");
      console.error(err);
    } finally {
      handleCloseDialog();
    }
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
          <PlayIcon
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
            Video Management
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
              onClose={() => setError(null)}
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
                No videos found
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
                      <TableCell sx={{ fontWeight: "medium" }}>Title</TableCell>
                      <TableCell sx={{ fontWeight: "medium" }}>
                        Studio
                      </TableCell>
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
                        <TableCell>
                          <Box
                            sx={{ display: "flex", flexDirection: "column" }}
                          >
                            <Typography variant="subtitle2">
                              {video.videoTitle}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              noWrap
                              sx={{ maxWidth: 300 }}
                            >
                              {video.videoDescription}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            icon={<StudioIcon fontSize="small" />}
                            label={video.studioId?.studioName || "Unknown"}
                            size="small"
                            variant="outlined"
                            sx={{
                              color: "text.secondary",
                              borderColor: (theme) =>
                                alpha(theme.palette.text.secondary, 0.2),
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Chip
                              icon={<LikeIcon fontSize="small" />}
                              label={video.videoLike || 0}
                              size="small"
                              variant="outlined"
                              sx={{
                                color: "text.secondary",
                                borderColor: (theme) =>
                                  alpha(theme.palette.text.secondary, 0.2),
                              }}
                            />
                            <Chip
                              icon={<CommentIcon fontSize="small" />}
                              label={video.videoComment || 0}
                              size="small"
                              variant="outlined"
                              sx={{
                                color: "text.secondary",
                                borderColor: (theme) =>
                                  alpha(theme.palette.text.secondary, 0.2),
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(video.createdAt).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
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
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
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
            Are you sure you want to delete{" "}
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

export default Videos;
