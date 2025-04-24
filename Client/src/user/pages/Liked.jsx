import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import Cell from "../Components/List/Cell";
import Style from "./Page.module.css";

const Liked = () => {
  const [likedVideos, setLikedVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  // Assuming userId is obtained from context, localStorage, or auth state
  const userId = sessionStorage.getItem("uid"); // Replace with actual userId source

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

  useEffect(() => {
    const fetchLikedVideos = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(
          `http://localhost:5000/liked-videos/${userId}`
        );
        // console.log(response.data);
        
        setLikedVideos(response.data.videos);
      } catch (err) {
        setError(err.response?.data?.error || err.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      fetchLikedVideos();
    } else {
      setError("User ID not found");
      setIsLoading(false);
    }
  }, [userId]);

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
        {isLoading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className={Style.error}>Error: {error}</p>
        ) : likedVideos.length === 0 ? (
          <p>No liked videos yet</p>
        ) : (
          likedVideos.map((video) => (
            <motion.div
              key={video.id}
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Cell
                videoId= {video.id}
                thumbnail={video.thumbnail}
                title={video.title}
                description={video.description}
                likes={video.likes}
                comments={video.comments}
              />
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};

export default Liked;
