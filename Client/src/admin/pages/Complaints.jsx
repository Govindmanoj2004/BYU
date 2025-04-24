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
  Container,
  Divider,
  Chip,
  Avatar,
  Tooltip,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Report as ReportIcon,
  Person as PersonIcon,
  Theaters as StudioIcon,
  Videocam as VideoIcon,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";

const Complaints = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  // Fetch all reports on component mount
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await axios.get("http://localhost:5000/allReports");
        setReports(response.data);
      } catch (err) {
        setError("Failed to fetch reports. Please try again later.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  // Handle delete confirmation dialog
  const handleDeleteClick = (report) => {
    setSelectedReport(report);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedReport(null);
  };

  // Handle report deletion
  const handleDeleteConfirm = async () => {
    if (!selectedReport) return;

    try {
      await axios.delete(
        `http://localhost:5000/Adminreport/${selectedReport._id}`
      );
      setReports(reports.filter((report) => report._id !== selectedReport._id));
    } catch (err) {
      setError("Failed to delete report. Please try again.");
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
            bgcolor: (theme) => alpha(theme.palette.error.main, 0.04),
          }}
        >
          <ReportIcon sx={{ mr: 2, color: "error.main" }} />
          <Typography
            variant="h5"
            component="h1"
            fontWeight="medium"
            color="error.main"
          >
            Video Complaints
          </Typography>
        </Box>

        <Divider />

        {error && (
          <Box sx={{ p: 2 }}>
            <Alert
              severity="error"
              variant="outlined"
              sx={{ borderRadius: 1 }}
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
          ) : reports.length === 0 ? (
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
                No complaints found
              </Typography>
            </Box>
          ) : (
            <Fade in={!loading}>
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{ borderRadius: 1, overflow: "hidden" }}
              >
                <Table sx={{ minWidth: 650 }} aria-label="complaints table">
                  <TableHead>
                    <TableRow
                      sx={{
                        bgcolor: (theme) =>
                          alpha(theme.palette.background.default, 0.7),
                      }}
                    >
                      <TableCell sx={{ fontWeight: "medium" }}>
                        Reporter
                      </TableCell>
                      <TableCell sx={{ fontWeight: "medium" }}>
                        Reason
                      </TableCell>
                      <TableCell sx={{ fontWeight: "medium" }}>Video</TableCell>
                      <TableCell sx={{ fontWeight: "medium" }}>
                        Studio
                      </TableCell>
                      <TableCell sx={{ fontWeight: "medium" }}>Date</TableCell>
                      <TableCell align="right" sx={{ fontWeight: "medium" }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow
                        key={report._id}
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                          "&:hover": {
                            bgcolor: (theme) =>
                              alpha(theme.palette.error.main, 0.04),
                          },
                          transition: "background-color 0.2s ease",
                        }}
                      >
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <Avatar
                              sx={{
                                mr: 2,
                                bgcolor: (theme) =>
                                  alpha(theme.palette.error.main, 0.15),
                                color: "error.main",
                                width: 32,
                                height: 32,
                              }}
                            >
                              {report.userId?.userName?.charAt(0) || "?"}
                            </Avatar>
                            <Typography variant="body2">
                              {report.userId?.userName || "Unknown User"}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box
                            sx={{ display: "flex", flexDirection: "column" }}
                          >
                            <Typography variant="subtitle2">
                              {report.reportReason || "No Reason Provided"}
                            </Typography>
                            <Tooltip
                              title={
                                report.reportDescription || "No description"
                              }
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                noWrap
                                sx={{ maxWidth: 200 }}
                              >
                                {report.reportDescription || "No description"}
                              </Typography>
                            </Tooltip>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Tooltip
                            title={
                              report.videoId?.videoTitle || "Unknown Video"
                            }
                          >
                            <Chip
                              icon={<VideoIcon fontSize="small" />}
                              label={
                                report.videoId?.videoTitle || "Unknown Video"
                              }
                              size="small"
                              variant="outlined"
                              sx={{
                                color: "text.secondary",
                                borderColor: (theme) =>
                                  alpha(theme.palette.text.secondary, 0.2),
                              }}
                            />
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Tooltip
                            title={
                              report.videoId?.studioId?.studioName ||
                              "Unknown Studio"
                            }
                          >
                            <Chip
                              icon={<StudioIcon fontSize="small" />}
                              label={
                                report.videoId?.studioId?.studioName ||
                                "Unknown Studio"
                              }
                              size="small"
                              variant="outlined"
                              sx={{
                                color: "text.secondary",
                                borderColor: (theme) =>
                                  alpha(theme.palette.text.secondary, 0.2),
                              }}
                            />
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" color="text.secondary">
                            {report.reportDate
                              ? new Date(report.reportDate).toLocaleString()
                              : "Unknown Date"}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Delete Complaint">
                            <IconButton
                              aria-label="delete"
                              onClick={() => handleDeleteClick(report)}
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
                          </Tooltip>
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
            <Typography variant="h6">Delete Complaint</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete the complaint from{" "}
            <strong>
              {selectedReport?.userId?.userName || "Unknown User"}
            </strong>{" "}
            about the video{" "}
            <strong>
              {selectedReport?.videoId?.videoTitle || "Unknown Video"}
            </strong>{" "}
            owned by{" "}
            <strong>
              {selectedReport?.videoId?.studioId?.studioName ||
                "Unknown Studio"}
            </strong>
            ?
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

export default Complaints;
