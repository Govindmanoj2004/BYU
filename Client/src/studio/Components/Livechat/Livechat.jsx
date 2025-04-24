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
  console.log("streamId", streamId);

  const { socket } = useContext(SocketContext);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const chatEndRef = useRef(null);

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
                alignItems: "flex-start",
                gap: "8px",
                padding: "4px 0",
                px: 1.5,
              }}
            >
              <ListItemAvatar sx={{ minWidth: 40, mt: 0.5 }}>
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
              <Paper
                elevation={0}
                sx={{
                  backgroundColor: "grey.100",
                  color: "text.primary",
                  padding: "10px 14px",
                  borderRadius: "4px 18px 18px 18px",
                  maxWidth: "75%",
                  border: "1px solid",
                  borderColor: "grey.300",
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
                    color: "text.secondary",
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
        height: "600px", // Fixed height
        width: "350px", // Fixed width
        maxHeight: "500px", // Ensure height doesn't grow
        maxWidth: "350px", // Ensure width doesn't grow
        borderRadius: 3,
        overflow: "hidden",
        backgroundColor: "#fff",
        border: "1px solid rgba(0, 0, 0, 0.12)",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
        mb:"10px",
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
          overflowY: "auto", // Enable vertical scrolling
          maxHeight: "calc(600px - 120px)", // Account for header and input area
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
    </Paper>
  );
};

export default LiveChat;
