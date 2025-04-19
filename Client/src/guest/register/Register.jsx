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
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Google,
  Facebook,
  Apple,
  GitHub,
  LockOutlined,
  EmailOutlined,
  PersonOutlined,
} from "@mui/icons-material";
import axios from "axios";
import { useNavigate } from "react-router";

// Custom styled TextField with optimized transitions
const CustomTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    transition: "all 0.3s ease-in-out",
    "& fieldset": {
      borderColor: "#e2e8f0",
      transition: "border-color 0.3s ease-in-out",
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
    transition: "color 0.3s ease-in-out",
    "&.Mui-focused": {
      color: theme.palette.primary.main,
    },
  },
  "& .MuiInputBase-input": {
    transition: "caret-color 0.3s ease-in-out",
    caretColor: theme.palette.primary.main,
  },
}));

// Custom styled toggle container
const ToggleContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  width: "100%",
  borderRadius: "12px",
  backgroundColor: "#f5f3ff",
  padding: "4px",
  margin: "16px 0",
  position: "relative",
}));

const ToggleOption = styled(Button)(({ theme, $active }) => ({
  flex: 1,
  borderRadius: "8px",
  padding: "10px 16px",
  textTransform: "none",
  fontWeight: 600,
  zIndex: 1,
  color: $active === "true" ? "white" : theme.palette.text.secondary,
  transition: "all 0.3s ease",
  position: "relative",
  "&:hover": {
    color: $active === "true" ? "white" : theme.palette.primary.main,
  },
}));

const ActiveIndicator = styled(Box)(({ theme, position }) => ({
  position: "absolute",
  top: "4px",
  left: position === "left" ? "4px" : "calc(50% + 4px)",
  width: "calc(50% - 8px)",
  height: "calc(100% - 8px)",
  borderRadius: "8px",
  background: "linear-gradient(to right, #7c3aed, #8b5cf6)",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
}));

const theme = createTheme({
  palette: {
    primary: {
      main: "#7c3aed",
      light: "#8b5cf6",
      dark: "#6d28d9",
    },
    secondary: {
      main: "#10b981",
    },
    background: {
      default: "#f8fafc",
    },
    text: {
      primary: "#1e293b",
      secondary: "#64748b",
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

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const [userType, setUserType] = useState("user");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleFieldFocus = (fieldName) => {
    setActiveField(fieldName);
  };

  const handleFieldBlur = () => {
    setActiveField(null);
  };

  const handleUserTypeChange = (type) => {
    setUserType(type);
    setError(null); // Clear error when switching user type
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    setError(null); // Clear error when typing
  };

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const data =
        userType === "user"
          ? {
              userName: formData.name,
              userEmail: formData.email,
              userPassword: formData.password,
            }
          : {
              studioName: formData.name,
              studioEmail: formData.email,
              studioPassword: formData.password,
            };

      const endpoint = userType === "user" ? "/SignupUser" : "/SignupStudio";
      const res = await axios.post(`http://localhost:5000${endpoint}`, data);
      console.log(res.data);
      // alert(
      //   `${
      //     userType.charAt(0).toUpperCase() + userType.slice(1)
      //   } registered successfully!`
      // );
      
      navigate("/guest/login")
      setFormData({ name: "", email: "", password: "" });
    } catch (error) {
      console.error("Error registering:", error);
      setError(
        error.response?.data?.errors?.[0]?.msg ||
          "Registration failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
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
        }}
      >
        <CssBaseline />
        <Grid container sx={{ height: "100vh" }}>
          <Grid
            item
            xs={false}
            md={6}
            sx={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1588699219474-fce022b9f633?q=80&w=1965&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              position: "relative",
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
              {/* Optional: Add welcome message here */}
            </motion.div>
          </Grid>
          <Grid
            item
            xs={12}
            md={6}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "white",
              overflowY: "hidden",
              p: { xs: 4, md: 8 },
            }}
          >
            <Box sx={{ width: "100%", maxWidth: "500px" }}>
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
                    Create an account
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    Already have an account?{" "}
                    <Button
                      color="primary"
                      size="small"
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        p: 0,
                        ml: 0.5,
                      }}
                    >
                      Sign in
                    </Button>
                  </Typography>
                </motion.div>

                {error && (
                  <motion.div
                    variants={itemVariants}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Typography
                      color="error"
                      sx={{ mb: 2, textAlign: "center" }}
                    >
                      {error}
                    </Typography>
                  </motion.div>
                )}

                <Box
                  component="form"
                  noValidate
                  sx={{ width: "100%" }}
                  onSubmit={handleSubmit}
                >
                  {/* Custom toggle */}
                  <motion.div variants={itemVariants}>
                    <ToggleContainer>
                      <ActiveIndicator
                        position={userType === "user" ? "left" : "right"}
                      />
                      <ToggleOption
                        $active={userType === "user" ? "true" : "false"}
                        onClick={() => handleUserTypeChange("user")}
                      >
                        User Signup
                      </ToggleOption>
                      <ToggleOption
                        $active={userType === "studio" ? "true" : "false"}
                        onClick={() => handleUserTypeChange("studio")}
                      >
                        Creator Signup
                      </ToggleOption>
                    </ToggleContainer>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <CustomTextField
                      margin="normal"
                      required
                      fullWidth
                      id="name"
                      label={userType === "user" ? "Full Name" : "Studio Name"}
                      name="name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      onFocus={() => handleFieldFocus("name")}
                      onBlur={handleFieldBlur}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonOutlined
                              color={
                                activeField === "name" ? "primary" : "disabled"
                              }
                              sx={{
                                transition: "color 0.3s ease-in-out",
                                color:
                                  activeField === "name"
                                    ? theme.palette.primary.main
                                    : "action.disabled",
                              }}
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
                      id="email"
                      label="Email Address"
                      name="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      onFocus={() => handleFieldFocus("email")}
                      onBlur={handleFieldBlur}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailOutlined
                              color={
                                activeField === "email" ? "primary" : "disabled"
                              }
                              sx={{
                                transition: "color 0.3s ease-in-out",
                                color:
                                  activeField === "email"
                                    ? theme.palette.primary.main
                                    : "action.disabled",
                              }}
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
                      autoComplete="new-password"
                      value={formData.password}
                      onChange={handleInputChange}
                      onFocus={() => handleFieldFocus("password")}
                      onBlur={handleFieldBlur}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlined
                              color={
                                activeField === "password"
                                  ? "primary"
                                  : "disabled"
                              }
                              sx={{
                                transition: "color 0.3s ease-in-out",
                                color:
                                  activeField === "password"
                                    ? theme.palette.primary.main
                                    : "action.disabled",
                              }}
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

                  <motion.div variants={itemVariants} style={{ width: "100%" }}>
                    <Button
                      component={motion.button}
                      type="submit"
                      fullWidth
                      variant="contained"
                      color="primary"
                      size="large"
                      disabled={isSubmitting}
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
                        {isSubmitting ? "Signing Up..." : "Sign Up"}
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

export default RegisterPage;
