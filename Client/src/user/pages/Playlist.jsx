import React, { useState } from "react";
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
} from "@mui/material";
import {
  PlaylistPlay,
  Add,
  PlayCircleOutline,
  DeleteOutline,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";

const initialPlaylists = [
  {
    id: "p1",
    name: "Favorites",
    description: "My top music videos",
    videos: [
      {
        id: "v1",
        title: "Amazing Music Video 1",
        artist: "Cool Band",
        thumbnail: "https://via.placeholder.com/150",
        url: "https://example.com/video1",
      },
      {
        id: "v2",
        title: "Another Great Music Video",
        artist: "Awesome Artist",
        thumbnail: "https://via.placeholder.com/150",
        url: "https://example.com/video2",
      },
    ],
    color: "#4e79a7",
    createdAt: "2024-03-25",
  },
];

const Playlist = () => {
  const theme = useTheme();
  const [playlists, setPlaylists] = useState(initialPlaylists);
  const [selectedPlaylist, setSelectedPlaylist] = useState(initialPlaylists[0]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [openNewPlaylistDialog, setOpenNewPlaylistDialog] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistDescription, setNewPlaylistDescription] = useState("");

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      const newPlaylist = {
        id: `p${Date.now()}`,
        name: newPlaylistName,
        description: newPlaylistDescription || "No description",
        videos: [],
        color: "#4e79a7",
        createdAt: new Date().toISOString().split("T")[0],
      };
      setPlaylists([newPlaylist, ...playlists]);
      setSelectedPlaylist(newPlaylist);
      setOpenNewPlaylistDialog(false);
      setNewPlaylistName("");
      setNewPlaylistDescription("");
    }
  };

  const handleDeletePlaylist = (playlistId) => {
    const updatedPlaylists = playlists.filter((p) => p.id !== playlistId);
    setPlaylists(updatedPlaylists);
    setSelectedPlaylist(updatedPlaylists[0] || null);
  };

  const handleVideoPlay = (video) => {
    // Added alert when video is clicked
    alert(`Playing video: ${video.title} by ${video.artist}`);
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
                {playlists.map((playlist) => (
                  <motion.div
                    key={playlist.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ListItem
                      onClick={() => setSelectedPlaylist(playlist)}
                      selected={selectedPlaylist?.id === playlist.id}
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
                          bgcolor: playlist.color,
                          width: 40,
                          height: 40,
                        }}
                      >
                        {playlist.name.charAt(0)}
                      </Avatar>
                      <ListItemText
                        primary={playlist.name}
                        secondary={`${playlist.videos.length} videos`}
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
                            handleDeletePlaylist(playlist.id);
                          }}
                        >
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </ListItem>
                  </motion.div>
                ))}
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
                      color: selectedPlaylist.color,
                      mb: 0.5,
                      color: theme.palette.text.primary,
                    }}
                  >
                    {selectedPlaylist.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedPlaylist.description}
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {selectedPlaylist.videos.length} Videos
                </Typography>
              </Box>

              {selectedPlaylist.videos.length === 0 ? (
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
                  {selectedPlaylist.videos.map((video) => (
                    <Grid item xs={12} sm={6} md={4} key={video.id}>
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
                          src={video.thumbnail}
                          alt={video.title}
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
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            fontWeight={500}
                            noWrap
                            color="text.primary"
                          >
                            {video.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                          >
                            {video.artist}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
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
          sx: {
            borderRadius: 3,
          },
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
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            variant="outlined"
            multiline
            rows={2}
            value={newPlaylistDescription}
            onChange={(e) => setNewPlaylistDescription(e.target.value)}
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

      {/* Video Playback Dialog */}
      <Dialog
        open={!!selectedVideo}
        onClose={handleCloseVideoDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle>{selectedVideo?.title}</DialogTitle>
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
            {/* Placeholder for video player - replace with actual video player */}
            <Typography color="white" textAlign="center" sx={{ pt: 10 }}>
              Video Player Placeholder
            </Typography>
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
