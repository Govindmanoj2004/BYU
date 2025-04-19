import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Badge,
  TextField,
  InputAdornment,
} from "@mui/material";
import {
  Search as SearchIcon,
  NotificationsOutlined as NotificationsIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

const Navbar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <Box
      component="nav"
      sx={{
        margin: "10px",
        display: "flex",
        flex: 1,
        gap: "20px",
        alignItems: "center",
        justifyContent: "space-between",
        height: "72px",
        padding: "0 20px",
        color: "#222222",
        background: "#ffffff",
        border: "none",
        borderRadius: "15px",
        boxShadow: "0px 4px 15px rgba(0, 0, 0, 0.2)",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Logo */}
      <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <Typography
          variant="h6"
          sx={{
            fontSize: "20px",
            fontWeight: 400,
          }}
        >
          BYU
        </Typography>
      </Box>

      {/* Navigation Actions */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "20px",
          paddingLeft: "20px",
        }}
      >
        {/* Search */}
        {isSearchOpen ? (
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search..."
            autoFocus
            sx={{
              width: "300px",
              "& .MuiOutlinedInput-root": {
                height: "40px",
                backgroundColor: "#f2f2f2",
                borderRadius: "15px",
                "& input": {
                  padding: "0 15px",
                  height: "100%",
                },
              },
              "& .MuiOutlinedInput-notchedOutline": {
                border: "none",
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#9d9d9d" }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={() => setIsSearchOpen(false)}
                    size="small"
                  >
                    <CloseIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        ) : (
          <IconButton
            onClick={() => setIsSearchOpen(true)}
            sx={{ color: "text.secondary" }}
          >
            <SearchIcon />
          </IconButton>
        )}

        {/* Notifications */}
        <IconButton>
          <Badge badgeContent={4} color="primary">
            <NotificationsIcon sx={{ color: "black" }} />
          </Badge>
        </IconButton>

        {/* Profile Avatar */}
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: "lightblue",
          }}
        >
          G
        </Avatar>
      </Box>
    </Box>
  );
};

export default Navbar;
