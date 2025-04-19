import React from "react";
import {
  Box,
  Typography,
  Container,
  Grid,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useTheme,
  alpha,
} from "@mui/material";
import {
  PlayCircleOutline as VideoIcon,
  Share as ShareIcon,
  Security as SecurityIcon,
  Groups as CommunityIcon,
  Check as CheckIcon,
  Star as StarIcon,
  LocalPolice as PolicyIcon,
  CameraAlt as CreatorIcon,
  TrendingUp as GrowthIcon,
  AccessTime as TimeIcon,
} from "@mui/icons-material";

const About = () => {
  const theme = useTheme();

  const features = [
    {
      icon: <VideoIcon />,
      title: "Endless Entertainment",
      description:
        "Discover millions of videos across countless genres and topics. From educational content to entertainment, there's something for everyone.",
      color: theme.palette.primary.main,
    },
    {
      icon: <ShareIcon />,
      title: "Share & Connect",
      description:
        "Easily share your favorite videos, create playlists, and connect with creators and viewers from around the world.",
      color: theme.palette.success.main,
    },
    {
      icon: <SecurityIcon />,
      title: "Safe & Responsible",
      description:
        "We prioritize user safety with robust content moderation, age restrictions, and community guidelines.",
      color: theme.palette.warning.main,
    },
    {
      icon: <CommunityIcon />,
      title: "Creator Community",
      description:
        "Empower creators with tools to share their passion, monetize content, and build meaningful audiences.",
      color: theme.palette.secondary.main,
    },
  ];

  const creatorBenefits = [
    "Monetization Opportunities",
    "Advanced Analytics",
    "Content Protection",
    "Global Reach",
    "Community Support",
  ];

  const platformValues = [
    {
      icon: <PolicyIcon />,
      title: "Transparency",
      description:
        "We believe in open communication and clear policies that protect both creators and viewers.",
    },
    {
      icon: <CreatorIcon />,
      title: "Creativity",
      description:
        "Empowering individuals to express themselves and share their unique perspectives.",
    },
    {
      icon: <GrowthIcon />,
      title: "Innovation",
      description:
        "Continuously improving our platform with cutting-edge features and technologies.",
    },
    {
      icon: <TimeIcon />,
      title: "Accessibility",
      description:
        "Making content available to everyone, anytime, anywhere in the world.",
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      {/* Hero Section */}
      <Box
        sx={{
          p: 6,
          mb: 3,
          borderRadius: 4,
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: "common.white",
          textAlign: "center",
        }}
      >
        <Typography
          variant="h2"
          component="h1"
          sx={{
            fontWeight: 800,
            mb: 3,
            fontSize: { xs: "2.5rem", md: "3.5rem" },
          }}
        >
          About Our Platform
        </Typography>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 400,
            maxWidth: "800px",
            mx: "auto",
          }}
        >
          We're building a global community where creativity meets connection.
          Our platform empowers creators and viewers to share, learn, and
          explore.
        </Typography>
      </Box>

      {/* Features Grid */}
      <Box sx={{ mb: 8 }}>
        <Box
          sx={{
            mb: 4,
            display: "flex",
            justifyContent: "center",
            position: "relative",
            "&::before, &::after": {
              content: '""',
              flex: 1,
              height: "1px",
              backgroundColor: "divider",
              alignSelf: "center",
              mx: 2,
            },
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 500,
              color: "text.primary",
              letterSpacing: "0.03em",
              px: 2,
              position: "relative",
              "&::before": {
                content: '""',
                position: "absolute",
                bottom: -8,
                left: "50%",
                transform: "translateX(-50%)",
                width: 40,
                height: 2,
                backgroundColor: "primary.main",
              },
            }}
          >
            Why Choose Our Platform
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Paper
                elevation={0}
                sx={{
                  height: "100%",
                  p: 4,
                  borderRadius: 3,
                  border: "1px solid",
                  borderColor: "divider",
                  backgroundColor: "background.paper",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: `0 8px 24px ${alpha(feature.color, 0.1)}`,
                    borderColor: alpha(feature.color, 0.3),
                  },
                }}
              >
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    bgcolor: alpha(feature.color, 0.1),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 3,
                  }}
                >
                  {React.cloneElement(feature.icon, {
                    sx: {
                      fontSize: 32,
                      color: feature.color,
                    },
                  })}
                </Box>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 700,
                    color: "text.primary",
                    mb: 2,
                  }}
                >
                  {feature.title}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ lineHeight: 1.6 }}
                >
                  {feature.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Creator Benefits */}
      <Box
        sx={{
          p: 6,
          mb: 8,
          borderRadius: 3,
          backgroundColor: alpha(theme.palette.primary.light, 0.05),
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            mb: 4,
            textAlign: "center",
          }}
        >
          Creator Benefits
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 3,
                color: "text.primary",
              }}
            >
              Comprehensive tools and opportunities:
            </Typography>
            <List disablePadding>
              {creatorBenefits.map((benefit, index) => (
                <ListItem
                  key={index}
                  disableGutters
                  sx={{
                    py: 1.5,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <CheckIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="body1" fontWeight={500}>
                        {benefit}
                      </Typography>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 3,
                color: "text.primary",
              }}
            >
              Exclusive platform features:
            </Typography>
            <List disablePadding>
              <ListItem
                disableGutters
                sx={{
                  py: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <StarIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="body1" fontWeight={500}>
                      Advanced Monetization
                    </Typography>
                  }
                  secondary="Multiple revenue streams beyond traditional ad sharing"
                />
              </ListItem>
              <ListItem
                disableGutters
                sx={{
                  py: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <StarIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="body1" fontWeight={500}>
                      Audience Insights
                    </Typography>
                  }
                  secondary="Detailed analytics to understand and grow your audience"
                />
              </ListItem>
            </List>
          </Grid>
        </Grid>
      </Box>

      {/* Our Values */}
      <Box sx={{ mb: 8 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            mb: 6,
            textAlign: "center",
          }}
        >
          Our Core Values
        </Typography>
        <Grid container spacing={4}>
          {platformValues.map((value, index) => (
            <Grid item xs={12} md={3} key={index}>
              <Box
                sx={{
                  textAlign: "center",
                  p: 3,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 3,
                  }}
                >
                  {React.cloneElement(value.icon, {
                    sx: {
                      fontSize: 36,
                      color: theme.palette.primary.main,
                    },
                  })}
                </Box>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 700,
                    color: "text.primary",
                    mb: 2,
                  }}
                >
                  {value.title}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ lineHeight: 1.7 }}
                >
                  {value.description}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Mission Statement */}
      <Box
        sx={{
          p: 6,
          mb: 4,
          borderRadius: 3,
          backgroundColor: alpha(theme.palette.secondary.light, 0.05),
          border: "1px solid",
          borderColor: "divider",
          textAlign: "center",
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            mb: 3,
          }}
        >
          Our Mission
        </Typography>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 400,
            lineHeight: 1.7,
            maxWidth: "800px",
            mx: "auto",
            color: "text.secondary",
          }}
        >
          To create an open platform that democratizes content creation, fosters
          global connections, and provides a space for diverse voices to be
          heard, learned from, and celebrated.
        </Typography>
      </Box>
    </Container>
  );
};

export default About;
