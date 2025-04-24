import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Avatar,
  Container,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Snackbar,
  Alert,
  useTheme,
  Paper,
  IconButton,
  CircularProgress,
} from "@mui/material";
import {
  Edit,
  Lock,
  Delete,
  CheckCircle,
  Close,
  SaveAlt,
  Person,
  Email,
} from "@mui/icons-material";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

const MotionBox = motion(Box);
const MotionCard = motion(Card);

const Settings = () => {
  const theme = useTheme();
  const [studioData, setStudioData] = useState({
    studioName: "",
    studioEmail: "",
    studioPassword: "",
  });
  const [editingEmail, setEditingEmail] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [tempEmail, setTempEmail] = useState("");
  const [tempName, setTempName] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Fetch studio data on component mount
  useEffect(() => {
    const fetchStudioData = async () => {
      try {
        // Retrieve sid from session storage
        const sid = sessionStorage.getItem("sid");
        if (!sid) {
          throw new Error("No studio ID found in session");
        }

        setLoading(true);
        const response = await axios.get(`http://localhost:5000/studio/${sid}`);
        setStudioData(response.data);
        setTempEmail(response.data.studioEmail);
        setTempName(response.data.studioName);
        setLoading(false);
      } catch (err) {
        setSnackbar({
          open: true,
          message: err.response?.data?.message || "Failed to fetch studio data",
          severity: "error",
        });
        setLoading(false);
      }
    };
    fetchStudioData();
  }, []);

  const handleSaveName = async (e) => {
    e.preventDefault();
    try {
      const sid = sessionStorage.getItem("sid");
      if (!sid) {
        throw new Error("No studio ID found in session");
      }

      await axios.put(`http://localhost:5000/UpdateProfile/${sid}`, {
        ...studioData,
        studioName: tempName,
      });

      setStudioData({
        ...studioData,
        studioName: tempName,
      });
      setEditingName(false);
      setSnackbar({
        open: true,
        message: "Studio name updated successfully",
        severity: "success",
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to update studio name",
        severity: "error",
      });
    }
  };

  const handleSaveEmail = async (e) => {
    e.preventDefault();
    try {
      const sid = sessionStorage.getItem("sid");
      if (!sid) {
        throw new Error("No studio ID found in session");
      }

      await axios.put(`http://localhost:5000/UpdateProfile/${sid}`, {
        ...studioData,
        studioEmail: tempEmail,
      });

      setStudioData({
        ...studioData,
        studioEmail: tempEmail,
      });
      setEditingEmail(false);
      setSnackbar({
        open: true,
        message: "Email updated successfully",
        severity: "success",
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to update email",
        severity: "error",
      });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setSnackbar({
        open: true,
        message: "Passwords don't match",
        severity: "error",
      });
      return;
    }

    try {
      const sid = sessionStorage.getItem("sid");
      if (!sid) {
        throw new Error("No studio ID found in session");
      }

      await axios.put(`http://localhost:5000/UpdateProfile/${sid}`, {
        ...studioData,
        studioPassword: newPassword,
      });

      setPasswordDialogOpen(false);
      setNewPassword("");
      setConfirmPassword("");
      setSnackbar({
        open: true,
        message: "Password updated successfully",
        severity: "success",
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to update password",
        severity: "error",
      });
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const sid = sessionStorage.getItem("sid");
      if (!sid) {
        throw new Error("No studio ID found in session");
      }

      await axios.delete(`http://localhost:5000/studio/${sid}`);
      sessionStorage.removeItem("sid");

      setSnackbar({
        open: true,
        message: "Account deleted successfully",
        severity: "success",
      });

      // Redirect to login after 2 seconds
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to delete account",
        severity: "error",
      });
    } finally {
      setDeleteDialogOpen(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <Container
        maxWidth="sm"
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress size={40} sx={{ mb: 2 }} />
          <Typography variant="body1" color="text.secondary">
            Loading studio data...
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 2 }}>
      {/* Header Section - Redesigned */}
      <MotionCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        elevation={0}
        sx={{
          mb: 4,
          background: "linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)",
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0px 10px 30px rgba(99, 102, 241, 0.2)",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: "white",
              mb: 1,
            }}
          >
            Studio Settings
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "rgba(255, 255, 255, 0.85)",
              maxWidth: "80%",
            }}
          >
            Manage your studio profile and account preferences
          </Typography>
        </CardContent>
      </MotionCard>

      {/* Profile Section */}
      <MotionCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        elevation={0}
        sx={{
          mb: 2,
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.05)",
          border: "1px solid rgba(0, 0, 0, 0.05)",
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: 4,
            }}
          >
            <Avatar
              sx={{
                width: 90,
                height: 90,
                fontSize: 36,
                mb: 3,
                bgcolor: theme.palette.primary.main,
                boxShadow: "0 6px 16px rgba(0, 0, 0, 0.08)",
              }}
            >
              {studioData.studioName?.charAt(0).toUpperCase() || "S"}
            </Avatar>
            <AnimatePresence mode="wait">
              {editingName ? (
                <MotionBox
                  key="edit-name"
                  component="form"
                  onSubmit={handleSaveName}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  sx={{ display: "flex", gap: 1, width: "100%" }}
                >
                  <TextField
                    fullWidth
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    variant="outlined"
                    size="small"
                    autoFocus
                    sx={{
                      bgcolor: "background.paper",
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    size="small"
                    startIcon={<CheckCircle />}
                    sx={{
                      minWidth: 100,
                      borderRadius: 2,
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
                    }}
                  >
                    Save
                  </Button>
                </MotionBox>
              ) : (
                <MotionBox
                  key="display-name"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  sx={{ display: "flex", alignItems: "center" }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 500 }}>
                    {studioData.studioName}
                  </Typography>
                  <IconButton
                    onClick={() => setEditingName(true)}
                    size="small"
                    sx={{
                      ml: 2,
                      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.06)",
                      "&:hover": {
                        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                      },
                    }}
                    color="primary"
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                </MotionBox>
              )}
            </AnimatePresence>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ mb: 0 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
              Email Address
            </Typography>
            <AnimatePresence mode="wait">
              {editingEmail ? (
                <MotionBox
                  key="edit-email"
                  component="form"
                  onSubmit={handleSaveEmail}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  sx={{ display: "flex", gap: 1 }}
                >
                  <TextField
                    fullWidth
                    value={tempEmail}
                    onChange={(e) => setTempEmail(e.target.value)}
                    variant="outlined"
                    size="small"
                    autoFocus
                    sx={{
                      bgcolor: "background.paper",
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    size="small"
                    startIcon={<CheckCircle />}
                    sx={{
                      minWidth: 100,
                      borderRadius: 2,
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
                    }}
                  >
                    Save
                  </Button>
                </MotionBox>
              ) : (
                <MotionBox
                  key="display-email"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  sx={{ display: "flex", alignItems: "center" }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      flexGrow: 1,
                      p: 1.5,
                      bgcolor: theme.palette.grey[50],
                      borderRadius: 2,
                      border: "1px solid rgba(0, 0, 0, 0.04)",
                    }}
                  >
                    <Typography>{studioData.studioEmail}</Typography>
                  </Paper>
                  <IconButton
                    onClick={() => setEditingEmail(true)}
                    size="small"
                    sx={{
                      ml: 1.5,
                      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.06)",
                      "&:hover": {
                        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                      },
                    }}
                    color="primary"
                  >
                    <Edit />
                  </IconButton>
                </MotionBox>
              )}
            </AnimatePresence>
          </Box>
        </CardContent>
      </MotionCard>

      {/* Security Section */}
      <MotionCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        elevation={0}
        sx={{
          borderRadius: 3,
          boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.05)",
          border: "1px solid rgba(0, 0, 0, 0.05)",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Typography
            variant="h6"
            sx={{ mb: 3, fontWeight: 600, color: theme.palette.text.primary }}
          >
            Security & Privacy
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Lock />}
              onClick={() => setPasswordDialogOpen(true)}
              sx={{
                justifyContent: "flex-start",
                p: 1.5,
                borderRadius: 2,
                borderColor: theme.palette.grey[300],
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                "&:hover": {
                  borderColor: theme.palette.primary.main,
                  bgcolor: theme.palette.grey[50],
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                },
              }}
            >
              Change Password
            </Button>
          </Box>

          <Box>
            <Button
              fullWidth
              variant="outlined"
              color="error"
              startIcon={<Delete />}
              onClick={() => setDeleteDialogOpen(true)}
              sx={{
                justifyContent: "flex-start",
                p: 1.5,
                borderRadius: 2,
                borderColor: theme.palette.error.light,
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                "&:hover": {
                  borderColor: theme.palette.error.main,
                  bgcolor: "#fff5f5",
                  boxShadow: "0 4px 12px rgba(239, 83, 80, 0.08)",
                },
              }}
            >
              Delete Account
            </Button>
          </Box>
        </CardContent>
      </MotionCard>

      {/* Delete Account Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            minWidth: 320,
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600, pt: 3 }}>
          Delete Studio Account
        </DialogTitle>
        <DialogContent>
          <Typography
            variant="body1"
            sx={{ color: theme.palette.text.secondary }}
          >
            Are you sure you want to delete your studio account? This action
            cannot be undone and all your data will be permanently lost.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            variant="outlined"
            sx={{
              borderRadius: 2,
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
              textTransform: "none",
              fontWeight: 500,
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteAccount}
            color="error"
            variant="contained"
            startIcon={<Delete />}
            sx={{
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(239, 83, 80, 0.15)",
              textTransform: "none",
              fontWeight: 500,
            }}
          >
            Delete Account
          </Button>
        </DialogActions>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog
        open={passwordDialogOpen}
        onClose={() => setPasswordDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            minWidth: 320,
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600, pt: 3 }}>
          Change Password
        </DialogTitle>
        <form onSubmit={handlePasswordChange}>
          <DialogContent>
            <TextField
              fullWidth
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              variant="outlined"
              size="medium"
              margin="normal"
              required
              inputProps={{ minLength: 6 }}
              helperText="Password must be at least 6 characters"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                },
              }}
            />
            <TextField
              fullWidth
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              variant="outlined"
              size="medium"
              margin="normal"
              required
              error={confirmPassword !== "" && confirmPassword !== newPassword}
              helperText={
                confirmPassword !== "" && confirmPassword !== newPassword
                  ? "Passwords don't match"
                  : ""
              }
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                },
              }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 2 }}>
            <Button
              onClick={() => {
                setPasswordDialogOpen(false);
                setNewPassword("");
                setConfirmPassword("");
              }}
              sx={{
                borderRadius: 2,
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
                textTransform: "none",
                fontWeight: 500,
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={
                newPassword.length < 6 || newPassword !== confirmPassword
              }
              startIcon={<Lock />}
              sx={{
                borderRadius: 2,
                boxShadow: "0 4px 12px rgba(25, 118, 210, 0.15)",
                textTransform: "none",
                fontWeight: 500,
              }}
            >
              Update Password
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Success/Error Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 2 }}
          action={
            <IconButton
              size="small"
              aria-label="close"
              color="inherit"
              onClick={handleCloseSnackbar}
            >
              <Close fontSize="small" />
            </IconButton>
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Settings;
