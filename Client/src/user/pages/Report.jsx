import React, { useState } from "react";
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  TextField,
  Container,
  Divider,
  IconButton,
  Paper,
  alpha,
  Grid,
} from "@mui/material";
import {
  ReportProblem as FlagIcon,
  ChatBubbleOutline as MessageIcon,
  InfoOutlined as InfoIcon,
  Close as CloseIcon,
  NotificationImportant as AlertIcon,
  DoNotDisturb as BlockIcon,
  Copyright as CopyrightIcon,
} from "@mui/icons-material";

const Report = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [reportDetails, setReportDetails] = useState("");

  const reportCategories = [
    {
      icon: <FlagIcon />,
      title: "Violent Content",
      description:
        "Graphic violence, extreme gore, or shocking material that goes beyond typical content warnings",
      color: "#f44336",
    },
    {
      icon: <MessageIcon />,
      title: "Harassment",
      description:
        "Persistent offensive, threatening, or discriminatory behavior targeting individuals or groups",
      color: "#2196f3",
    },
    {
      icon: <InfoIcon />,
      title: "Misinformation",
      description:
        "Deliberately misleading, deceptive, or manipulative content that could cause real-world harm",
      color: "#ff9800",
    },
    {
      icon: <AlertIcon />,
      title: "Explicit Content",
      description:
        "Highly inappropriate sexual content, pornographic material, or graphic sexual descriptions",
      color: "#9c27b0",
    },
    {
      icon: <BlockIcon />,
      title: "Spam or Scam",
      description:
        "Unsolicited promotional content, phishing attempts, or fraudulent communications",
      color: "#795548",
    },
    {
      icon: <CopyrightIcon />,
      title: "Copyright Violation",
      description:
        "Content that infringes on intellectual property rights or unauthorized use of copyrighted material",
      color: "#607d8b",
    },
  ];

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setOpenDialog(true);
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    setSelectedCategory(null);
    setReportDetails("");
  };

  const handleSubmitReport = () => {
    console.log("Report submitted:", {
      category: selectedCategory?.title,
      details: reportDetails,
    });
    handleDialogClose();
  };

  return (
    <Container
      maxWidth="xl"
      disableGutters
      sx={{
        height: "85vh",
        display: "flex",
        flexDirection: "column",
        p: 0,
      }}
    >
      {/* Header Section */}
      <Box
        sx={{
          p: 3,
          backgroundColor: "background.paper",
          borderBottom: "1px solid",
          borderColor: "divider",
          borderRadius: 4,
          mb: 2,
          mt : 2,
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            mb: 1.5,
          }}
        >
          Content Reporting
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{
            lineHeight: 1.6,
            maxWidth: "600px",
          }}
        >
          Help us maintain community standards by reporting inappropriate
          content. Select a category that best describes the issue you've
          encountered.
        </Typography>
      </Box>

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          p: 3,
          backgroundColor: "background.default",
          borderRadius: 4,
        }}
      >
        <Grid container spacing={3}>
          {reportCategories.map((category, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
              <Paper
                elevation={0}
                onClick={() => handleCategorySelect(category)}
                sx={{
                  height: "100%",
                  p: 2.5,
                  borderRadius: 4, // Increased border radius
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  border: "1px solid",
                  borderColor: alpha(category.color, 0.2),
                  backgroundColor: alpha(category.color, 0.03),
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: `0 6px 16px ${alpha(category.color, 0.15)}`,
                    backgroundColor: alpha(category.color, 0.06),
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  {React.cloneElement(category.icon, {
                    sx: {
                      fontSize: 32,
                      mr: 2,
                      color: category.color,
                    },
                  })}
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    sx={{ color: "text.primary" }}
                  >
                    {category.title}
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ lineHeight: 1.5 }}
                >
                  {category.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Dialog for Reporting */}
      <Dialog
        open={openDialog}
        onClose={handleDialogClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4, // Increased border radius
            maxHeight: "90vh",
            m: 0,
          },
        }}
        sx={{
          "& .MuiDialog-container": {
            alignItems: "flex-start",
            pt: 6,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            py: 2,
            px: 3,
            backgroundColor: alpha(selectedCategory?.color || "#2196f3", 0.08),
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
          }}
        >
          <Box display="flex" alignItems="center">
            {selectedCategory?.icon &&
              React.cloneElement(selectedCategory.icon, {
                sx: {
                  fontSize: 28,
                  mr: 2,
                  color: selectedCategory.color,
                },
              })}
            <Typography variant="h6" fontWeight={600}>
              {selectedCategory?.title}
            </Typography>
          </Box>
          <IconButton
            onClick={handleDialogClose}
            size="small"
            sx={{
              color: "text.secondary",
              "&:hover": {
                backgroundColor: "action.hover",
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ py: 3, px: 3 }}>
          <DialogContentText
            sx={{
              mb: 3,
              color: "text.secondary",
              lineHeight: 1.6,
            }}
          >
            {selectedCategory?.description}
          </DialogContentText>
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={6}
            variant="outlined"
            label="Additional details"
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Please provide specific details about the content you're reporting..."
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 3, // Rounded corners for text field
              },
              "& .MuiInputLabel-root": {
                color: selectedCategory?.color, // Dynamic label color
              },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: alpha(selectedCategory?.color || "#2196f3", 0.5), // Dynamic border color
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: selectedCategory?.color, // Dynamic hover border color
              },
              "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: selectedCategory?.color, // Dynamic focus border color
              },
            }}
          />
        </DialogContent>

        <Divider />

        <DialogActions sx={{ py: 2, px: 3 }}>
          <Button
            onClick={handleDialogClose}
            sx={{
              px: 3,
              borderRadius: 2, // Rounded corners
              "&:hover": {
                backgroundColor: "action.hover",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmitReport}
            variant="contained"
            disabled={!reportDetails.trim()}
            sx={{
              px: 3,
              borderRadius: 2, // Rounded corners
              backgroundColor: selectedCategory?.color,
              "&:hover": {
                backgroundColor: selectedCategory?.color,
                opacity: 0.9,
              },
              "&.Mui-disabled": {
                backgroundColor: "action.disabledBackground",
              },
            }}
          >
            Submit Report
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Report;
