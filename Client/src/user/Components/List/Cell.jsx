import React, { useState } from "react";
import { motion } from "framer-motion";
import Style from "./Cells.module.css";
import Lan from "../../../assets/image.jpg";
import Luffy from "../../../assets/luffy.jpg";
import Avatar from "@mui/material/Avatar";
import IconButton from "@mui/material/IconButton";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";

const Cell = () => {
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleLikeToggle = () => {
    setIsLiked(!isLiked);
  };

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
    >
      <motion.div
        className={Style.thumbnail}
        animate={{
          scale: isHovered ? 1.02 : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <img src={Lan} alt="Thumbnail" className={Style.videoImage} />
      </motion.div>

      <div className={Style.details}>
        <div className={Style.header}>
          <Avatar
            alt="Channel Avatar"
            src={Luffy}
            sx={{ width: 36, height: 36 }}
          />
          <div className={Style.headerContent}>
            <h3 className={Style.heading}>Innovative Tech Insights</h3>
            <div className={Style.metaInfo}>
              <span>2 days ago</span>
            </div>
          </div>
        </div>

        <p className={Style.description}>
          Exploring cutting-edge technologies and their potential to reshape our
          future in unexpected ways.
        </p>

        <div className={Style.actionBar}>
          <motion.div
            className={Style.likeButton}
            onClick={handleLikeToggle}
            whileTap={{ scale: 0.9 }}
            animate={{
              color: isLiked ? "#1976d2" : "rgba(0,0,0,0.6)",
            }}
          >
            {isLiked ? (
              <ThumbUpIcon sx={{ fontSize: 18 }} />
            ) : (
              <ThumbUpOffAltIcon sx={{ fontSize: 18 }} />
            )}
            <span>{isLiked ? "10.1k" : "10k"}</span>
          </motion.div>

          <motion.div
            whileHover={{ backgroundColor: "rgba(0,0,0,0.05)" }}
            whileTap={{ scale: 0.95 }}
            className={Style.moreButton}
          >
            <MoreVertIcon fontSize="small" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default Cell;
