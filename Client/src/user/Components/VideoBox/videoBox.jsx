import React from "react";
import { styled } from "@mui/material/styles";
import {
  Avatar,
  Badge,
  IconButton,
  Card,
  Typography,
  Box,
} from "@mui/material";
import {
  ThumbUp,
  ThumbUpOutlined,
  MoreVert,
  VisibilityOutlined,
} from "@mui/icons-material";
import { motion } from "framer-motion";

const CompactCard = styled(Card)(({ theme }) => ({
  maxWidth: 370,
  borderRadius: 16,
  overflow: "hidden",
  transition: "all 0.1s ease",
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "none",

  "&:hover": {
    borderColor: theme.palette.primary.main,
  },
}));

const ThumbnailWrapper = styled(Box)({
  position: "relative",
  overflow: "hidden",
  height: 180,
});

const ThumbnailImage = styled("img")({
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

const VideoBox = ({ video }) => {
  const [liked, setLiked] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{
        boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <CompactCard>
        <ThumbnailWrapper>
          <ThumbnailImage
            src={video.videoThumbnail}
            alt={video.videoTitle}
            loading="lazy"
          />
        </ThumbnailWrapper>

        <Box sx={{ p: 2 }}>
          <Box display="flex" alignItems="center" gap={2} mb={1.5}>
            {/* <Badge
            overlap="circular"
            variant="dot"
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            sx={{
              "& .MuiBadge-badge": {
                backgroundColor: "#44b700",
                color: "#44b700",
              },
            }}
          > */}
            <Avatar
              src={video.studioId?.profileImage}
              sx={{ width: 40, height: 40 }}
            />
            {/* </Badge> */}

            <Box flex={1} overflow="hidden">
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  lineHeight: 1.3,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {video.videoTitle}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {video.channelName || "Unknown Channel"}
              </Typography>
            </Box>
          </Box>

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            borderTop={1}
            borderColor="divider"
            pt={1.5}
          >
            <Box display="flex" gap={2}>
              <Box
                display="flex"
                alignItems="center"
                gap={0.5}
                onClick={() => setLiked(!liked)}
                sx={{
                  cursor: "pointer",
                  color: liked ? "primary.main" : "text.secondary",
                }}
              >
                {liked ? (
                  <ThumbUp fontSize="small" />
                ) : (
                  <ThumbUpOutlined fontSize="small" />
                )}
                <Typography variant="caption">
                  {liked ? video.videoLike + 1 : video.videoLike || 0}
                </Typography>
              </Box>

              {/* <Box
                display="flex"
                alignItems="center"
                gap={0.5}
                color="text.secondary"
              >
                <VisibilityOutlined fontSize="small" />
                <Typography variant="caption">{video.views || 0}</Typography>
              </Box> */}
            </Box>

            <IconButton size="small">
              <MoreVert fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </CompactCard>
    </motion.div>
  );
};

export default VideoBox;
