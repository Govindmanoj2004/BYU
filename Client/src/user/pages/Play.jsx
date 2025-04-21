import styles from "./Play.module.css";
import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router";
import axios from "axios";
import Video from "./../Components/Video/Video";
import Livechat from "./../Components/Livechat/Livechat";
import Comments from "../Components/Comments/Comments";
import SuggestionComponent from "./suggestion/SuggestionComponent";

const Play = () => {
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const { id: videoId } = useParams(); // Get video ID from URL

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/playVideo/${videoId}/${sessionStorage.getItem(
            "uid"
          )}`
        );
        setVideo(res.data.video);
        // console.log(res.data.video); // Log the fetched video data
      } catch (error) {
        console.error("Error fetching video:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId]);

  if (loading) return <p>Loading...</p>;
  if (!video) return <p>Video not found</p>;

  return (
    // scroll
    // "&::-webkit-scrollbar": { width: "6px" },
    //       "&::-webkit-scrollbar-thumb": {
    //         backgroundColor: "rgba(0,0,0,0.1)",
    //         borderRadius: "3px",
    //       },
    <div className={styles.parent}>
      <div className={styles.div1}>
        <Video video={video} />
      </div>
      <div className={styles.div2}>
        <Comments videoId={videoId} />
      </div>
      <div className={styles.div3}>
        <SuggestionComponent videoId={videoId} />
      </div>
    </div>
  );
};

export default Play;
