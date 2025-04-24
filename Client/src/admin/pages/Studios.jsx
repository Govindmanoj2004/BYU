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
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import BusinessIcon from "@mui/icons-material/Business";
import EmailIcon from "@mui/icons-material/Email";
import { alpha } from "@mui/material/styles";

const Studios = () => {
  const [studios, setStudios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedStudio, setSelectedStudio] = useState(null);

  // Fetch all studios on component mount
  useEffect(() => {
    const fetchStudios = async () => {
      try {
        const response = await axios.get("http://localhost:5000/allStudios");
        setStudios(response.data);
      } catch (err) {
        setError("Failed to fetch studios");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudios();
  }, []);

  // Handle delete confirmation dialog
  const handleDeleteClick = (studio) => {
    setSelectedStudio(studio);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedStudio(null);
  };

  // Handle studio deletion
  const handleDeleteConfirm = async () => {
    if (!selectedStudio) return;

    try {
      await axios.delete(
        `http://localhost:5000/DeleteStudio/${selectedStudio._id}`
      );
      setStudios(studios.filter((studio) => studio._id !== selectedStudio._id));
    } catch (err) {
      setError("Failed to delete studio");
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
          <BusinessIcon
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
            Studio Management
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
          ) : studios.length === 0 ? (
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
                No studios found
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
                <Table sx={{ minWidth: 650 }} aria-label="studios table">
                  <TableHead>
                    <TableRow
                      sx={{
                        bgcolor: (theme) =>
                          alpha(theme.palette.background.default, 0.7),
                      }}
                    >
                      <TableCell sx={{ fontWeight: "medium" }}>
                        Studio Name
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: "medium" }}>
                        Email
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: "medium" }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {studios.map((studio) => (
                      <TableRow
                        key={studio._id}
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                          "&:hover": {
                            bgcolor: (theme) =>
                              alpha(theme.palette.primary.main, 0.04),
                          },
                          transition: "background-color 0.2s ease",
                        }}
                      >
                        <TableCell component="th" scope="row" sx={{ py: 1.5 }}>
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <Chip
                              size="small"
                              label={studio.studioName.charAt(0).toUpperCase()}
                              sx={{
                                mr: 2,
                                bgcolor: (theme) =>
                                  alpha(theme.palette.primary.main, 0.15),
                                color: "primary.main",
                                fontWeight: "bold",
                              }}
                            />
                            <Typography variant="body1">
                              {studio.studioName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "flex-end",
                              alignItems: "center",
                            }}
                          >
                            <EmailIcon
                              fontSize="small"
                              sx={{
                                mr: 1,
                                color: "text.secondary",
                                opacity: 0.7,
                              }}
                            />
                            <Typography variant="body2">
                              {studio.studioEmail}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            aria-label="delete"
                            onClick={() => handleDeleteClick(studio)}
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
            <Typography variant="h6">Delete Studio</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete{" "}
            <strong>{selectedStudio?.studioName}</strong>? This action cannot be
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

export default Studios;
