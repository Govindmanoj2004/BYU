import React, { useState, useEffect, useRef, useContext } from "react";
import {
  Box,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
  IconButton,
  Paper,
  Divider,
} from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { motion, AnimatePresence } from "framer-motion";
import { SocketContext } from "../../../socketConfig/socketContext";
import axios from "axios";
import moment from "moment";

const LiveChat = ({ streamId }) => {
  const { socket } = useContext(SocketContext);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const chatEndRef = useRef(null);
  const uid = sessionStorage.getItem("uid");

  useEffect(() => {
    if (!socket) return;

    socket.emit("joinRoom", { streamId });

    const handleMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };

    socket.on("messageServer", handleMessage);
    return () => socket.off("messageServer", handleMessage);
  }, [socket, streamId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    fetchChat();
  }, [streamId]);

  const fetchChat = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/AllChats/${streamId}`);
      setMessages(Array.isArray(res.data.messages) ? res.data.messages : []);
    } catch (error) {
      console.log("Error fetching chats.", error);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      const data = {
        userId: uid,
        message: newMessage,
        LiveId: streamId,
      };
      socket.emit("messageClient", data);
      setNewMessage("");
    }
  };

  const getMessageDate = (timestamp) => {
    if (!timestamp) return "Today";
    return moment(timestamp).calendar(null, {
      sameDay: "[Today]",
      lastDay: "[Yesterday]",
      lastWeek: "dddd",
      sameElse: "MMMM D, YYYY",
    });
  };

  const renderMessages = () => {
    let currentDate = null;
    return messages.map((msg, index) => {
      const messageDate = getMessageDate(msg.timestamp);
      const showDateDivider = messageDate !== currentDate;

      if (showDateDivider) {
        currentDate = messageDate;
      }

      return (
        <React.Fragment key={index}>
          {showDateDivider && (
            <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
              <Typography
                variant="caption"
                sx={{
                  px: 2,
                  py: 0.5,
                  borderRadius: 12,
                  bgcolor: "rgba(0,0,0,0.05)",
                  color: "text.secondary",
                  fontWeight: 500,
                }}
              >
                {messageDate}
              </Typography>
            </Box>
          )}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <ListItem
              sx={{
                justifyContent: msg.userId === uid ? "flex-end" : "flex-start",
                alignItems: "flex-start",
                gap: "8px",
                padding: "4px 0",
                px: 1.5,
              }}
            >
              {msg.userId !== uid && (
                <ListItemAvatar sx={{ minWidth: 36, mt: 0.5 }}>
                  <Avatar
                    sx={{
                      bgcolor: "rgba(0, 0, 0, 0.08)",
                      color: "text.primary",
                      width: 32,
                      height: 32,
                      fontSize: "0.8rem",
                      fontWeight: 500,
                    }}
                  >
                    {msg.sender?.[0]?.toUpperCase() || "U"}
                  </Avatar>
                </ListItemAvatar>
              )}
              <Paper
                elevation={0}
                sx={{
                  backgroundColor: msg.userId === uid ? "grey.800" : "grey.100",
                  color: msg.userId === uid ? "common.white" : "text.primary",
                  padding: "10px 14px",
                  borderRadius:
                    msg.userId === uid
                      ? "18px 4px 18px 18px"
                      : "4px 18px 18px 18px",
                  maxWidth: "75%",
                  border: "1px solid",
                  borderColor: msg.userId === uid ? "grey.700" : "grey.300",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    wordBreak: "break-word",
                    fontSize: "0.875rem",
                    lineHeight: 1.4,
                  }}
                >
                  {msg.message}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    mt: 0.5,
                    textAlign: "right",
                    color:
                      msg.userId === uid
                        ? "rgba(255,255,255,0.6)"
                        : "text.secondary",
                    fontSize: "0.675rem",
                  }}
                >
                  {msg.timestamp
                    ? moment(msg.timestamp).format("h:mm A")
                    : "Just now"}
                </Typography>
              </Paper>
            </ListItem>
          </motion.div>
        </React.Fragment>
      );
    });
  };

  return (
    <Paper
      elevation={0}
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        borderRadius: 3,
        overflow: "hidden",
        backgroundColor: "#fff",
        border: "1px solid rgba(0, 0, 0, 0.12)",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
      }}
    >
      <Box
        sx={{
          padding: "14px 20px",
          backgroundColor: "grey.900",
          color: "common.white",
          display: "flex",
          alignItems: "center",
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
        }}
      >
        <ChatIcon sx={{ fontSize: "1.1rem", mr: 1.5, opacity: 0.9 }} />
        <Typography variant="subtitle2" fontWeight="600" fontSize="0.9rem">
          Live Chat
        </Typography>
      </Box>

      <List
        sx={{
          flex: 1,
          overflowY: "auto",
          padding: "12px 8px",
          backgroundColor: "grey.50",
          "&::-webkit-scrollbar": {
            width: "6px",
            height: "6px",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(0,0,0,0.1)",
            borderRadius: "4px",
            "&:hover": {
              backgroundColor: "rgba(0,0,0,0.2)",
            },
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
          },
        }}
      >
        <AnimatePresence>
          {messages.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                opacity: 0.5,
                py: 6,
              }}
            >
              <ChatIcon
                sx={{
                  fontSize: "2.2rem",
                  color: "text.disabled",
                  mb: 1.5,
                  opacity: 0.7,
                }}
              />
              <Typography
                variant="body2"
                color="text.secondary"
                fontSize="0.8rem"
              >
                No messages yet. Start the conversation!
              </Typography>
            </Box>
          ) : (
            renderMessages()
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </List>

      <Divider sx={{ backgroundColor: "rgba(0, 0, 0, 0.08)" }} />

      <Box
        component="form"
        onSubmit={handleSendMessage}
        sx={{
          display: "flex",
          gap: "10px",
          padding: "14px",
          backgroundColor: "#fff",
          alignItems: "center",
          borderBottomLeftRadius: 12,
          borderBottomRightRadius: 12,
        }}
      >
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "20px",
              fontSize: "0.875rem",
              backgroundColor: "rgba(0, 0, 0, 0.02)",
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "grey.500",
              },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "grey.700",
                borderWidth: "1px",
              },
              "& .MuiOutlinedInput-input": {
                padding: "10px 16px",
              },
            },
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(0,0,0,0.12)",
            },
          }}
        />
        <IconButton
          type="submit"
          sx={{
            backgroundColor: "grey.800",
            color: "common.white",
            width: 40,
            height: 40,
            borderRadius: "50%",
            "&:hover": {
              backgroundColor: "grey.900",
              transform: "scale(1.05)",
            },
            transition: "all 0.2s ease",
            "&:disabled": {
              backgroundColor: "grey.300",
              color: "grey.500",
            },
          }}
          disabled={!newMessage.trim()}
        >
          <SendRoundedIcon fontSize="small" sx={{ fontSize: "1.1rem" }} />
        </IconButton>
      </Box>
    </Paper>
  );
};

export default LiveChat;
