import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Box,
  Button,
  CssBaseline,
  Divider,
  Grid,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  createTheme,
  ThemeProvider,
  styled,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Google,
  Facebook,
  Apple,
  Twitter,
  GitHub,
  LockOutlined,
  EmailOutlined,
} from "@mui/icons-material";
import { useNavigate } from "react-router";
import axios from "axios";

// Custom styled TextField
const CustomTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    "& fieldset": {
      borderColor: "#e2e8f0",
    },
    "&:hover fieldset": {
      borderColor: theme.palette.primary.light,
    },
    "&.Mui-focused fieldset": {
      borderColor: theme.palette.primary.main,
      borderWidth: "1px",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#64748b",
    "&.Mui-focused": {
      color: theme.palette.primary.main,
    },
  },
}));

const theme = createTheme({
  palette: {
    primary: {
      main: "#7c3aed", // Purple 600
      light: "#8b5cf6", // Purple 500
      dark: "#6d28d9", // Purple 700
    },
    secondary: {
      main: "#10b981", // Emerald 500
    },
    background: {
      default: "#f8fafc", // Slate 50
    },
    text: {
      primary: "#1e293b", // Slate 800
      secondary: "#64748b", // Slate 600
    },
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h5: {
      fontWeight: 700,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "12px",
          textTransform: "none",
          fontWeight: 600,
          padding: "10px 16px",
        },
        containedPrimary: {
          background: "linear-gradient(to right, #7c3aed, #8b5cf6)",
          boxShadow: "0 4px 6px -1px rgba(124, 58, 237, 0.3)",
          "&:hover": {
            background: "linear-gradient(to right, #6d28d9, #7c3aed)",
            boxShadow: "0 10px 15px -3px rgba(124, 58, 237, 0.3)",
          },
        },
        outlined: {
          borderWidth: "1.5px",
          "&:hover": {
            borderWidth: "1.5px",
          },
        },
      },
    },
  },
});

const socialLoginButtons = [
  { icon: <Google />, color: "#db4437", name: "Google" },
  { icon: <Apple />, color: "#000000", name: "Apple" },
  { icon: <GitHub />, color: "#333333", name: "GitHub" },
  { icon: <Facebook />, color: "#4267B2", name: "Facebook" },
];

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [activeField, setActiveField] = useState(null);

  const [error, setError] = useState(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!email || !password) {
      setError("Please enter both email and password");
      setOpenSnackbar(true);
      return;
    }

    try {
      const data = { email, password };
      const response = await axios.post("http://localhost:5000/Login", data);

      // Axios wraps the response data in a 'data' property
      const userData = response.data;

      if (userData.login === "error") {
        setError(userData.message || "Invalid email or password");
        setOpenSnackbar(true);
        return;
      }

      // Handle successful login
      console.log("Login successful", userData);

      // Store user data

      // Redirect based on user type
      if (userData.login === "Studio") {
        sessionStorage.setItem("sid", userData.id);
        navigate("/studio");
      } else if (userData.login === "User") {
        sessionStorage.setItem("uid", userData.id);
        navigate("/user/");
      } else if (userData.login === "Admin") {
        sessionStorage.setItem("aid", userData.id);
        navigate("/admin/allStudios");
      }
    } catch (err) {
      // Axios error handling
      if (err.response) {
        // The request was made and the server responded with a status code
        setError(err.response.data.message || "Login failed");
      } else if (err.request) {
        // The request was made but no response was received
        setError("No response from server");
      } else {
        // Something happened in setting up the request
        setError("Error setting up request");
      }
      setOpenSnackbar(true);
      console.error("Login error:", err);
    }
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  const pageVariants = {
    initial: { opacity: 0, scale: 0.9 },
    in: { opacity: 1, scale: 1 },
    out: { opacity: 0, scale: 1.1 },
  };

  const pageTransition = {
    type: "tween",
    ease: "anticipate",
    duration: 0.5,
  };

  const formVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  return (
    <ThemeProvider theme={theme}>
      <motion.div
        initial="initial"
        animate="in"
        exit="out"
        variants={pageVariants}
        transition={pageTransition}
        style={{
          background: theme.palette.background.default,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          overflow: "hidden", // Prevent potential overflow
        }}
      >
        <CssBaseline />
        <Snackbar
          open={openSnackbar}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity={error ? "error" : "success"}
            sx={{ width: "100%" }}
          >
            {error}
          </Alert>
        </Snackbar>
        <Grid
          container
          sx={{
            width: "100%",
            height: "100vh",
            margin: 0,
          }}
        >
          {/* Image Section */}
          <Grid
            item
            xs={12}
            md={6}
            sx={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1588699219474-fce022b9f633?q=80&w=1965&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
              backgroundSize: "cover", // Ensures the image covers the entire area
              backgroundPosition: "center", // Centers the image
              backgroundRepeat: "no-repeat", // Prevents image from repeating
              position: "relative",
              height: "100%", // Ensure full height
              minHeight: "100vh", // Minimum height of viewport
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                // background:
                //   "linear-gradient(135deg, rgba(124, 58, 237, 0.9) 0%, rgba(139, 92, 246, 0.8) 100%)",
              },
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                color: "white",
                textAlign: "center",
                zIndex: 10,
                width: "80%",
              }}
            >
              {/* Optional content can be uncommented */}
              {/* <Typography variant="h3" gutterBottom fontWeight={700}>
      Welcome Back
    </Typography>
    <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
      Sign in to access your personalized dashboard and continue your
      journey with us.
    </Typography> */}
            </motion.div>
          </Grid>

          {/* Login Form Section */}
          <Grid
            item
            xs={12}
            md={6}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "white",
              padding: { xs: 3, md: 6 },
            }}
          >
            <Box
              sx={{
                width: "100%",
                maxWidth: "500px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <motion.div
                initial="hidden"
                animate="visible"
                variants={formVariants}
                style={{ width: "100%" }}
              >
                <motion.div
                  variants={itemVariants}
                  style={{
                    textAlign: "center",
                    marginBottom: "2rem",
                  }}
                >
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "60px",
                      height: "60px",
                      borderRadius: "12px",
                      backgroundColor: "#f5f3ff",
                      mb: 2,
                    }}
                  >
                    <LockOutlined
                      sx={{
                        fontSize: 30,
                        color: "primary.main",
                      }}
                    />
                  </Box>
                  <Typography component="h1" variant="h5" fontWeight={700}>
                    Log to your account
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    Don't have an account?{" "}
                    <Button
                      color="primary"
                      size="small"
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        p: 0,
                        ml: 0.5,
                      }}
                      onClick={() => {
                        navigate("/register");
                      }}
                    >
                      Sign up
                    </Button>
                  </Typography>
                </motion.div>

                <Box
                  component="form"
                  noValidate
                  onSubmit={handleSubmit} // Add this
                  sx={{ width: "100%" }}
                >
                  <motion.div variants={itemVariants}>
                    <CustomTextField
                      margin="normal"
                      required
                      fullWidth
                      id="email"
                      label="Email Address"
                      name="email"
                      autoComplete="email"
                      autoFocus
                      onFocus={() => setActiveField("email")}
                      onBlur={() => setActiveField(null)}
                      onChange={(e) => setEmail(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailOutlined
                              color={
                                activeField === "email" ? "primary" : "disabled"
                              }
                            />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <CustomTextField
                      margin="normal"
                      required
                      fullWidth
                      name="password"
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      id="password"
                      autoComplete="current-password"
                      onFocus={() => setActiveField("password")}
                      onBlur={() => setActiveField(null)}
                      onChange={(e) => setPassword(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlined
                              color={
                                activeField === "password"
                                  ? "primary"
                                  : "disabled"
                              }
                            />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="toggle password visibility"
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                              sx={{
                                color:
                                  activeField === "password"
                                    ? "primary.main"
                                    : "action.active",
                              }}
                            >
                              {showPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        mt: 1,
                      }}
                    >
                      <Button
                        color="primary"
                        size="small"
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                        }}
                      >
                        Forgot password?
                      </Button>
                    </Box>
                  </motion.div>

                  <motion.div variants={itemVariants} style={{ width: "100%" }}>
                    <Button
                      component={motion.button}
                      type="submit"
                      fullWidth
                      variant="contained"
                      color="primary"
                      size="large"
                      whileHover={{
                        scale: 1.05,
                        transition: { duration: 0.2 },
                      }}
                      whileTap={{
                        scale: 0.95,
                        transition: { duration: 0.1 },
                      }}
                      sx={{
                        mt: 3,
                        mb: 2,
                        position: "relative",
                        overflow: "hidden",
                        boxShadow: "0 8px 15px rgba(124, 58, 237, 0.3)",
                        "&:hover": {
                          boxShadow: "0 12px 20px rgba(124, 58, 237, 0.4)",
                        },
                        "&::before": {
                          content: '""',
                          position: "absolute",
                          top: 0,
                          left: "-100%",
                          width: "100%",
                          height: "100%",
                          background:
                            "linear-gradient(120deg, transparent, rgba(255,255,255,0.3), transparent)",
                          transition: "all 0.6s ease",
                        },
                        "&:hover::before": {
                          left: "100%",
                        },
                        textTransform: "none",
                        fontWeight: 600,
                        letterSpacing: "0.5px",
                        padding: "12px 24px",
                        borderRadius: "16px",
                      }}
                    >
                      <motion.span
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        Log In
                      </motion.span>
                    </Button>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <Divider sx={{ my: 3 }}>
                      <Typography
                        color="text.secondary"
                        variant="body2"
                        sx={{ px: 2 }}
                      >
                        Or continue with
                      </Typography>
                    </Divider>

                    <Grid container spacing={2}>
                      {socialLoginButtons.map((social, index) => (
                        <Grid item xs={6} key={index}>
                          <Button
                            fullWidth
                            variant="outlined"
                            startIcon={social.icon}
                            sx={{
                              borderRadius: "12px",
                              borderColor: "#e2e8f0",
                              color: social.color,
                              "&:hover": {
                                borderColor: "#e2e8f0",
                                backgroundColor: "#f8fafc",
                              },
                            }}
                          >
                            {social.name}
                          </Button>
                        </Grid>
                      ))}
                    </Grid>
                  </motion.div>
                </Box>
              </motion.div>
            </Box>
          </Grid>
        </Grid>
      </motion.div>
    </ThemeProvider>
  );
};

export default Login;
