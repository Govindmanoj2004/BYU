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
import { Edit, Lock, Delete, CheckCircle, Close } from "@mui/icons-material";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

const MotionBox = motion(Box);
const MotionCard = motion(Card);

const Settings = () => {
  const theme = useTheme();
  const [user, setUser] = useState({
    name: "",
    email: "",
  });
  const [editingEmail, setEditingEmail] = useState(false);
  const [tempEmail, setTempEmail] = useState("");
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

  const userId = sessionStorage.getItem("uid");

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (!userId) {
          window.location.href = "/login";
          return;
        }

        setLoading(true);
        const response = await axios.get(
          `http://localhost:5000/api/user/id/${userId}`
        );
        const username = response.data.userEmail.split("@")[0];
        setUser({
          name: username,
          email: response.data.userEmail,
        });
        setTempEmail(response.data.userEmail);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching user data:", error);
        setSnackbar({
          open: true,
          message: "Failed to load user data",
          severity: "error",
        });
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userId]);

  const handleSaveEmail = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/user/id/${userId}`, {
        userEmail: tempEmail,
      });

      const username = tempEmail.split("@")[0];
      setUser({
        name: username,
        email: tempEmail,
      });
      setEditingEmail(false);
      setSnackbar({
        open: true,
        message: "Email updated successfully",
        severity: "success",
      });
    } catch (error) {
      console.error("Error updating email:", error);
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
      await axios.patch(
        `http://localhost:5000/api/user/password/id/${userId}`,
        { userPassword: newPassword }
      );
      setPasswordDialogOpen(false);
      setNewPassword("");
      setConfirmPassword("");
      setSnackbar({
        open: true,
        message: "Password updated successfully",
        severity: "success",
      });
    } catch (error) {
      console.error("Error updating password:", error);
      setSnackbar({
        open: true,
        message: "Failed to update password",
        severity: "error",
      });
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/user/id/${userId}`);
      sessionStorage.clear();
      window.location.href = "/login";
    } catch (error) {
      console.error("Error deleting account:", error);
      setSnackbar({
        open: true,
        message: "Failed to delete account",
        severity: "error",
      });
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
            Loading user data...
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <MotionBox
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        sx={{ textAlign: "center", mb: 5 }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1.5 }}>
          Account Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your profile information
        </Typography>
      </MotionBox>

      {/* Profile Section */}
      <MotionCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        elevation={0}
        sx={{
          mb: 4,
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.05)",
          border: "1px solid rgba(0, 0, 0, 0.05)",
        }}
      >
        <CardContent sx={{ p: 4 }}>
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
                mb: 2,
                bgcolor: theme.palette.primary.main,
                boxShadow: "0 6px 16px rgba(0, 0, 0, 0.08)",
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h5" sx={{ fontWeight: 500 }}>
              {user.name}
            </Typography>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ mb: 0 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
              Email Address
            </Typography>
            <AnimatePresence mode="wait">
              {editingEmail ? (
                <MotionBox
                  key="edit"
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
                  key="display"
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
                    <Typography>{user.email}</Typography>
                  </Paper>
                  <IconButton
                    onClick={() => setEditingEmail(true)}
                    size="small"
                    sx={{
                      ml: 1,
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
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
            Security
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
        <DialogTitle sx={{ fontWeight: 500, pt: 3 }}>
          Delete Account
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Are you sure you want to delete your account? This action cannot be
            undone and all your data will be permanently lost.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            variant="outlined"
            sx={{
              borderRadius: 2,
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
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
        <DialogTitle sx={{ fontWeight: 500, pt: 3 }}>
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
