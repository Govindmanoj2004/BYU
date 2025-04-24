import React, { useState } from "react";
import { motion } from "framer-motion";
import Style from "./Cells.module.css";
import Avatar from "@mui/material/Avatar";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useNavigate } from "react-router-dom";
import moment from "moment";

const Cell = ({
  videoId,
  thumbnail,
  title,
  description,
  likes,
  channelAvatar,
  likeDate, // This should be passed from parent component
}) => {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);

  const handleLikeToggle = (e) => {
    e.stopPropagation(); // Prevent triggering the parent's onClick
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
  };

  // Format the like date using moment
  const formattedLikeTime = moment(likeDate).fromNow();

  return (
    <motion.div
      className={Style.main}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{
        boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      onClick={() => navigate(`/user/play/${videoId}`)}
    >
      <motion.div
        className={Style.thumbnail}
        animate={{
          scale: isHovered ? 1.02 : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <img
          src={thumbnail}
          alt="Video thumbnail"
          className={Style.videoImage}
        />
      </motion.div>

      <div className={Style.details}>
        <div className={Style.header}>
          <Avatar
            alt="Channel Avatar"
            src={channelAvatar}
            sx={{ width: 36, height: 36 }}
          />
          <div className={Style.headerContent}>
            <h3 className={Style.heading}>{title}</h3>
          </div>
        </div>

        <p className={Style.description}>{description}</p>

        <div className={Style.actionBar}>
          <motion.div
            className={Style.likeButton}
            onClick={handleLikeToggle}
            whileTap={{ scale: 0.9 }}
            animate={{
              color: isLiked ? "#1976d2" : "rgba(0,0,0,0.6)",
            }}
          >
            <ThumbUpIcon sx={{ fontSize: 18 }} />
            <span>{likeCount}</span>
          </motion.div>

          <div className={Style.viewTime}>
            <span className={Style.timeText}>{formattedLikeTime}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
export default Cell;
