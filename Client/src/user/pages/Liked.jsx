import React from "react";
import { motion } from "framer-motion";
import Cell from "../Components/List/Cell";
import Style from "./Page.module.css";

const Liked = () => {
  // Variant for animation
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.2,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <motion.div
      className={Style.likedContainer}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className={Style.pageHeader}>
        <h1>Liked Videos</h1>
        <p>Your collection of favorite content</p>
      </div>
      <div className={Style.list}>
        {[...Array(13)].map((_, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Cell />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default Liked;
