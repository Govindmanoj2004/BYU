import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  TextField,
  Avatar,
  IconButton,
  Collapse,
  CircularProgress,
} from "@mui/material";
import {
  Send as SendIcon,
  Reply as ReplyIcon,
  ExpandMore as ExpandMoreIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import { motion } from "framer-motion";

const Comments = ({ videoId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [newReplies, setNewReplies] = useState({});
  const [expandedComments, setExpandedComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState("");

  const userId = sessionStorage.getItem("uid"); // Assuming this is how you store user ID

  // Fetch comments for the video
  useEffect(() => {
    const fetchComments = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `http://localhost:5000/comments/video/${videoId}`
        );
        setComments(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching comments:", error);
        setComments([]);
        setLoading(false);
      }
    };

    if (videoId) {
      fetchComments();
    }
  }, [videoId]);

  // Add a new comment
  const handleAddComment = async () => {
    if (newComment.trim()) {
      try {
        const response = await axios.post("http://localhost:5000/comments", {
          userId: userId, // Ensure this is a valid ObjectId
          videoId: videoId, // Ensure this is a valid ObjectId
          commentText: newComment, // Ensure this is a non-empty string
        });

        // Handle the response
        setComments([response.data.comment, ...comments]);
        setNewComment("");
      } catch (error) {
        console.error("Error adding comment:", error);
      }
    }
  };

  // Delete a comment
  const handleDeleteComment = async (commentId) => {
    try {
      await axios.delete(`http://localhost:5000/comments/${commentId}`);
      setComments(comments.filter((comment) => comment._id !== commentId));
    } catch (error) {
      console.error("Error deleting comment:", error);
    }
  };

  // Edit a comment
  const handleEditComment = (comment) => {
    setEditingComment(comment._id);
    setEditText(comment.commentText);
  };

  const handleSaveEdit = async (commentId) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/comments/${commentId}`,
        {
          commentText: editText,
        }
      );

      setComments(
        comments.map((comment) =>
          comment._id === commentId
            ? { ...comment, commentText: editText }
            : comment
        )
      );

      setEditingComment(null);
      setEditText("");
    } catch (error) {
      console.error("Error updating comment:", error);
    }
  };

  // Add a reply to a comment
  const handleAddReply = async (commentId) => {
    const replyText = newReplies[commentId];
    if (replyText && replyText.trim()) {
      try {
        const response = await axios.post(
          `http://localhost:5000/comments/${commentId}/replies`,
          {
            userId,
            replyText,
          }
        );

        // The backend already populates the user data, so we can directly use the response
        setComments(
          comments.map((comment) => {
            if (comment._id === commentId) {
              return {
                ...comment,
                replies: [...(comment.replies || []), response.data.reply],
              };
            }
            return comment;
          })
        );

        setNewReplies({
          ...newReplies,
          [commentId]: "",
        });
      } catch (error) {
        console.error("Error adding reply:", error);
      }
    }
  };

  // Delete a reply
  const handleDeleteReply = async (commentId, replyId) => {
    try {
      await axios.delete(
        `http://localhost:5000/comments/${commentId}/replies/${replyId}`
      );

      setComments(
        comments.map((comment) => {
          if (comment._id === commentId) {
            return {
              ...comment,
              replies: (comment.replies || []).filter(
                (reply) => reply._id !== replyId
              ),
            };
          }
          return comment;
        })
      );
    } catch (error) {
      console.error("Error deleting reply:", error);
    }
  };

  const toggleReplies = (commentId) => {
    setExpandedComments((prev) =>
      prev.includes(commentId)
        ? prev.filter((id) => id !== commentId)
        : [...prev, commentId]
    );

    // Initialize reply input field if needed
    if (!newReplies[commentId]) {
      setNewReplies({
        ...newReplies,
        [commentId]: "",
      });
    }
  };

  const handleReplyChange = (commentId, value) => {
    setNewReplies({
      ...newReplies,
      [commentId]: value,
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, margin: "0 auto", p: 2 }}>
      {/* Comment Input */}
      <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 4 }}>
        <Avatar
          src={
            sessionStorage.getItem("avatar") ||
            "https://i.pravatar.cc/150?img=4"
          }
        />
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          sx={{
            borderRadius: "24px",
            "& .MuiOutlinedInput-root": {
              borderRadius: "24px",
              backgroundColor: "#f5f5f5",
            },
          }}
        />
        <IconButton
          onClick={handleAddComment}
          sx={{
            backgroundColor: "#007bff",
            color: "white",
            "&:hover": { backgroundColor: "#0056b3" },
          }}
        >
          <SendIcon />
        </IconButton>
      </Box>

      {/* Comments List */}
      <Box>
        {comments.length === 0 ? (
          <Typography variant="body1" align="center" sx={{ p: 2 }}>
            No comments yet. Be the first to comment!
          </Typography>
        ) : (
          comments.map((comment) => (
            <motion.div
              key={comment._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                  <Avatar
                    src={
                      comment.userId?.avatar ||
                      "https://i.pravatar.cc/150?img=1"
                    }
                  />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {comment.userId?.username || "Anonymous"}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {new Date(comment.commentDate).toLocaleString()}
                    </Typography>

                    {editingComment === comment._id ? (
                      <Box sx={{ display: "flex", mt: 1, gap: 1 }}>
                        <TextField
                          fullWidth
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          size="small"
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleSaveEdit(comment._id)}
                          sx={{ color: "green" }}
                        >
                          <SendIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setEditingComment(null)}
                          sx={{ color: "gray" }}
                        >
                          <ExpandMoreIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    ) : (
                      <Typography variant="body1" sx={{ mt: 1 }}>
                        {comment.commentText}
                      </Typography>
                    )}

                    <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => toggleReplies(comment._id)}
                      >
                        <ReplyIcon fontSize="small" />
                        <Typography
                          variant="body2"
                          color="textSecondary"
                          sx={{ ml: 0.5 }}
                        >
                          Reply
                        </Typography>
                      </IconButton>

                      {comment.replies?.length > 0 && (
                        <IconButton
                          size="small"
                          onClick={() => toggleReplies(comment._id)}
                        >
                          <ExpandMoreIcon fontSize="small" />
                          <Typography
                            variant="body2"
                            color="textSecondary"
                            sx={{ ml: 0.5 }}
                          >
                            {expandedComments.includes(comment._id)
                              ? "Hide"
                              : "Show"}{" "}
                            replies ({comment.replies?.length || 0})
                          </Typography>
                        </IconButton>
                      )}

                      {userId === comment.userId?._id && (
                        <>
                          <IconButton
                            size="small"
                            onClick={() => handleEditComment(comment)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteComment(comment._id)}
                            sx={{ color: "red" }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </>
                      )}
                    </Box>
                  </Box>
                </Box>

                {/* Replies Section */}
                <Collapse in={expandedComments.includes(comment._id)}>
                  <Box sx={{ pl: 6, mt: 1 }}>
                    {/* Reply input field */}
                    <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                      <Avatar
                        src={
                          sessionStorage.getItem("avatar") ||
                          "https://i.pravatar.cc/150?img=4"
                        }
                        sx={{ width: 32, height: 32 }}
                      />
                      <TextField
                        size="small"
                        placeholder="Write a reply..."
                        fullWidth
                        variant="outlined"
                        value={newReplies[comment._id] || ""}
                        onChange={(e) =>
                          handleReplyChange(comment._id, e.target.value)
                        }
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "16px",
                            backgroundColor: "#f5f5f5",
                          },
                        }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => handleAddReply(comment._id)}
                        sx={{
                          backgroundColor: "#007bff",
                          color: "white",
                          "&:hover": { backgroundColor: "#0056b3" },
                        }}
                      >
                        <SendIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    {/* List of replies */}
                    {comment.replies?.map((reply) => (
                      <motion.div
                        key={reply._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            gap: 2,
                            alignItems: "flex-start",
                            mb: 2,
                          }}
                        >
                          <Avatar
                            src={
                              reply.userId?.avatar ||
                              "https://i.pravatar.cc/150?img=2"
                            }
                            sx={{ width: 24, height: 24 }}
                          />
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="subtitle2" fontWeight="bold">
                              {reply.userId?.username || "Anonymous"}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              {new Date(reply.replyDate).toLocaleString()}
                            </Typography>
                            <Typography variant="body1" sx={{ mt: 0.5 }}>
                              {reply.replyText}
                            </Typography>
                          </Box>

                          {userId === reply.userId?._id && (
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleDeleteReply(comment._id, reply._id)
                              }
                              sx={{ color: "red" }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      </motion.div>
                    ))}
                  </Box>
                </Collapse>
              </Box>
            </motion.div>
          ))
        )}
      </Box>
    </Box>
  );
};

export default Comments;
