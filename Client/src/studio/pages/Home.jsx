import React, { useState, useEffect } from "react";
import {
  Modal,
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Divider,
  Typography,
  Card,
  LinearProgress,
  IconButton,
  Fab,
  InputAdornment,
  Snackbar,
  Alert,
} from "@mui/material";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import VideoFileIcon from "@mui/icons-material/VideoFile";
import ImageIcon from "@mui/icons-material/Image";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { Badge } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import Typewriter from "typewriter-effect";

const Home = () => {
  const [open, setOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [videoDetails, setVideoDetails] = useState({
    file: null,
    thumbnail: null,
    title: "",
    description: "",
    hashtags: "",
    privacyPolicyAccepted: false,
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info", // 'error', 'warning', 'info', 'success'
  });
  const [showTypewriter, setShowTypewriter] = useState(false);

  const handleOpen = () => {
    setOpen(true);
    setShowTypewriter(true);
  };

  const handleClose = () => {
    setOpen(false);
    setActiveStep(0);
    setVideoDetails({
      file: null,
      thumbnail: null,
      title: "",
      description: "",
      hashtags: "",
      privacyPolicyAccepted: false,
    });
    setUploadProgress(0);
    setShowTypewriter(false);
  };

  const showSnackbar = (message, severity = "info") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleNext = () => setActiveStep((prevStep) => prevStep + 1);
  const handleBack = () => setActiveStep((prevStep) => prevStep - 1);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setVideoDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const file = files[0];

    // Validate file type and size
    if (name === "file" && !file.type.startsWith("video/")) {
      showSnackbar("Only video files are allowed for video upload.", "error");
      return;
    }
    if (name === "thumbnail" && !file.type.startsWith("image/")) {
      showSnackbar("Only image files are allowed for thumbnails.", "error");
      return;
    }

    setVideoDetails((prev) => ({
      ...prev,
      [name]: file,
    }));
  };

  const handlePrivacyPolicyChange = (e) => {
    setVideoDetails((prev) => ({
      ...prev,
      privacyPolicyAccepted: e.target.value === "yes",
    }));
  };

  const handleFinish = async () => {
    if (!videoDetails.title || !videoDetails.description) {
      showSnackbar("Title and description are required!", "error");
      return;
    }

    const formData = new FormData();
    formData.append("videoTitle", videoDetails.title);
    formData.append("videoDescription", videoDetails.description);
    formData.append("videoHashtags", videoDetails.hashtags);
    formData.append("videoThumbnail", videoDetails.thumbnail);
    formData.append("videoFile", videoDetails.file);
    formData.append("studioId", sessionStorage.getItem("sid"));

    try {
      const response = await axios.post(
        "http://localhost:5000/VideoUpload",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          },
        }
      );

      showSnackbar("Video uploaded successfully!", "success");
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (error) {
      console.error("Upload failed:", error);
      if (error.response) {
        console.log("Server error details:", error.response.data);
        showSnackbar(
          error.response.data.message || "Error uploading video",
          "error"
        );
      } else {
        showSnackbar("Error uploading video", "error");
      }
    } finally {
      setUploadProgress(0);
    }
  };

  const steps = ["Upload", "Details", "Hashtags", "Preview"];

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        width: "100vw",
        bgcolor: "#f9f9f9",
        position: "relative",
      }}
    >
      {/* Welcome messages with typewriter effect */}
      {!open && (
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "80%",
            maxWidth: "600px",
            textAlign: "center",
            zIndex: 1,
          }}
        >
          <Typography
            variant="h4"
            sx={{
              color: "#0F172A",
              mb: 2,
              fontFamily: `"Roboto", "Segoe UI", sans-serif`, // Modern font family
              textTransform: "uppercase", // Ensures all text is uppercase
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            <Typewriter
              options={{
                strings: [
                  "Welcome to BYU Studio",
                  "Share your passion with the world",
                  "Go live or upload your latest content",
                  "Customize your channel effortlessly",
                  "Monitor your growth and earnings",
                  "Chat with fans and earn in real-time",
                  "Create. Connect. Earn. Repeat.",
                ],
                autoStart: true,
                loop: true,
                delay: 50,
                deleteSpeed: 30,
                pauseFor: 2000,
              }}
            />
          </Typography>
        </Box>
      )}

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="upload video"
        onClick={handleOpen}
        sx={{
          position: "fixed",
          bottom: 32,
          right: 32,
          boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
          background: "linear-gradient(45deg, #6366F1, #8B5CF6)",
          "&:hover": {
            background: "linear-gradient(45deg, #4F46E5, #7C3AED)",
          },
        }}
      >
        <motion.div
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transformOrigin: "center",
          }}
        >
          <AddIcon sx={{ fontSize: 32 }} />
        </motion.div>
      </Fab>

      <Modal open={open} onClose={handleClose}>
        <Box>
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: "90%",
                    maxWidth: "540px",
                    bgcolor: "#ffffff",
                    borderRadius: "16px",
                    boxShadow: "0 25px 50px -12px rgba(0,0,0,0.1)",
                    overflow: "hidden",
                  }}
                >
                  {/* Glass-like header */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      p: 3,
                      pb: 2,
                      borderBottom: "1px solid rgba(226, 232, 240, 0.5)",
                      backdropFilter: "blur(8px)",
                      background: "linear-gradient(45deg, #FFFFFF, #F8FAFC)",
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 600, color: "#0F172A" }}
                    >
                      {steps[activeStep]}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={handleClose}
                      sx={{
                        color: "#EF4444",
                        "&:hover": {
                          bgcolor: "rgba(239, 68, 68, 0.1)",
                          color: "#DC2626",
                        },
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  {/* Progress Indicator */}
                  <Box sx={{ px: 3, py: 2 }}>
                    <Stepper
                      activeStep={activeStep}
                      alternativeLabel
                      sx={{
                        mb: 2,
                        "& .MuiStepLabel-root .Mui-completed": {
                          color: "#6366F1",
                        },
                        "& .MuiStepLabel-root .Mui-active": {
                          color: "#6366F1",
                        },
                        "& .MuiStepConnector-root": { mt: 1 },
                        "& .MuiStepLabel-label": {
                          mt: 0.5,
                          fontSize: "0.875rem",
                          fontWeight: 500,
                        },
                      }}
                    >
                      {steps.map((label) => (
                        <Step key={label}>
                          <StepLabel>{label}</StepLabel>
                        </Step>
                      ))}
                    </Stepper>

                    <LinearProgress
                      variant="determinate"
                      value={(activeStep / (steps.length - 1)) * 100}
                      sx={{
                        height: 3,
                        borderRadius: 3,
                        bgcolor: "#F1F5F9",
                        "& .MuiLinearProgress-bar": {
                          bgcolor: "#6366F1",
                          borderRadius: 3,
                        },
                      }}
                    />
                  </Box>

                  {/* Step Content */}
                  <Box sx={{ px: 3, pb: 3 }}>
                    <motion.div
                      key={activeStep}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                      style={{ overflow: "hidden" }}
                    >
                      {activeStep === 0 && (
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
                            mt: 2,
                          }}
                        >
                          {/* Video Upload Card */}
                          <Card
                            component="label"
                            elevation={0}
                            sx={{
                              cursor: "pointer",
                              p: 3,
                              borderRadius: "12px",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 1.5,
                              height: "140px",
                              boxShadow: "none",
                              border: `1px solid ${
                                videoDetails.file
                                  ? "rgba(99, 102, 241, 0.3)"
                                  : "#E2E8F0"
                              }`,
                              backgroundColor: videoDetails.file
                                ? "rgba(245, 247, 255, 0.6)"
                                : "#FFFFFF",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                backgroundColor: videoDetails.file
                                  ? "rgba(245, 247, 255, 0.8)"
                                  : "#F8FAFC",
                                borderColor: videoDetails.file
                                  ? "rgba(99, 102, 241, 0.5)"
                                  : "#CBD5E1",
                                transform: "translateY(-2px)",
                                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
                              },
                            }}
                          >
                            <Badge
                              overlap="circular"
                              badgeContent={
                                videoDetails.file ? (
                                  <CheckCircleIcon
                                    sx={{
                                      fontSize: 18,
                                      color: "#6366F1",
                                      backgroundColor: "white",
                                      borderRadius: "50%",
                                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                    }}
                                  />
                                ) : null
                              }
                            >
                              <VideoFileIcon
                                sx={{
                                  fontSize: 36,
                                  color: videoDetails.file
                                    ? "#6366F1"
                                    : "#94A3B8",
                                }}
                              />
                            </Badge>

                            <Typography
                              variant="body1"
                              sx={{
                                color: videoDetails.file
                                  ? "#4F46E5"
                                  : "#334155",
                                fontWeight: 500,
                              }}
                            >
                              {videoDetails.file
                                ? videoDetails.file.name
                                : "Upload Video File"}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "#64748B" }}
                            >
                              {videoDetails.file
                                ? "File selected"
                                : "MP4, MOV, or WEBM formats"}
                            </Typography>

                            <input
                              type="file"
                              hidden
                              name="file"
                              onChange={handleFileChange}
                              accept="video/mp4,video/webm,video/mov"
                              aria-label="Upload video file"
                            />
                          </Card>

                          {/* Thumbnail Upload Card */}
                          <Card
                            component="label"
                            elevation={0}
                            sx={{
                              cursor: "pointer",
                              p: 3,
                              borderRadius: "12px",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 1.5,
                              height: "140px",
                              boxShadow: "none",
                              border: `1px solid ${
                                videoDetails.thumbnail
                                  ? "rgba(99, 102, 241, 0.3)"
                                  : "#E2E8F0"
                              }`,
                              backgroundColor: videoDetails.thumbnail
                                ? "rgba(245, 247, 255, 0.6)"
                                : "#FFFFFF",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                backgroundColor: videoDetails.thumbnail
                                  ? "rgba(245, 247, 255, 0.8)"
                                  : "#F8FAFC",
                                borderColor: videoDetails.thumbnail
                                  ? "rgba(99, 102, 241, 0.5)"
                                  : "#CBD5E1",
                                transform: "translateY(-2px)",
                                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
                              },
                            }}
                          >
                            <Badge
                              overlap="circular"
                              badgeContent={
                                videoDetails.thumbnail ? (
                                  <CheckCircleIcon
                                    sx={{
                                      fontSize: 18,
                                      color: "#6366F1",
                                      backgroundColor: "white",
                                      borderRadius: "50%",
                                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                    }}
                                  />
                                ) : null
                              }
                            >
                              <ImageIcon
                                sx={{
                                  fontSize: 36,
                                  color: videoDetails.thumbnail
                                    ? "#6366F1"
                                    : "#94A3B8",
                                }}
                              />
                            </Badge>

                            <Typography
                              variant="body1"
                              sx={{
                                color: videoDetails.thumbnail
                                  ? "#4F46E5"
                                  : "#334155",
                                fontWeight: 500,
                              }}
                            >
                              {videoDetails.thumbnail
                                ? videoDetails.thumbnail.name
                                : "Add Thumbnail Image"}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "#64748B" }}
                            >
                              {videoDetails.thumbnail
                                ? "Image selected"
                                : "JPG, PNG, or WEBP formats"}
                            </Typography>

                            <input
                              type="file"
                              hidden
                              name="thumbnail"
                              onChange={handleFileChange}
                              accept="image/jpg,image/jpeg,image/png,image/webp"
                              aria-label="Upload thumbnail image"
                            />
                          </Card>
                        </Box>
                      )}

                      {activeStep === 1 && (
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
                            mt: 2,
                          }}
                        >
                          <TextField
                            fullWidth
                            label="Video Title"
                            name="title"
                            value={videoDetails.title}
                            onChange={handleInputChange}
                            variant="outlined"
                            placeholder="Enter a descriptive title"
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "10px",
                                "&:hover .MuiOutlinedInput-notchedOutline": {
                                  borderColor: "#CBD5E1",
                                },
                                "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                  {
                                    borderColor: "#6366F1",
                                  },
                              },
                              "& .MuiInputLabel-root.Mui-focused": {
                                color: "#6366F1",
                              },
                            }}
                          />
                          <TextField
                            fullWidth
                            label="Description"
                            name="description"
                            value={videoDetails.description}
                            onChange={handleInputChange}
                            multiline
                            rows={3}
                            variant="outlined"
                            placeholder="Add details about your video"
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "10px",
                                "&:hover .MuiOutlinedInput-notchedOutline": {
                                  borderColor: "#CBD5E1",
                                },
                                "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                  {
                                    borderColor: "#6366F1",
                                  },
                              },
                              "& .MuiInputLabel-root.Mui-focused": {
                                color: "#6366F1",
                              },
                            }}
                          />

                          <Box sx={{ mt: 1 }}>
                            <FormControl
                              component="fieldset"
                              sx={{ width: "100%" }}
                            >
                              <FormLabel
                                component="legend"
                                sx={{
                                  color: "#334155",
                                  mb: 1,
                                  fontWeight: 500,
                                }}
                              >
                                Content Rating
                              </FormLabel>
                              <Typography
                                variant="body2"
                                sx={{ color: "#64748B", mb: 2 }}
                              >
                                Is this video suitable for all audiences?
                              </Typography>
                              <RadioGroup
                                row
                                name="privacyPolicyAccepted"
                                value={
                                  videoDetails.privacyPolicyAccepted
                                    ? "yes"
                                    : "no"
                                }
                                onChange={handlePrivacyPolicyChange}
                              >
                                <FormControlLabel
                                  value="no"
                                  control={
                                    <Radio
                                      sx={{
                                        color: "#6366F1",
                                        "&.Mui-checked": { color: "#6366F1" },
                                      }}
                                    />
                                  }
                                  label="All audiences"
                                />
                                <FormControlLabel
                                  value="yes"
                                  control={
                                    <Radio
                                      sx={{
                                        color: "#6366F1",
                                        "&.Mui-checked": { color: "#6366F1" },
                                      }}
                                    />
                                  }
                                  label="18+ content"
                                />
                              </RadioGroup>
                            </FormControl>
                          </Box>
                        </Box>
                      )}

                      {activeStep === 2 && (
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
                            mt: 2,
                          }}
                        >
                          <TextField
                            fullWidth
                            label="Hashtags"
                            name="hashtags"
                            value={videoDetails.hashtags}
                            onChange={handleInputChange}
                            variant="outlined"
                            placeholder="Add hashtags separated by spaces (e.g. #travel #vlog #tutorial)"
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Typography sx={{ color: "#6366F1" }}>
                                    #
                                  </Typography>
                                </InputAdornment>
                              ),
                            }}
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "10px",
                                "&:hover .MuiOutlinedInput-notchedOutline": {
                                  borderColor: "#CBD5E1",
                                },
                                "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                  {
                                    borderColor: "#6366F1",
                                  },
                              },
                              "& .MuiInputLabel-root.Mui-focused": {
                                color: "#6366F1",
                              },
                            }}
                            helperText="Hashtags help users discover your content"
                          />
                          <Typography variant="body2" sx={{ color: "#64748B" }}>
                            Popular hashtags: #travel #vlog #tutorial #gaming
                            #food
                          </Typography>
                        </Box>
                      )}

                      {activeStep === 3 && (
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
                          }}
                        >
                          {/* Video Preview */}
                          <Box
                            sx={{
                              position: "relative",
                              width: "100%",
                              height: "220px",
                              borderRadius: "10px",
                              overflow: "hidden",
                              bgcolor: "#0F172A",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                            }}
                          >
                            {videoDetails.thumbnail ? (
                              <Box
                                component="img"
                                src={URL.createObjectURL(
                                  videoDetails.thumbnail
                                )}
                                alt="Video thumbnail"
                                sx={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              <Box
                                sx={{
                                  width: "100%",
                                  height: "100%",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "#94A3B8",
                                }}
                              >
                                <VideoFileIcon sx={{ fontSize: 64 }} />
                              </Box>
                            )}
                            <Box
                              sx={{
                                position: "absolute",
                                bottom: 0,
                                left: 0,
                                right: 0,
                                p: 2,
                                background:
                                  "linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
                                color: "white",
                              }}
                            >
                              <Typography
                                variant="subtitle1"
                                sx={{ fontWeight: 600 }}
                              >
                                {videoDetails.title || "Untitled Video"}
                              </Typography>
                            </Box>
                            <IconButton
                              sx={{
                                position: "absolute",
                                top: "50%",
                                left: "50%",
                                transform: "translate(-50%, -50%)",
                                bgcolor: "rgba(255,255,255,0.2)",
                                color: "white",
                                "&:hover": {
                                  bgcolor: "rgba(255,255,255,0.3)",
                                },
                              }}
                            >
                              <VideoFileIcon sx={{ fontSize: 32 }} />
                            </IconButton>
                          </Box>

                          {/* Video Details Preview */}
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 2,
                            }}
                          >
                            <Typography
                              variant="h6"
                              sx={{ fontWeight: 600, color: "#0F172A" }}
                            >
                              {videoDetails.title || "Untitled Video"}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ color: "#64748B" }}
                            >
                              {videoDetails.description ||
                                "No description provided."}
                            </Typography>
                            {videoDetails.hashtags && (
                              <Typography
                                variant="body2"
                                sx={{ color: "#6366F1" }}
                              >
                                {videoDetails.hashtags}
                              </Typography>
                            )}
                            <Typography
                              variant="caption"
                              sx={{ color: "#94A3B8" }}
                            >
                              Content Rating:{" "}
                              {videoDetails.privacyPolicyAccepted
                                ? "18+"
                                : "All Audiences"}
                            </Typography>
                          </Box>
                        </Box>
                      )}
                    </motion.div>
                  </Box>

                  {/* Footer with Navigation Buttons */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      p: 3,
                      pt: 2,
                      borderTop: "1px solid rgba(226, 232, 240, 0.8)",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <Button
                      variant="outlined"
                      disabled={activeStep === 0}
                      onClick={handleBack}
                      sx={{
                        borderRadius: "10px",
                        borderColor: "#E2E8F0",
                        color: "#64748B",
                        px: 3,
                        "&:hover": {
                          borderColor: "#CBD5E1",
                          backgroundColor: "#F8FAFC",
                        },
                      }}
                    >
                      Back
                    </Button>
                    {activeStep === steps.length - 1 ? (
                      <Button
                        variant="contained"
                        onClick={handleFinish}
                        sx={{
                          borderRadius: "10px",
                          background:
                            "linear-gradient(45deg, #6366F1, #8B5CF6)",
                          boxShadow: "0 4px 10px rgba(99, 102, 241, 0.2)",
                          px: 3,
                          "&:hover": {
                            background:
                              "linear-gradient(45deg, #4F46E5, #7C3AED)",
                          },
                        }}
                      >
                        Upload Video
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        disabled={
                          (activeStep === 0 &&
                            (!videoDetails.file || !videoDetails.thumbnail)) ||
                          (activeStep === 1 &&
                            (!videoDetails.title || !videoDetails.description))
                        }
                        onClick={handleNext}
                        sx={{
                          borderRadius: "10px",
                          background:
                            "linear-gradient(45deg, #6366F1, #8B5CF6)",
                          boxShadow: "0 4px 10px rgba(99, 102, 241, 0.2)",
                          px: 3,
                          "&:hover": {
                            background:
                              "linear-gradient(45deg, #4F46E5, #7C3AED)",
                          },
                        }}
                      >
                        Next
                      </Button>
                    )}
                  </Box>
                </Box>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </Modal>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Home;
