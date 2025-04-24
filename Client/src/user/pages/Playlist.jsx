import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Grid,
  Paper,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Tooltip,
  Avatar,
  useTheme,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import {
  PlaylistPlay,
  Add,
  PlayCircleOutline,
  DeleteOutline,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

const Playlist = () => {
  const userId = sessionStorage.getItem("uid");
  const theme = useTheme();
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [openNewPlaylistDialog, setOpenNewPlaylistDialog] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState("");
  const [allVideos, setAllVideos] = useState([]); // For adding videos
  const [openAddVideoDialog, setOpenAddVideoDialog] = useState(false);
  const [selectedVideoToAdd, setSelectedVideoToAdd] = useState("");

  // Fetch playlists on component mount
  useEffect(() => {
    if (!userId) {
      setError("Please log in to view playlists");
      setPlaylists([]);
      return;
    }
    const fetchPlaylists = async () => {
      try {
        setError("");
        const response = await axios.get(`http://localhost:5000/playlist/${userId}`);
        const fetchedPlaylists = Array.isArray(response.data.playlists)
          ? response.data.playlists
          : [];
        setPlaylists(fetchedPlaylists);
        if (fetchedPlaylists.length > 0) {
          setSelectedPlaylist(fetchedPlaylists[0]);
        }
      } catch (error) {
        console.error("Error fetching playlists:", error);
        setError("Failed to fetch playlists. Please try again.");
        setPlaylists([]);
      }
    };
    fetchPlaylists();
  }, [userId]);

  // Fetch videos when a playlist is selected
  useEffect(() => {
    if (selectedPlaylist) {
      const fetchVideos = async () => {
        try {
          setError("");
          const response = await axios.get(
            `http://localhost:5000/playlistVideos/${selectedPlaylist._id}`
          );
          setVideos(response.data.videos || []);
        } catch (error) {
          console.error("Error fetching playlist videos:", error);
          setError("Failed to fetch videos. Please try again.");
          setVideos([]);
        }
      };
      fetchVideos();
    }
  }, [selectedPlaylist]);

  // Fetch all available videos for adding to playlists
  useEffect(() => {
    const fetchAllVideos = async () => {
      try {
        // Assuming an endpoint to fetch all videos exists
        const response = await axios.get("http://localhost:5000/videos");
        setAllVideos(response.data.videos || []);
      } catch (error) {
        console.error("Error fetching all videos:", error);
        setError("Failed to fetch available videos.");
      }
    };
    fetchAllVideos();
  }, []);

  const handleCreatePlaylist = async () => {
    if (newPlaylistName.trim()) {
      try {
        setError("");
        const response = await axios.post("http://localhost:5000/createPlaylist", {
          playlistName: newPlaylistName,
          userId,
        });
        const newPlaylist = {
          _id: response.data.playlist._id,
          playlistName: response.data.playlist.playlistName,
          userId,
          videoCount: 0,
          createdAt: response.data.playlist.createdAt,
        };
        setPlaylists([newPlaylist, ...playlists]);
        setSelectedPlaylist(newPlaylist);
        setOpenNewPlaylistDialog(false);
        setNewPlaylistName("");
      } catch (error) {
        console.error("Error creating playlist:", error);
        setError(error.response?.data?.message || "Failed to create playlist");
      }
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    try {
      setError("");
      await axios.delete(`http://localhost:5000/deletePlaylist/${playlistId}`);
      const updatedPlaylists = playlists.filter((p) => p._id !== playlistId);
      setPlaylists(updatedPlaylists);
      setSelectedPlaylist(updatedPlaylists[0] || null);
      setVideos([]);
    } catch (error) {
      console.error("Error deleting playlist:", error);
      setError("Failed to delete playlist");
    }
  };

  const handleAddVideoToPlaylist = async () => {
    if (!selectedVideoToAdd) {
      setError("Please select a video to add");
      return;
    }
    try {
      setError("");
      await axios.post("http://localhost:5000/addToPlaylist", {
        videoId: selectedVideoToAdd,
        playlistId: selectedPlaylist._id,
        userId,
      });
      // Refresh videos for the selected playlist
      const response = await axios.get(
        `http://localhost:5000/playlistVideos/${selectedPlaylist._id}`
      );
      setVideos(response.data.videos || []);
      setOpenAddVideoDialog(false);
      setSelectedVideoToAdd("");
      // Update video count in playlists
      setPlaylists((prev) =>
        prev.map((p) =>
          p._id === selectedPlaylist._id ? { ...p, videoCount: p.videoCount + 1 } : p
        )
      );
    } catch (error) {
      console.error("Error adding video to playlist:", error);
      setError(error.response?.data?.message || "Failed to add video to playlist");
    }
  };

  const handleRemoveVideoFromPlaylist = async (videoId) => {
    try {
      setError("");
      await axios.delete("http://localhost:5000/removeFromPlaylist", {
        data: { videoId, playlistId: selectedPlaylist._id, userId },
      });
      setVideos(videos.filter((v) => v._id !== videoId));
      setPlaylists((prev) =>
        prev.map((p) =>
          p._id === selectedPlaylist._id ? { ...p, videoCount: p.videoCount - 1 } : p
        )
      );
    } catch (error) {
      console.error("Error removing video from playlist:", error);
      setError(error.response?.data?.message || "Failed to remove video from playlist");
    }
  };

  const handleVideoPlay = (video) => {
    setSelectedVideo(video);
  };

  const handleCloseVideoDialog = () => {
    setSelectedVideo(null);
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        maxWidth: 1400,
        margin: "auto",
        py: 4,
        px: { xs: 2, sm: 4 },
      }}
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      <Grid container spacing={3}>
        {/* Playlists Sidebar */}
        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.paper,
              boxShadow: "rgba(0, 0, 0, 0.1) 0px 4px 12px",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                p: 2,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Typography
                variant="h6"
                fontWeight={600}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  color: theme.palette.text.primary,
                }}
              >
                <PlaylistPlay /> Playlists
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<Add />}
                onClick={() => setOpenNewPlaylistDialog(true)}
                sx={{
                  borderRadius: 2,
                  borderColor: theme.palette.primary.light,
                  color: theme.palette.primary.main,
                }}
              >
                New
              </Button>
            </Box>

            <List sx={{ py: 0 }}>
              <AnimatePresence>
                {Array.isArray(playlists) && playlists.length > 0 ? (
                  playlists.map((playlist) => (
                    <motion.div
                      key={playlist._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ListItem
                        onClick={() => setSelectedPlaylist(playlist)}
                        selected={selectedPlaylist?._id === playlist._id}
                        sx={{
                          cursor: "pointer",
                          transition: "background-color 0.2s",
                          "&:hover": {
                            backgroundColor: theme.palette.action.hover,
                          },
                          "&.Mui-selected": {
                            backgroundColor: theme.palette.action.selected,
                          },
                        }}
                      >
                        <Avatar
                          sx={{
                            mr: 2,
                            bgcolor: "#4e79a7",
                            width: 40,
                            height: 40,
                          }}
                        >
                          {playlist.playlistName.charAt(0)}
                        </Avatar>
                        <ListItemText
                          primary={playlist.playlistName}
                          primaryTypographyProps={{
                            variant: "body1",
                            fontWeight: 500,
                            color: theme.palette.text.primary,
                          }}
                          secondaryTypographyProps={{
                            variant: "caption",
                            color: theme.palette.text.secondary,
                          }}
                        />
                        <Tooltip title="Delete Playlist">
                          <IconButton
                            edge="end"
                            color="error"
                            size="small"
                            sx={{
                              transition: "transform 0.2s",
                              "&:hover": {
                                transform: "scale(1.2)",
                              },
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePlaylist(playlist._id);
                            }}
                          >
                            <DeleteOutline fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </ListItem>
                    </motion.div>
                  ))
                ) : (
                  <Box sx={{ p: 2, textAlign: "center" }}>
                    <Typography variant="body2" color="text.secondary">
                      No playlists found
                    </Typography>
                  </Box>
                )}
              </AnimatePresence>
            </List>
          </Paper>
        </Grid>

        {/* Videos Section */}
        <Grid item xs={12} md={8}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.paper,
              boxShadow: "rgba(0, 0, 0, 0.1) 0px 4px 12px",
              overflow: "hidden",
            }}
          >
            <Box sx={{ p: 4 }}>
              {selectedPlaylist ? (
                <>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: `1px solid ${theme.palette.divider}`,
                      pb: 2,
                      mb: 2,
                    }}
                  >
                    <Box>
                      <Typography
                        variant="h5"
                        fontWeight={600}
                        sx={{
                          color: theme.palette.text.primary,
                          mb: 0.5,
                        }}
                      >
                        {selectedPlaylist.playlistName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Created on{" "}
                        {new Date(selectedPlaylist.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        {videos.length} Videos
                      </Typography>
                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<Add />}
                        onClick={() => setOpenAddVideoDialog(true)}
                        sx={{ ml: 2 }}
                      >
                        Add Video
                      </Button>
                    </Box>
                  </Box>

                  {videos.length === 0 ? (
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        py: 6,
                        textAlign: "center",
                      }}
                    >
                      <Typography variant="h6" color="text.secondary">
                        No videos in this playlist
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Add some videos to get started
                      </Typography>
                    </Box>
                  ) : (
                    <Grid container spacing={2}>
                      {videos.map((video) => (
                        <Grid item xs={12} sm={6} md={4} key={video._id}>
                          <Box
                            sx={{
                              position: "relative",
                              borderRadius: 2,
                              overflow: "hidden",
                              boxShadow: "rgba(0, 0, 0, 0.1) 0px 2px 8px",
                              transition: "transform 0.3s, box-shadow 0.3s",
                              "&:hover": {
                                transform: "translateY(-5px)",
                                boxShadow: "rgba(0, 0, 0, 0.2) 0px 4px 16px",
                              },
                            }}
                          >
                            <img
                              src={video.thumbnail || "https://via.placeholder.com/150"}
                              alt={video.videoTitle}
                              style={{
                                width: "100%",
                                height: 200,
                                objectFit: "cover",
                              }}
                            />
                            <Box
                              sx={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: "rgba(0,0,0,0.5)",
                                opacity: 0,
                                transition: "opacity 0.3s",
                                "&:hover": {
                                  opacity: 1,
                                },
                              }}
                            >
                              <IconButton
                                color="primary"
                                onClick={() => handleVideoPlay(video)}
                                sx={{
                                  backgroundColor: "white",
                                  "&:hover": {
                                    backgroundColor: "primary.light",
                                  },
                                }}
                              >
                                <PlayCircleOutline fontSize="large" />
                              </IconButton>
                            </Box>
                            <Box
                              sx={{
                                p: 1,
                                backgroundColor: theme.palette.background.default,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              <Box>
                                <Typography
                                  variant="subtitle2"
                                  fontWeight={500}
                                  noWrap
                                  color="text.primary"
                                >
                                  {video.videoTitle}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  noWrap
                                >
                                  {video.description.slice(0, 30) || "No description"}
                                </Typography>
                              </Box>
                              <Tooltip title="Remove from Playlist">
                                <IconButton
                                  color="error"
                                  size="small"
                                  onClick={() => handleRemoveVideoFromPlaylist(video._id)}
                                >
                                  <DeleteOutline fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                </>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    py: 6,
                    textAlign: "center",
                  }}
                >
                  <Typography variant="h6" color="text.secondary">
                    No playlists available
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Create a new playlist to get started
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* New Playlist Dialog */}
      <Dialog
        open={openNewPlaylistDialog}
        onClose={() => setOpenNewPlaylistDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 },
        }}
      >
        <DialogTitle>Create New Playlist</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Playlist Name"
            fullWidth
            variant="outlined"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            sx={{ mb: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenNewPlaylistDialog(false)}
            color="secondary"
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreatePlaylist}
            variant="contained"
            color="primary"
            disabled={!newPlaylistName.trim()}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Video to Playlist Dialog */}
      <Dialog
        open={openAddVideoDialog}
        onClose={() => setOpenAddVideoDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 },
        }}
      >
        <DialogTitle>Add Video to {selectedPlaylist?.playlistName}</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Select Video</InputLabel>
            <Select
              value={selectedVideoToAdd}
              onChange={(e) => setSelectedVideoToAdd(e.target.value)}
              label="Select Video"
            >
              {allVideos.map((video) => (
                <MenuItem key={video._id} value={video._id}>
                  {video.videoTitle}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenAddVideoDialog(false)}
            color="secondary"
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddVideoToPlaylist}
            variant="contained"
            color="primary"
            disabled={!selectedVideoToAdd}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>

      {/* Video Playback Dialog */}
      <Dialog
        open={!!selectedVideo}
        onClose={handleCloseVideoDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 },
        }}
      >
        <DialogTitle>{selectedVideo?.videoTitle}</DialogTitle>
        <DialogContent>
          <Box
            sx={{
              width: "100%",
              aspectRatio: "16/9",
              backgroundColor: "black",
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <video
              controls
              src={selectedVideo?.url}
              style={{ width: "100%", height: "100%" }}
              autoPlay
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseVideoDialog} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Playlist;