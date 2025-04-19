import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Avatar,
  Container,
  Paper,
  IconButton,
  Divider,
  useTheme,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { motion } from "framer-motion";
import {
  Edit,
  Save,
  Cancel,
  Lock,
  Delete,
  CameraAlt,
  SecurityOutlined,
} from "@mui/icons-material";

const Settings = () => {
  const theme = useTheme();
  const [userData, setUserData] = useState({
    name: "John Doe",
    email: "johndoe@example.com",
    profilePicture: "/path/to/default/avatar.png",
  });

  const [editMode, setEditMode] = useState({
    name: false,
    email: false,
  });

  const [tempData, setTempData] = useState({ ...userData });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleEditToggle = (field) => {
    setEditMode((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTempData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = (field) => {
    setUserData((prev) => ({
      ...prev,
      [field]: tempData[field],
    }));
    handleEditToggle(field);
  };

  const handleCancel = (field) => {
    setTempData((prev) => ({
      ...prev,
      [field]: userData[field],
    }));
    handleEditToggle(field);
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUserData((prev) => ({
          ...prev,
          profilePicture: event.target.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const EditableField = ({ label, value, name, multiline = false }) => {
    const isEditing = editMode[name];
    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", mt: 0.5 }}>
          {isEditing ? (
            <>
              <TextField
                fullWidth
                name={name}
                value={tempData[name]}
                onChange={handleInputChange}
                variant="outlined"
                size="small"
                multiline={multiline}
                rows={multiline ? 3 : 1}
                sx={{ mr: 2 }}
              />
              <Box sx={{ display: "flex", gap: 1 }}>
                <IconButton
                  onClick={() => handleSave(name)}
                  color="primary"
                  size="small"
                >
                  <Save fontSize="small" />
                </IconButton>
                <IconButton
                  onClick={() => handleCancel(name)}
                  color="error"
                  size="small"
                >
                  <Cancel fontSize="small" />
                </IconButton>
              </Box>
            </>
          ) : (
            <>
              <Typography
                variant="body1"
                sx={{
                  flexGrow: 1,
                  fontWeight: 500,
                  color: value ? "inherit" : "text.secondary",
                }}
              >
                {value || `No ${label.toLowerCase()} added`}
              </Typography>
              <IconButton
                onClick={() => handleEditToggle(name)}
                size="small"
                sx={{
                  color: theme.palette.text.secondary,
                  "&:hover": {
                    color: theme.palette.primary.main,
                  },
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </>
          )}
        </Box>
      </Box>
    );
  };

  const ProfileSection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          mb: 3,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Grid container spacing={4} alignItems="flex-start">
            <Grid item xs={12} sm={4} sx={{ textAlign: "center" }}>
              <Box sx={{ position: "relative", display: "inline-block" }}>
                <Avatar
                  src={userData.profilePicture}
                  sx={{
                    width: 150,
                    height: 150,
                    border: `3px solid ${theme.palette.primary.main}`,
                    boxShadow: theme.shadows[4],
                  }}
                />
                <IconButton
                  component="label"
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    bgcolor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                    "&:hover": {
                      bgcolor: theme.palette.action.hover,
                    },
                  }}
                >
                  <CameraAlt fontSize="small" />
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleProfilePictureChange}
                  />
                </IconButton>
              </Box>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Profile Information
              </Typography>

              <EditableField
                label="Full Name"
                value={userData.name}
                name="name"
              />

              <EditableField
                label="Email Address"
                value={userData.email}
                name="email"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </motion.div>
  );

  const AccountSettingsSection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Account Settings
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Box
                sx={{
                  p: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 2,
                }}
              >
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 500 }}>
                  <SecurityOutlined
                    sx={{
                      verticalAlign: "middle",
                      mr: 1,
                      color: theme.palette.primary.main,
                    }}
                  />
                  Password
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<Lock />}
                  fullWidth
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                  }}
                >
                  Change Password
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box
                sx={{
                  p: 2,
                  border: `1px solid ${theme.palette.error.light}`,
                  borderRadius: 2,
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    mb: 2,
                    fontWeight: 500,
                    color: theme.palette.error.main,
                  }}
                >
                  <Delete
                    sx={{
                      verticalAlign: "middle",
                      mr: 1,
                      color: theme.palette.error.main,
                    }}
                  />
                  Danger Zone
                </Typography>
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  onClick={() => setDeleteDialogOpen(true)}
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                  }}
                >
                  Delete Account
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Delete Account Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: 4,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Delete Account</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Are you sure you want to delete your account? This action cannot be
            undone.
          </Typography>
          <Typography variant="body2" color="error">
            All your data, including profile information and settings, will be
            permanently removed.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            variant="outlined"
            color="secondary"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button variant="contained" color="error" sx={{ borderRadius: 2 }}>
            Confirm Delete
          </Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Box sx={{ textAlign: "center", mb: 6 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            letterSpacing: -0.5,
            color: theme.palette.text.primary,
          }}
        >
          Account Settings
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
          Manage your profile and account preferences
        </Typography>
      </Box>

      <ProfileSection />
      <AccountSettingsSection />
    </Container>
  );
};

export default Settings;
