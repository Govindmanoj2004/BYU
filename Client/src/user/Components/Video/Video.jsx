import React, { useContext, useEffect, useState } from "react";
import "./video.scss";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import ShareIcon from "@mui/icons-material/Share";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import Avatar from "@mui/material/Avatar";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import {
  Badge,
  Box,
  Card,
  Container,
  Popover,
  Checkbox,
  TextField,
  Divider,
  Paper,
  Typography,
  List,
  ListItem,
  MenuItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  FormControl,
  InputLabel,
  Select,
  DialogActions,
  Button,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import CheckIcon from "@mui/icons-material/Check";
import AddIcon from "@mui/icons-material/Add";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
import ChatBubbleIcon from "@mui/icons-material/ChatBubble";
import axios from "axios";
import { SocketContext } from "../../../socketConfig/socketContext";
import FileDownloadDoneIcon from "@mui/icons-material/FileDownloadDone";

const MotionDivider = motion.create(Divider);
const MotionListItem = motion.create(ListItem);

const Video = ({ video }) => {
  if (!video) {
    return <p>Loading video...</p>;
  }
  const { socket } = useContext(SocketContext);

  const [likeStatus, setLikeStatus] = useState(video.isLiked);
  const [followStatus, setFollowStatus] = useState(video.isFollowing);
  console.log(followStatus);
  const [likeCount, setLikeCount] = useState(video.videoLike);
  const [copied, setCopied] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [playlists, setPlaylists] = useState([]);
  const [playlistItems, setPlaylistItems] = useState([]);

  // Report Dialog State
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  //Check if liked
  // console.log(`status=${followStatus}`);
  // console.log(video.isLiked);

  useEffect(() => {
    socket.on("videoLike", (videoLike) => {
      setLikeCount(videoLike);
    });
  }, [socket]);

  //Report reasons
  const reportReasons = [
    "Inappropriate content",
    "Copyright violation",
    "Misleading information",
    "Harassment or bullying",
    "Violent or graphic content",
    "Spam",
    "Other",
  ];

  // Fetch playlists and playlist items for the current video
  useEffect(() => {
    const fetchPlaylists = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/playlist/${sessionStorage.getItem("uid")}`);
        setPlaylists(response.data.playlists);
      } catch (error) {
        console.error("Error fetching playlists:", error);
      }
    };

    const fetchPlaylistItems = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/playlistItems/${video._id}`
        );
        // console.log("Playlist items response:", response.data);
        setPlaylistItems(response.data);
      } catch (error) {
        // console.error("Error fetching playlist items:", error);
        console.error(
          "Full error object:",
          error.response?.data || error.message
        );
      }
    };

    if (video?._id) {
      fetchPlaylists();
      fetchPlaylistItems();
    }
  }, [video]);

  // Check if the video is in a specific playlist
  const isVideoInPlaylist = (playlistId) => {
    return playlistItems.some((item) => item.playlistId._id === playlistId);
  };

  // Handle adding/removing video from playlist
  const handlePlaylistToggle = async (playlistId) => {
    const isInPlaylist = isVideoInPlaylist(playlistId);

    try {
      if (isInPlaylist) {
        // Remove video from playlist
        await axios.delete("http://localhost:5000/removeFromPlaylist", {
          data: { videoId: video._id, playlistId },
        });
        setPlaylistItems((prev) =>
          prev.filter((item) => item.playlistId._id !== playlistId)
        );
      } else {
        // Add video to playlist
        await axios.post("http://localhost:5000/addToPlaylist", {
          videoId: video._id,
          playlistId,
        });
        setPlaylistItems((prev) => [
          ...prev,
          { videoId: video._id, playlistId: { _id: playlistId } },
        ]);
      }
    } catch (error) {
      console.error("Error toggling playlist:", error);
      alert("Failed to update playlist. Please try again.");
    }
  };

  // Create new playlist
  const handleCreatePlaylist = async () => {
    if (newPlaylistName.trim() !== "") {
      try {
        const response = await axios.post(
          "http://localhost:5000/createPlaylist",
          {
            playlistName: newPlaylistName,
            userId: sessionStorage.getItem("uid"),
          }
        );

        setPlaylists([...playlists, response.data.playlist]);
        setNewPlaylistName("");
      } catch (error) {
        console.error("Error creating playlist:", error);
        alert("Failed to create playlist. Please try again.");
      }
    }
  };

  //Video Like and disLike
  const handleLike = async () => {
    const videoId = video._id;
    const userId = sessionStorage.getItem("uid");

    if (!videoId || !userId) {
      console.error("Video ID or User ID is undefined");
      return;
    }
    try {
      if (likeStatus == true) {
        // Unlike the video
        socket.emit("unlike", { videoId, userId });

        // await axios.delete(`http://localhost:5000/like/${videoId}/${userId}`);
        // console.log("Video unliked successfully");
        setLikeStatus(false); // Reset like status
      } else {
        // Like the video
        socket.emit("like", { videoId, userId });

        // await axios.post(`http://localhost:5000/like/${videoId}/${userId}`);
        // console.log("Video liked successfully");
        setLikeStatus(true); // Set like status
      }
    } catch (error) {
      console.error("Error:", error.response?.data || error.message);
      // Optionally, show a user-friendly error message
    }
  };
  //fix
  // console.log(`userid=${sessionStorage.getItem("uid")},studioId=${video.stud}`);
  //follow handling
  const handleFollow = async () => {
    const userId = sessionStorage.getItem("uid");
    const studioId = video.studioId;

    if (!userId || !studioId) {
      console.error("User ID or Studio ID is undefined");
      return;
    }
    try {
      if (video.isFollowing) {
        //delete follow
        await axios.delete(
          `http://localhost:5000/follow/${studioId}/${userId}`
        );
        console.log("Unfollowed");
        setFollowStatus(false);
        video.isFollowing = false; // Update the video object as well
      } else {
        //post follow
        await axios.post(`http://localhost:5000/follow/${studioId}/${userId}`);
        console.log("Followed");
        setFollowStatus(true);
        video.isFollowing = true; // Update the video object as well
      }
    } catch (error) {
      console.error("Error:", error.response?.data || error.message);
    }
  };

  // Copy to clipboard
  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      })
      .catch((err) => console.error("Failed to copy URL: ", err));
  };

  // Handle playlist popover
  const handleAddClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? "playlist-popover" : undefined;

  // Report Dialog Functions

  const handleReportDialogOpen = () => {
    setIsReportDialogOpen(true);
  };

  const handleReportDialogClose = () => {
    if (!isSubmitting) {
      setIsReportDialogOpen(false);
      setIsSubmitted(false);
      setReason("");
      setDescription("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const reportData = {
      userId: sessionStorage.getItem("uid"),
      videoId: video._id,
      reportReason: reason,
      reportDescription: description,
    };

    try {
      // Call the backend API to submit the report
      const response = await axios.post(
        "http://localhost:5000/reportVideo",
        reportData
      );
      console.log("Report submitted:", response.data);

      // Show success message
      setIsSubmitted(true);

      // Reset form and close dialog after 2 seconds
      setTimeout(() => {
        setIsReportDialogOpen(false);
        setIsSubmitted(false);
        setReason("");
        setDescription("");
      }, 2000);
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Failed to submit report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="videoMain">
      <div className="app-main">
        <Container maxWidth="md">
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            width="100%"
            py={2}
          >
            <Card
              sx={{
                width: "100%",
                borderRadius: 2,
                boxShadow: 3,
                overflow: "hidden",
              }}
            >
              <Box
                component="video"
                src={video.videoFile}
                controls
                poster={video.videoThumbnail}
                controlsList="nodownload"
                disablePictureInPicture
                sx={{
                  width: "100%",
                  maxHeight: "80vh",
                  objectFit: "cover",
                  display: "block",
                  borderRadius: "8px",
                }}
              />
            </Card>
          </Box>
        </Container>

        {/* Video Actions */}
        <div className="video-call-actions">
          <div className="video-action-button profile">
            <Avatar
              alt={video.studioId || "Uploader"}
              src={video.channelImage || ""}
              sx={{ borderRadius: "8px", scale: "0.8" }}
            />
            <div className="description">
              {video.videoDescription || "Untitled Video"}
            </div>
            <IconButton aria-label="Subscribe" onClick={handleFollow}>
              {followStatus ? (
                <FileDownloadDoneIcon sx={{ color: "green", scale: "1" }} />
              ) : (
                <PersonAddAltIcon sx={{ color: "black", scale: "1" }} />
              )}
            </IconButton>
          </div>

          {/* Like Button */}
          <motion.div
            whileTap={{ scale: 0.9 }}
            className="video-action-button"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AnimatePresence>
              {likeStatus === true ? (
                <motion.div
                  initial={{ scale: 0, opacity: 0, y: -5 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0, opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Badge badgeContent={likeCount} color="primary">
                    <IconButton
                      onClick={handleLike}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <ThumbUpAltOutlinedIcon
                        sx={{ color: "blue", fontSize: "24px" }}
                      />
                    </IconButton>
                  </Badge>
                </motion.div>
              ) : (
                <IconButton
                  onClick={handleLike}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ThumbUpAltOutlinedIcon
                    sx={{ color: "black", fontSize: "24px" }}
                  />
                </IconButton>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Dislike Button */}
          <motion.div
            whileTap={{ scale: 0.9 }}
            className="video-action-button"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconButton
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChatBubbleIcon
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "black",
                }}
              />
            </IconButton>
          </motion.div>

          {/* Share Button */}
          <motion.div
            whileTap={{ scale: 0.9 }}
            className="video-action-button"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconButton
              onClick={copyToClipboard}
              sx={{
                backgroundColor: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AnimatePresence mode="wait">
                {copied ? (
                  <motion.div
                    key="check"
                    initial={false}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "24px",
                      height: "24px",
                    }}
                  >
                    <CheckIcon sx={{ color: "green", fontSize: 24 }} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="share"
                    initial={false}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "24px",
                      height: "24px",
                    }}
                  >
                    <ShareIcon sx={{ color: "black", fontSize: 24 }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </IconButton>
          </motion.div>

          {/* More Options */}
          <motion.div
            whileTap={{ scale: 0.9 }}
            className="video-action-button"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconButton
              onClick={handleAddClick}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AddIcon sx={{ color: "black", scale: "1.2" }} />
            </IconButton>
          </motion.div>

          {/* Popover for Playlist */}
          <Popover
            id={id}
            open={open}
            anchorEl={anchorEl}
            onClose={handlePopoverClose}
            anchorOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            PaperProps={{
              elevation: 3,
              sx: {
                borderRadius: 2,
                width: 300,
                overflow: "hidden",
                backgroundColor: "background.paper",
              },
            }}
          >
            <Paper elevation={0}>
              <Box sx={{ p: 2 }}>
                <Typography
                  variant="subtitle1"
                  fontWeight="medium"
                  sx={{ mb: 1 }}
                >
                  Save to playlist
                </Typography>

                <List sx={{ py: 0 }}>
                  {playlists.map((playlist) => (
                    <React.Fragment key={playlist._id}>
                      <MotionListItem
                        disablePadding
                        sx={{
                          borderRadius: 1,
                          "&:hover": {
                            backgroundColor: "action.hover",
                          },
                          py: 0.5,
                        }}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Checkbox
                          edge="start"
                          disableRipple
                          checked={isVideoInPlaylist(playlist._id)}
                          onChange={() => handlePlaylistToggle(playlist._id)}
                          sx={{
                            color: "text.secondary",
                            "&.Mui-checked": {
                              color: "primary.main",
                            },
                            paddingLeft: 2,
                          }}
                        />
                        <ListItemText
                          primary={playlist.playlistName}
                          primaryTypographyProps={{
                            variant: "body2",
                            sx: { fontWeight: "medium" },
                          }}
                        />
                      </MotionListItem>
                      <Box sx={{ mx: 2 }}>
                        <MotionDivider
                          variant="fullWidth"
                          sx={{ my: 0.5 }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.5 }}
                          transition={{ duration: 0.3 }}
                        />
                      </Box>
                    </React.Fragment>
                  ))}
                </List>

                <MotionDivider
                  variant="fullWidth"
                  sx={{ my: 1.5 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.7 }}
                  transition={{ duration: 0.3 }}
                />

                <Box
                  component={motion.div}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                >
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Create new playlist"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    InputProps={{
                      endAdornment: (
                        <IconButton
                          edge="end"
                          onClick={handleCreatePlaylist}
                          color="primary"
                          disabled={!newPlaylistName.trim()}
                          sx={{
                            mr: -1,
                            transition: "all 0.2s",
                            "&:hover": {
                              color: "blue",
                            },
                          }}
                        >
                          <PlaylistAddIcon />
                        </IconButton>
                      ),
                      sx: {
                        pr: 0.5,
                        borderRadius: 1.5,
                        "&.MuiOutlinedInput-root": {
                          "& fieldset": {
                            borderColor: "divider",
                          },
                          "&:hover fieldset": {
                            borderColor: "primary.light",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: "primary.main",
                          },
                        },
                      },
                    }}
                  />
                </Box>
              </Box>
            </Paper>
          </Popover>

          {/* Report Button */}
          <motion.div
            whileTap={{ scale: 0.9 }}
            className="video-action-button"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconButton
              onClick={handleReportDialogOpen}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ErrorOutlineIcon sx={{ color: "red", scale: "1.4" }} />
            </IconButton>
          </motion.div>

          {/* Report Dialog */}
          <Dialog
            open={isReportDialogOpen}
            onClose={handleReportDialogClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
              component: motion.div,
              initial: { opacity: 0, y: 50 },
              animate: { opacity: 1, y: 0 },
              exit: { opacity: 0, y: 50 },
              transition: { type: "spring", stiffness: 300, damping: 30 },
            }}
          >
            <DialogTitle sx={{ pr: 6 }}>
              Report Video
              <IconButton
                aria-label="close"
                onClick={handleReportDialogClose}
                disabled={isSubmitting}
                sx={{
                  position: "absolute",
                  right: 8,
                  top: 8,
                  color: (theme) => theme.palette.grey[500],
                }}
              >
                <CloseIcon
                  sx={{
                    "&:hover": {
                      color: "red",
                    },
                  }}
                />
              </IconButton>
            </DialogTitle>

            <AnimatePresence mode="wait">
              {isSubmitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <DialogContent sx={{ textAlign: "center", py: 4 }}>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        delay: 0.1,
                      }}
                    >
                      <Box
                        sx={{
                          bgcolor: "success.light",
                          color: "success.contrastText",
                          borderRadius: "50%",
                          width: 64,
                          height: 64,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          margin: "0 auto",
                        }}
                      >
                        <CheckIcon fontSize="large" />
                      </Box>
                    </motion.div>
                    <Typography
                      variant="h6"
                      sx={{ mt: 2, fontWeight: "medium" }}
                    >
                      Report Submitted
                    </Typography>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      sx={{ mt: 1 }}
                    >
                      Thank you for your feedback.
                    </Typography>
                  </DialogContent>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <DialogContent>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      sx={{ mb: 3 }}
                    >
                      Please let us know why you're reporting this video.
                    </Typography>

                    <FormControl fullWidth required margin="normal">
                      <InputLabel id="report-reason-label">
                        Reason for reporting
                      </InputLabel>
                      <Select
                        labelId="report-reason-label"
                        value={reason}
                        label="Reason for reporting"
                        onChange={(e) => setReason(e.target.value)}
                        disabled={isSubmitting}
                      >
                        {reportReasons.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <TextField
                      label="Additional details (optional)"
                      multiline
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      fullWidth
                      margin="normal"
                      disabled={isSubmitting}
                      placeholder="Please provide any additional context..."
                    />
                  </DialogContent>

                  <DialogActions sx={{ px: 3, pb: 3 }}>
                    <Button
                      onClick={handleReportDialogClose}
                      disabled={isSubmitting}
                      color="inherit"
                      sx={{
                        "&:hover": {
                          color: "red",
                        },
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disabled={isSubmitting || !reason}
                    >
                      {isSubmitting ? "Submitting..." : "Submit Report"}
                    </Button>
                  </DialogActions>
                </motion.form>
              )}
            </AnimatePresence>
          </Dialog>
        </div>
      </div>
    </div>
  );
};

export default Video;
