const express = require("express");
const mongoose = require("mongoose");
const app = express();
const cors = require("cors");
const bodyParser = require("body-parser");
const multer = require("multer");
const { createServer } = require("http");
const { Server } = require("socket.io");
const path = require("path");
const fs = require("fs");

let NodeMediaServer;
try {
  NodeMediaServer = require("node-media-server");
} catch (error) {
  console.error("Error loading node-media-server:", error);
  process.exit(1);
}

const recordingsDir = path.join(__dirname, "public", "media", "recordings");
if (!fs.existsSync(recordingsDir)) {
  fs.mkdirSync(recordingsDir, { recursive: true });
  console.log(`Created directory: ${recordingsDir}`);
}

const requiredDirs = [
  path.join(__dirname, "public", "media"),
  path.join(__dirname, "public", "media", "recordings"),
];

requiredDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
  try {
    const testFile = path.join(dir, "test.txt");
    fs.writeFileSync(testFile, "test");
    fs.unlinkSync(testFile);
    console.log(`Write test successful in: ${dir}`);
  } catch (error) {
    console.error(`Cannot write to directory: ${dir}`);
    console.error("Check folder permissions or antivirus software");
    process.exit(1);
  }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("./public"));
app.use("/videos", express.static(path.join(__dirname, "public", "videos")));

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
  },
});

const config = {
  rtmp: {
    port: 1935,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60,
  },
  http: {
    port: 8000,
    allow_origin: "*",
    mediaroot: "./public/media",
  },
  trans: {
    ffmpeg: "C:\\ProgramData\\chocolatey\\bin\\ffmpeg.exe",
    tasks: [
      {
        app: "live",
        mp4: true,
        mp4Flags: "[movflags=faststart]",
        mp4File: "recordings/[streamName]-[timestamp].mp4",
        hls: false,
        dash: false,
      },
    ],
  },
};

function findRecentRecordings() {
  const primaryDir = path.join(__dirname, "public", "media", "recordings");
  const fallbackDir = path.join(__dirname, "public", "media", "live", "stream");
  let recordingsDir = primaryDir;

  if (!fs.existsSync(primaryDir) || fs.readdirSync(primaryDir).length === 0) {
    console.log(`Primary recordings directory empty or missing: ${primaryDir}`);
    if (fs.existsSync(fallbackDir)) {
      recordingsDir = fallbackDir;
      console.log(`Switching to fallback directory: ${recordingsDir}`);
    } else {
      console.log(`Fallback directory does not exist: ${fallbackDir}`);
      return [];
    }
  }

  const files = fs
    .readdirSync(recordingsDir)
    .filter((file) => file.endsWith(".mp4"))
    .map((file) => {
      const filePath = path.join(recordingsDir, file);
      const stats = fs.statSync(filePath);
      return {
        file,
        path: filePath,
        size: stats.size,
        created: stats.birthtime,
      };
    })
    .filter((fileInfo) => {
      const isRecent = fileInfo.created > new Date(Date.now() - 10 * 60 * 1000);
      console.log(
        `File: ${fileInfo.file}, Size: ${fileInfo.size} bytes, Recent: ${isRecent}`
      );
      return isRecent;
    })
    .sort((a, b) => b.created - a.created);

  console.log(`Found ${files.length} recent recordings in ${recordingsDir}`);
  return files;
}

const { execSync } = require("child_process");

try {
  const ffmpegPath = execSync("where ffmpeg").toString().trim();
  console.log("FFmpeg found at:", ffmpegPath);
  const version = execSync("ffmpeg -version").toString();
  console.log("FFmpeg version info:", version.split("\n")[0]);
  const testFile = path.join(__dirname, "public", "media", "test.mp4");
  execSync(
    `ffmpeg -f lavfi -i testsrc=duration=1:size=640x480:rate=30 ${testFile}`
  );
  if (fs.existsSync(testFile)) {
    console.log("FFmpeg test recording successful:", testFile);
    fs.unlinkSync(testFile);
  }
} catch (error) {
  console.error("FFmpeg verification failed:", error.message);
  process.exit(1);
}

let nms;
try {
  nms = new NodeMediaServer(config);
  nms.run();

  nms.on("preConnect", (id, args) => {
    console.log("[NodeMediaServer] Client connecting:", id);
  });

  nms.on("prePublish", async (id, StreamPath, args) => {
    console.log(StreamPath);
    console.log("hellooo abi sir");

    const streamKey = StreamPath.split("/").pop();
    const timestamp = Date.now();
    const recordingFilename = `${streamKey}-${timestamp}.mp4`;

    try {
      const updatedStream = await LiveStream.findOneAndUpdate(
        { streamKey },
        {
          isLive: true,
          startedAt: new Date(),
          recordingPath: `/media/recordings/${recordingFilename}`,
          timestamp: timestamp,
        },
        { new: true, upsert: true }
      ).populate("studioId", "studioName studioProfile"); // Add populate here

      console.log(`Stream started: ${streamKey}`);
      console.log(`Expected recording: ${recordingFilename}`);

      // Emit Socket.IO event with populated studioId
      io.emit("liveStreamStarted", {
        _id: updatedStream._id,
        streamKey,
        title: updatedStream.title,
        studioId: updatedStream.studioId, // Now contains studioName and studioProfile
        thumbnail: updatedStream.thumbnail
          ? `http://localhost:${PORT}/thumbnail/${updatedStream.thumbnail}`
          : null,
        playbackUrl: `http://localhost:${config.http.port}/live/${streamKey}.flv`,
        viewers: updatedStream.viewers || 0,
      });
    } catch (error) {
      console.error("Error updating stream status:", error);
    }
  });

  nms.on("donePublish", async (id, StreamPath, args) => {
    const streamKey = StreamPath.split("/").pop();
    console.log(`Stream ended: ${streamKey}`);

    try {
      let attempts = 0;
      const maxAttempts = 5;
      let recordingFile = null;

      // Get the timestamp from the database
      const streamDoc = await LiveStream.findOne({ streamKey });
      if (!streamDoc) {
        console.error(`No stream document found for streamKey: ${streamKey}`);
        return;
      }
      const expectedTimestamp = streamDoc.timestamp || Date.now();
      console.log(`Retrieved timestamp from DB: ${expectedTimestamp}`);

      while (attempts < maxAttempts && !recordingFile) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        const recentRecordings = findRecentRecordings();

        // Match by timestamp proximity or streamKey, or take the most recent file
        recordingFile =
          recentRecordings.find((rec) => {
            const timestampMatch = rec.file.includes(
              String(expectedTimestamp).slice(-6)
            );
            const keyMatch = rec.file.includes(streamKey);
            return keyMatch || timestampMatch;
          }) || recentRecordings[0];

        attempts++;
        console.log(
          `Attempt ${attempts}: Checking for ${streamKey} (timestamp: ${expectedTimestamp})`
        );
      }

      if (!recordingFile) {
        console.error("No recording found after retries");
        console.error(
          "Expected directory:",
          path.join(__dirname, "public", "media", "recordings")
        );
        const fallbackDir = path.join(
          __dirname,
          "public",
          "media",
          "live",
          "stream"
        );
        if (fs.existsSync(fallbackDir)) {
          console.error("Checking fallback directory:", fallbackDir);
          console.error("Files found:", fs.readdirSync(fallbackDir));
        }
        return;
      }

      // Upload the file
      const uploadFolder = path.join(__dirname, "public", "videos", "uploads");
      if (!fs.existsSync(uploadFolder)) {
        fs.mkdirSync(uploadFolder, { recursive: true });
      }
      const targetPath = path.join(uploadFolder, recordingFile.file);
      fs.copyFileSync(recordingFile.path, targetPath);
      console.log(`Video uploaded to: ${targetPath}`);

      // Update the database with the correct upload URL
      const uploadUrl = `/videos/uploads/${recordingFile.file}`;
      const updatedStream = await LiveStream.findOneAndUpdate(
        { streamKey },
        {
          isLive: false,
          endedAt: new Date(),
          recordingPath: uploadUrl,
        },
        { new: true }
      );
      if (!updatedStream) {
        console.error(
          `Failed to update stream document for streamKey: ${streamKey}`
        );
      } else {
        console.log(`Stream ${streamKey} completed and uploaded successfully`);
        console.log(`Upload URL saved to DB: ${uploadUrl}`);
        console.log(`Updated stream document:`, updatedStream.toObject());
      }
    } catch (error) {
      console.error("Error in donePublish:", error);
    }
  });
} catch (error) {
  console.error("Error initializing Node Media Server:", error);
  process.exit(1);
}

// let nms;
// try {
//   nms = new NodeMediaServer(config);
//   nms.run();

//   nms.on("preConnect", (id, args) => {
//     console.log(`[NodeMediaServer] Client connecting: ${id}`);
//   });

//   nms.on("prePublish", async (id, StreamPath, args) => {
//     const streamKey = StreamPath.split("/").pop();
//     const timestamp = Date.now();
//     const recordingFilename = `${streamKey}-${timestamp}.mp4`;

//     try {
//       const updatedStream = await LiveStream.findOneAndUpdate(
//         { streamKey },
//         {
//           isLive: true,
//           startedAt: new Date(),
//           recordingPath: `/media/recordings/${recordingFilename}`,
//           timestamp,
//         },
//         { new: true, upsert: false } // No upsert; stream should exist
//       ).populate("studioId", "studioName studioProfile");

//       if (!updatedStream) {
//         console.error(`No stream found for streamKey: ${streamKey}`);
//         return;
//       }

//       console.log(`Stream started: ${streamKey}`);
//       console.log(`Expected recording: ${recordingFilename}`);

//       io.emit("liveStreamStarted", {
//         _id: updatedStream._id,
//         streamKey,
//         title: updatedStream.title,
//         studioId: updatedStream.studioId,
//         thumbnail: updatedStream.thumbnail
//           ? `http://localhost:${PORT}/thumbnail/${updatedStream.thumbnail}`
//           : null,
//         playbackUrl: `http://localhost:${HTTP_PORT}/live/${streamKey}.flv`,
//         viewers: updatedStream.viewers || 0,
//       });
//     } catch (error) {
//       console.error(`Error updating stream status for ${streamKey}:`, error);
//     }
//   });

//   nms.on("donePublish", async (id, StreamPath, args) => {
//     const streamKey = StreamPath.split("/").pop();
//     console.log(`Stream ended: ${streamKey}`);

//     try {
//       const streamDoc = await LiveStream.findOne({ streamKey });
//       if (!streamDoc) {
//         console.error(`No stream document found for streamKey: ${streamKey}`);
//         return;
//       }

//       const timestamp = streamDoc.timestamp || Date.now();
//       let recordingFile = null;
//       let attempts = 0;
//       const maxAttempts = 5;

//       while (attempts < maxAttempts && !recordingFile) {
//         await new Promise((resolve) => setTimeout(resolve, 3000));
//         recordingFile = findRecentRecordings(streamKey, timestamp);
//         attempts++;
//         console.log(
//           `Attempt ${attempts}: Checking for ${streamKey} (timestamp: ${timestamp})`
//         );
//       }

//       if (!recordingFile) {
//         console.error(`No recording found for ${streamKey} after ${maxAttempts} attempts`);
//         console.error("Expected directory:", recordingsDir);
//         return;
//       }

//       // Move the file to uploads folder
//       const targetPath = path.join(uploadFolder, recordingFile.file);
//       fs.copyFileSync(recordingFile.path, targetPath);
//       console.log(`Video moved to: ${targetPath}`);

//       // Update the database
//       const uploadUrl = `/videos/uploads/${recordingFile.file}`;
//       const updatedStream = await LiveStream.findOneAndUpdate(
//         { streamKey },
//         {
//           isLive: false,
//           endedAt: new Date(),
//           recordingPath: uploadUrl,
//         },
//         { new: true }
//       );

//       if (!updatedStream) {
//         console.error(`Failed to update stream document for streamKey: ${streamKey}`);
//         return;
//       }

//       console.log(`Stream ${streamKey} completed and uploaded successfully`);
//       console.log(`Upload URL saved to DB: ${uploadUrl}`);
//     } catch (error) {
//       console.error(`Error in donePublish for ${streamKey}:`, error);
//     }
//   });

// } catch (error) {
//   console.error("Error initializing Node Media Server:", error);
//   process.exit(1);
// }

app.get("/", (req, res) => {
  res.send("RTMP server is running");
});

httpServer.listen(PORT, async () => {
  try {
    console.log(`Server is running on http://localhost:${PORT}`);
    if (nms) {
      console.log(
        `RTMP server running on rtmp://localhost:${config.rtmp.port}/live`
      );
      console.log(
        `HTTP-FLV server running on http://localhost:${config.http.port}/live/stream.flv`
      );
      console.log(`\nTo publish a stream with OBS:`);
      console.log(`Server: rtmp://localhost:${config.rtmp.port}/live`);
      console.log(`Stream key: [generated_stream_key]`);
    } else {
      console.log("RTMP server failed to initialize");
    }
    await mongoose.connect("mongodb+srv://Byu:Byu@kohai.zxe75.mongodb.net/Byu");
    console.log("db connection established");
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
});
// Rest of your code (schemas, routes, socket handlers) remains here...
//AdminSchema

const adminSchemaStructure = new mongoose.Schema({
  adminName: {
    type: String,
    required: true,
  },
  adminEmail: {
    type: String,
    required: true,
    unique: true,
  },
  adminPassword: {
    type: String,
    required: true,
    minlength: 6,
  },
});
const Admin = mongoose.model("adminSchema", adminSchemaStructure);

//Admin Post

app.post("/Admin", async (req, res) => {
  try {
    const { adminName, adminEmail, adminPassword } = req.body;

    let admin = await Admin.findOne({ adminEmail });

    if (admin) {
      return res
        .status(400)
        .json({ errors: [{ msg: "Admin already exists" }] });
    }

    admin = new Admin({
      adminName,
      adminEmail,
      adminPassword,
    });

    await admin.save();

    res.json({ message: "Admin inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

//User schema
const userSchemaStructure = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
  },
  userEmail: {
    type: String,
    required: true,
    unique: true,
  },
  userPassword: {
    type: String,
    required: true,
    minlength: 6,
  },
});
const User = mongoose.model("userSchema", userSchemaStructure);

//user post

app.post("/SignupUser", async (req, res) => {
  try {
    const { userName, userEmail, userPassword } = req.body;

    let user = await User.findOne({ userEmail });

    if (user) {
      return res.status(400).json({ errors: [{ msg: "User already exists" }] });
    }

    user = new User({
      userName,
      userEmail,
      userPassword,
    });

    await user.save();

    res.json({ message: "User inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});
app.get("/allUsers", async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching users", error: error.message });
  }
});

//Studio schema

const studioSchemaStructure = new mongoose.Schema({
  studioName: {
    type: String,
    required: true,
  },
  studioEmail: {
    type: String,
    required: true,
    unique: true,
  },
  studioPassword: {
    type: String,
    required: true,
    minlength: 6,
  },
});

const Studio = mongoose.model("studioSchema", studioSchemaStructure);

//Studio post

app.post("/SignupStudio", async (req, res) => {
  try {
    const {
      studioName,
      studioEmail,
      studioPassword,
      studioProfile,
      studioCover,
    } = req.body;

    let studio = await Studio.findOne({ studioEmail });

    if (studio) {
      return res
        .status(400)
        .json({ errors: [{ msg: "Studio already exists" }] });
    }

    studio = new Studio({
      studioName,
      studioEmail,
      studioPassword,
      studioProfile,
      studioCover,
    });

    await studio.save();

    res.json({ message: "Studio registered successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

app.get("/allStudios", async (req, res) => {
  try {
    const studios = await Studio.find();
    res.status(200).json(studios);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching studios", error: error.message });
  }
});

// DELETE a studio
app.delete("/DeleteStudio/:id", async (req, res) => {
  try {
    const studioId = req.params.id;
    const deletedStudio = await Studio.findByIdAndDelete(studioId);

    if (!deletedStudio) {
      return res.status(404).json({ message: "Studio not found" });
    }

    res.status(200).json({ message: "Studio deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting studio", error: error.message });
  }
});
//login
app.post("/Login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check in all 3 collections: User, Studio, and Admin
    const user = await User.findOne({
      userEmail: email,
      userPassword: password,
    });

    const studio = await Studio.findOne({
      studioEmail: email,
      studioPassword: password,
    });

    const admin = await Admin.findOne({
      adminEmail: email,
      adminPassword: password,
    });

    if (user) {
      return res.send({
        id: user._id,
        login: "User",
        name: user.userName,
        email: user.userEmail,
      });
    }

    if (studio) {
      return res.send({
        id: studio._id,
        login: "Studio",
        name: studio.studioName,
        email: studio.studioEmail,
        profile: studio.studioProfile,
        cover: studio.studioCover,
      });
    }

    if (admin) {
      return res.send({
        id: admin._id,
        login: "Admin",
        name: admin.adminName,
        email: admin.adminEmail,
      });
    }

    // If none found
    res.status(401).send({
      login: "error",
      message: "Invalid email or password",
    });
  } catch (err) {
    console.error("Error", err);
    res.status(500).send({
      login: "error",
      message: "An error occurred during login",
    });
  }
});

//Video Schema
const videoSchemaStructure = new mongoose.Schema({
  studioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "studioSchema",
  },
  videoThumbnail: {
    type: String,
    required: true,
  },
  videoTitle: {
    type: String,
    required: true,
  },
  videoDescription: {
    type: String,
    required: true,
  },
  videoFile: {
    type: String,
    required: true,
  },
  videoLike: {
    type: Number,
    default: 0,
  },
  videoComment: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
const Video = mongoose.model("videoSchema", videoSchemaStructure);

// api admin
app.get("/allVideos", async (req, res) => {
  try {
    const videos = await Video.find().populate("studioId", "studioName");
    res.status(200).json(videos);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching videos", error: error.message });
  }
});

// DELETE a video
app.delete("/AdminDelete/:id", async (req, res) => {
  try {
    const videoId = req.params.id;
    const deletedVideo = await Video.findByIdAndDelete(videoId);

    if (!deletedVideo) {
      return res.status(404).json({ message: "Video not found" });
    }

    res.status(200).json({ message: "Video deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting video", error: error.message });
  }
});
// Add new LiveStream Schema here (after other schemas)
const liveStreamSchemaStructure = new mongoose.Schema({
  studioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "studioSchema",
    required: true,
  },
  //change evide
  streamKey: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  thumbnail: {
    type: String,
  },
  isLive: {
    type: Boolean,
    default: false,
  },
  startedAt: {
    type: Date,
  },
  endedAt: {
    type: Date,
  },
  viewers: {
    type: Number,
    default: 0,
  },
  recordingPath: {
    type: String,
  },
  hlsPath: {
    type: String,
  },
  thumbnailPath: {
    type: String,
  },
});
const LiveStream = mongoose.model(
  "liveStreamSchema",
  liveStreamSchemaStructure
);

app.get("/AdminallLiveStreams", async (req, res) => {
  try {
    const liveStreams = await LiveStream.find().populate(
      "studioId",
      "studioName"
    );
    res.status(200).json(liveStreams);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching live streams", error: error.message });
  }
});

// DELETE a live stream
app.delete("/AdminliveStream/:id", async (req, res) => {
  try {
    const streamId = req.params.id;
    const deletedStream = await LiveStream.findByIdAndDelete(streamId);

    if (!deletedStream) {
      return res.status(404).json({ message: "Live stream not found" });
    }

    res.status(200).json({ message: "Live stream deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting live stream", error: error.message });
  }
});

// //Main genre schema
// const mainGenreStructure = new mongoose.Schema({
//   genreName: {
//     type: String,
//     required: true,
//   },
// });
// const MainGenre = mongoose.model("mainGenreSchema", mainGenreStructure);

//Main genre post
app.post("/MainGenre", async (req, res) => {
  try {
    const { genreName } = req.body;
    let mainGenre = await MainGenre.findOne({ genreName });
    if (mainGenre) {
      return res
        .status(400)
        .json({ errors: [{ msg: "Main Genre already exists" }] });
    }
    mainGenre = new MainGenre({
      genreName,
    });
    await mainGenre.save();
    res.json({ message: "Main Genre inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

//subGenre schema

// const subGenreStructure = new mongoose.Schema({
//   genreId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "mainGenreSchema",
//   },
//   subGenreName: {
//     type: String,
//     required: true,
//   },
// });
// const SubGenre = mongoose.model("subGenreSchema", subGenreStructure);

//subGenre post
app.post("/SubGenre", async (req, res) => {
  try {
    const { genreId, subGenreName } = req.body;
    let subGenre = await SubGenre.findOne({ genreId, subGenreName });
    if (subGenre) {
      return res
        .status(400)
        .json({ errors: [{ msg: "Sub Genre already exists" }] });
    }
    subGenre = new SubGenre({
      genreId,
      subGenreName,
    });
    await subGenre.save();
    res.json({ message: "Sub Genre inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

const { type } = require("os");
const { log } = require("console");

// Define file storage paths
const videoPath = "./public/video";
const thumbnailPath = "./public/thumbnail";

// Ensure directories exist
if (!fs.existsSync(videoPath)) fs.mkdirSync(videoPath, { recursive: true });
if (!fs.existsSync(thumbnailPath))
  fs.mkdirSync(thumbnailPath, { recursive: true });

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.mimetype.startsWith("image/")) {
      cb(null, thumbnailPath);
    } else if (file.mimetype.startsWith("video/")) {
      cb(null, videoPath);
    } else {
      cb(new Error("Invalid file type"), null);
    }
  },
  filename: function (req, file, cb) {
    let ext = path.extname(file.originalname);
    let filename = path.basename(file.originalname, ext);
    let uniqueSuffix = Date.now();
    cb(null, `${filename}_${uniqueSuffix}${ext}`);
  },
});

// Initialize multer
const upload = multer({ storage });

//Video post

app.post(
  "/VideoUpload",
  upload.fields([{ name: "videoThumbnail" }, { name: "videoFile" }]),
  async (req, res) => {
    try {
      const { videoTitle, videoDescription, studioId, videoHashtags } =
        req.body;

      // Get uploaded file paths
      const videoThumbnail = req.files["videoThumbnail"]
        ? req.files["videoThumbnail"][0].filename
        : "default-thumbnail.jpg";
      const videoFile = req.files["videoFile"]
        ? req.files["videoFile"][0].filename
        : "default-video.mp4";

      if (!videoTitle || !videoDescription) {
        return res
          .status(400)
          .json({ message: "Title and Description are required!" });
      }
      console.log(studioId);

      let video = new Video({
        studioId: studioId,
        videoTitle,
        videoDescription,
        videoThumbnail: videoThumbnail,
        videoFile: videoFile,
      });

      console.log(video._id);

      await video.save();
      addHashtags(videoHashtags, video._id);
      res.json({ message: "Video uploaded successfully!" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

//add hastag
async function addHashtags(videoHashtags, videoId) {
  try {
    if (!videoHashtags || typeof videoHashtags !== "string" || !videoId) {
      throw new Error("Invalid input parameters");
    }

    const hashtags = videoHashtags
      .split(" ")
      .filter((tag) => tag.trim() !== "");
    if (hashtags.length === 0) throw new Error("No valid hashtags provided");

    for (const tag of hashtags) {
      let hashtag =
        (await Hashtag.findOne({ Name: tag })) || new Hashtag({ Name: tag });
      await hashtag.save();

      await VideoHashTag.findOneAndUpdate(
        { videoId, hashtagId: hashtag._id },
        { videoId, hashtagId: hashtag._id },
        { upsert: true, new: true }
      );
    }

    return { success: true, message: "Hashtags linked successfully" };
  } catch (error) {
    console.error("Error:", error);
    return { success: false, message: error.message };
  }
}

// Example usage:
// const result = await addHashtags("funny cat video", Hashtag);
// if (result.success) { ... } else { ... }

//Video Get

// app.get("/videos/:id", async (req, res) => {
//   try {
//     const userId = req.params.id
//     const videos = await Video.find();

//     const formattedVideos = videos.map((video) => ({
//       ...video._doc,
//       videoThumbnail: `http://localhost:5000/thumbnail/${video.videoThumbnail}`,
//       videoFile: `http://localhost:5000/video/${video.videoFile}`,
//     }));

//     res.json({ videos: formattedVideos });
//   } catch (error) {
//     console.error("Error fetching videos:", error);
//     res.status(500).json({ message: "Internal Server Error" });
//   }
// });

app.get("/videos/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    // Validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // Step 1: Fetch top 5 most-liked videos
    const topLikedVideos = await Video.find()
      .sort({ videoLike: -1 })
      .limit(5)
      .lean();

    const topLikedVideoIds = topLikedVideos.map((video) => video._id);

    // Step 2: Fetch videos liked by the user
    const userLikes = await Like.find({ userId }).select("videoId").lean();
    const likedVideoIds = userLikes.map((like) => like.videoId);

    let recommendedVideos = [];

    if (likedVideoIds.length > 0) {
      // Step 3: Fetch hashtags associated with liked videos
      const videoHashtags = await VideoHashTag.find({
        videoId: { $in: likedVideoIds },
      })
        .select("hashtagId")
        .lean();

      const hashtagIds = [
        ...new Set(videoHashtags.map((vh) => vh.hashtagId.toString())),
      ];

      if (hashtagIds.length > 0) {
        // Step 4: Find videos with matching hashtags, excluding top liked and liked videos
        const hashtagMatches = await VideoHashTag.aggregate([
          {
            $match: {
              hashtagId: {
                $in: hashtagIds.map((id) => new mongoose.Types.ObjectId(id)),
              },
            },
          },
          {
            $group: {
              _id: "$videoId",
              hashtagCount: { $sum: 1 }, // Count matching hashtags for relevance
            },
          },
          {
            $lookup: {
              from: "videoSchemas",
              localField: "_id",
              foreignField: "_id",
              as: "video",
            },
          },
          { $unwind: "$video" },
          {
            $match: {
              _id: {
                $nin: [...topLikedVideoIds, ...likedVideoIds],
              },
            },
          },
          {
            $project: {
              _id: "$video._id",
              studioId: "$video.studioId",
              videoThumbnail: "$video.videoThumbnail",
              videoTitle: "$video.videoTitle",
              videoDescription: "$video.videoDescription",
              videoFile: "$video.videoFile",
              videoLike: "$video.videoLike",
              videoComment: "$video.videoComment",
              hashtagCount: 1,
            },
          },
          { $sort: { hashtagCount: -1, videoLike: -1 } }, // Sort by hashtag matches, then likes
          { $limit: 20 }, // Limit to avoid excessive results
        ]);

        recommendedVideos = hashtagMatches;
      }
    }

    // Step 5: If no recommendations or insufficient, fetch random videos
    const totalDesiredVideos = 20; // Arbitrary limit for response size
    const neededVideos =
      totalDesiredVideos - topLikedVideos.length - recommendedVideos.length;

    let randomVideos = [];
    if (neededVideos > 0) {
      randomVideos = await Video.aggregate([
        {
          $match: {
            _id: {
              $nin: [
                ...topLikedVideoIds,
                ...likedVideoIds,
                ...recommendedVideos.map((v) => v._id),
              ],
            },
          },
        },
        { $sample: { size: neededVideos } },
      ]);
    }

    // Step 6: Combine and format videos
    const allVideos = [
      ...topLikedVideos,
      ...recommendedVideos,
      ...randomVideos,
    ].map((video) => ({
      ...video,
      videoThumbnail: `http://localhost:5000/thumbnail/${video.videoThumbnail}`,
      videoFile: `http://localhost:5000/video/${video.videoFile}`,
    }));

    res.json({ videos: allVideos });
  } catch (error) {
    console.error("Error fetching videos:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//Like schema
const likeSchemaStructure = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userSchema",
  },
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "videoSchema",
  },
  likeDate: {
    type: Date,
    default: Date.now,
  },
});
const Like = mongoose.model("likeSchema", likeSchemaStructure);

//live chat schema
const liveChatSchemaStructure = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userSchema",
  },
  LiveId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "liveStreamSchema",
  },
  message: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});
const LiveChat = mongoose.model("liveChatSchema", liveChatSchemaStructure);

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log("New client connected");

  // socket.on("messageClient", (data) => {
  //   //insert msg to db and send back to client
  //   console.log(data);
  //   const { userId, videoId, message, LiveId } = data;

  //   let livechat = new LiveChat({
  //     userId,
  //     videoId,
  //     message,
  //     LiveId,
  //   });
  //   livechat.save();
  //   socket.emit("messageServer", livechat);
  // });

  // Handle joining a room
  socket.on("joinRoom", ({ streamId }) => {
    socket.join(streamId); // Join the room identified by streamId
    console.log(`User ${socket.id} joined room ${streamId}`);
  });

  // Handle incoming messages from clients
  socket.on("messageClient", async (data) => {
    try {
      const { userId, message, LiveId: streamId } = data;

      // Save message to database
      let livechat = new LiveChat({
        userId,
        message,
        LiveId: streamId,
        timestamp: new Date(), // Add timestamp for ordering
      });
      await livechat.save();

      // Broadcast message to all clients in the same room
      io.to(streamId).emit("messageServer", livechat);
      console.log(`Message sent to room ${streamId}:`, livechat);
    } catch (error) {
      console.error("Error saving message:", error);
    }
  });

  //Video unLike socket
  socket.on("unlike", async ({ videoId, userId }) => {
    console.log(videoId, userId);

    const deletedLike = await Like.findOneAndDelete({ videoId, userId });

    const video = await Video.findByIdAndUpdate(
      videoId,
      { $inc: { videoLike: -1 } },
      { new: true }
    );
    socket.emit("videoLike", video.videoLike);
  });

  //Video like socket
  socket.on("like", async ({ videoId, userId }) => {
    console.log(videoId, userId);

    const newLike = new Like({ videoId, userId });
    await newLike.save();

    const video = await Video.findByIdAndUpdate(
      videoId,
      { $inc: { videoLike: 1 } },
      { new: true }
    );
    socket.emit("videoLike", video.videoLike);
  });

  // Add new live stream socket handlers
  socket.on("joinLiveStream", async ({ streamId }) => {
    try {
      const liveStream = await LiveStream.findByIdAndUpdate(
        streamId,
        { $inc: { viewers: 1 } },
        { new: true }
      );

      if (liveStream) {
        io.emit("viewerCountUpdate", {
          streamId,
          viewers: liveStream.viewers,
        });
      }
    } catch (error) {
      console.error("Error updating viewer count:", error);
    }
  });

  socket.on("leaveLiveStream", async ({ streamId }) => {
    try {
      const liveStream = await LiveStream.findByIdAndUpdate(
        streamId,
        { $inc: { viewers: -1 } },
        { new: true }
      );

      if (liveStream) {
        io.emit("viewerCountUpdate", {
          streamId,
          viewers: liveStream.viewers,
        });
      }
    } catch (error) {
      console.error("Error updating viewer count:", error);
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected");
  });
});

//play Video and pipeline
app.get("/playVideo/:id/:uid", async (req, res) => {
  try {
    const { id, uid } = req.params;
    if (!id) {
      return res.status(400).json({ message: "Video ID is required" });
    }

    // Convert uid to ObjectId if it's provided (optional check)
    const userId = uid ? new mongoose.Types.ObjectId(uid) : null;

    // Use aggregation pipeline to get video and check if it's liked and if studio is followed
    const videoResult = await Video.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      // First lookup to get the user's like status
      {
        $lookup: {
          from: "likeschemas",
          let: { videoId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$videoId", "$$videoId"] },
                    { $eq: ["$userId", userId] },
                  ],
                },
              },
            },
          ],
          as: "userLikes",
        },
      },
      // Second lookup to check if user is following the studio
      {
        $lookup: {
          from: "followschemas",
          let: { studioId: "$studioId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$studioId", "$$studioId"] },
                    { $eq: ["$userId", userId] },
                  ],
                },
              },
            },
          ],
          as: "userFollows",
        },
      },
      // Add fields for the like and follow status
      {
        $addFields: {
          isLiked: {
            $cond: [{ $gt: [{ $size: "$userLikes" }, 0] }, true, false],
          },
          isFollowing: {
            $cond: [{ $gt: [{ $size: "$userFollows" }, 0] }, true, false],
          },
        },
      },
    ]);

    if (!videoResult || videoResult.length === 0) {
      return res.status(404).json({ message: "Video not found" });
    }

    const video = videoResult[0];

    // Format the response
    const formattedVideo = {
      ...video,
      videoThumbnail: `http://localhost:5000/thumbnail/${video.videoThumbnail}`,
      videoFile: `http://localhost:5000/video/${video.videoFile}`,
      // isLiked and isFollowing fields are already added by the aggregation
    };

    res.json({ video: formattedVideo });
  } catch (error) {
    console.error("Error fetching video:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

app.get("/relatedVideos/:videoId", async (req, res) => {
  try {
    const { videoId } = req.params;

    // Validate videoId
    if (!mongoose.Types.ObjectId.isValid(videoId)) {
      return res.status(400).json({ message: "Invalid video ID" });
    }

    // Step 1: Find hashtags associated with the current video
    const videoHashtags = await VideoHashTag.find({
      videoId: new mongoose.Types.ObjectId(videoId),
    })
      .select("hashtagId")
      .lean();

    const hashtagIds = videoHashtags.map((vh) => vh.hashtagId);

    if (hashtagIds.length === 0) {
      // If no hashtags, return empty array
      return res.json({ videos: [] });
    }

    // Step 2: Find other videos with matching hashtags
    const relatedVideos = await VideoHashTag.aggregate([
      {
        $match: {
          hashtagId: { $in: hashtagIds },
          videoId: { $ne: new mongoose.Types.ObjectId(videoId) }, // Exclude current video
        },
      },
      {
        $group: {
          _id: "$videoId",
          hashtagCount: { $sum: 1 }, // Count matching hashtags for relevance
        },
      },
      {
        $lookup: {
          from: "videoschemas",
          localField: "_id",
          foreignField: "_id",
          as: "video",
        },
      },
      { $unwind: "$video" },
      {
        $project: {
          _id: "$video._id",
          studioId: "$video.studioId",
          videoThumbnail: "$video.videoThumbnail",
          videoTitle: "$video.videoTitle",
          videoDescription: "$video.videoDescription",
          videoFile: "$video.videoFile",
          videoLike: "$video.videoLike",
          videoComment: "$video.videoComment",
          hashtagCount: 1,
        },
      },
      { $sort: { hashtagCount: -1, videoLike: -1 } }, // Sort by hashtag matches, then likes
      { $limit: 10 }, // Limit to 10 related videos
    ]);

    // Step 3: Format videos with full URLs
    const formattedVideos = relatedVideos.map((video) => ({
      ...video,
      videoThumbnail: `http://localhost:5000/thumbnail/${video.videoThumbnail}`,
      videoFile: `http://localhost:5000/video/${video.videoFile}`,
    }));
    console.log(formattedVideos);

    res.json({ videos: formattedVideos });
  } catch (error) {
    console.error("Error fetching related videos:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Add new live stream routes here (before your other routes continue)
app.post("/createLiveStream", async (req, res) => {
  try {
    const { studioId, title, description, thumbnail } = req.body;

    const streamKey = `${studioId}-${Date.now()}`;

    const liveStream = new LiveStream({
      studioId,
      streamKey,
      title,
      description,
      thumbnail,
    });

    await liveStream.save();

    res.json({
      message: "Live stream created successfully",
      liveStream,
      rtmpUrl: `rtmp://localhost:${config.rtmp.port}/live`,
      streamKey: liveStream.streamKey,
      playbackUrl: `http://localhost:${config.http.port}/live/${streamKey}.flv`,
    });
  } catch (error) {
    console.error("Error creating live stream:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/liveStreams", async (req, res) => {
  try {
    const liveStreams = await LiveStream.find({ isLive: true }).populate(
      "studioId",
      "studioName studioProfile"
    );
    const formattedStreams = liveStreams.map((stream) => ({
      ...stream._doc,
      playbackUrl: `http://localhost:${config.http.port}/live/${stream.streamKey}.flv`,
      thumbnail: stream.thumbnail
        ? `http://localhost:${PORT}/thumbnail/${stream.thumbnail}`
        : null,
    }));
    console.log(formattedStreams);

    res.json({ liveStreams: formattedStreams });
  } catch (error) {
    console.error("Error fetching live streams:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/liveStream/:id", async (req, res) => {
  try {
    const liveStream = await LiveStream.findById(req.params.id).populate(
      "studioId",
      "studioName studioProfile"
    );

    if (!liveStream) {
      return res.status(404).json({ message: "Live stream not found" });
    }

    const formattedStream = {
      ...liveStream._doc,
      playbackUrl: `http://localhost:${config.http.port}/live/${liveStream.streamKey}.flv`,
      thumbnail: liveStream.thumbnail
        ? `http://localhost:${PORT}/thumbnail/${liveStream.thumbnail}`
        : null,
    };

    res.json({ liveStream: formattedStream });
  } catch (error) {
    console.error("Error fetching live stream:", error);
    res.status(500).json({ message: "Server error" });
  }
});

//Get chats
app.get("/AllChats/:streamId", async (req, res) => {
  try {
    const { streamId } = req.params;

    const chats = await LiveChat.find({ LiveId: streamId });
    res.json({ messages: chats });
  } catch (error) {
    console.error("Error fetching chats:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//create playlist
const playlistSchemaStructure = new mongoose.Schema({
  playlistName: {
    type: String,
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userSchema",
  },
  CreateDate: {
    type: Date,
    default: Date.now,
  },
});
const Playlist = mongoose.model("playlistSchema", playlistSchemaStructure);

const PlaylistItemSchema = new mongoose.Schema({
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "videoSchema",
  },
  playlistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "playlistSchema",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userSchema",
  },
});
const PlaylistItem = mongoose.model("playlistItemSchema", PlaylistItemSchema);

//create playlist
app.post("/createPlaylist", async (req, res) => {
  try {
    const { playlistName, userId } = req.body;

    // Validate input
    if (!playlistName || !userId) {
      return res
        .status(400)
        .json({ message: "Playlist name and user ID are required" });
    }

    // Check if the user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if a playlist with the same name already exists for the user
    const existingPlaylist = await Playlist.findOne({ playlistName, userId });
    if (existingPlaylist) {
      return res.status(400).json({
        message: "Playlist with this name already exists for the user",
      });
    }

    // Create the playlist
    const playlist = new Playlist({
      playlistName,
      userId,
    });

    // Save the playlist to the database
    await playlist.save();

    // Return success response
    res
      .status(201)
      .json({ message: "Playlist created successfully", playlist });
  } catch (err) {
    console.error(err.message);

    // Handle Mongoose validation errors
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }

    // Handle duplicate key errors (e.g., unique constraint violation)
    if (err.code === 11000) {
      return res
        .status(400)
        .json({ message: "Playlist name must be unique for the user" });
    }

    // Handle other server errors
    res.status(500).json({ message: "Server error" });
  }
});

//get playlist all
//fixxxxxxxx
app.get("/playlist/:userId", async (req, res) => {
  try {
    const playlists = await Playlist.find({ userId: req.params.userId }).select(
      "userId playlistName" // Space-separated string
    );
    res.json({ playlists });
  } catch (error) {
    console.error("Error fetching playlists:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//post to playlist
app.post("/addToPlaylist", async (req, res) => {
  const { videoId, playlistId } = req.body;

  try {
    // Check if the video is already in the playlist
    const existingItem = await PlaylistItem.findOne({ videoId, playlistId });
    if (existingItem) {
      return res.status(400).json({ message: "Video already in playlist" });
    }

    // Create a new playlist item
    const newPlaylistItem = new PlaylistItem({
      videoId,
      playlistId,
    });

    await newPlaylistItem.save();
    res.status(201).json({ message: "Video added to playlist successfully" });
  } catch (error) {
    console.error("Error adding video to playlist:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Fetch playlist items for a video
app.get("/playlistItems/:videoId", async (req, res) => {
  const { videoId } = req.params;

  try {
    const playlistItems = await PlaylistItem.find({ videoId }).populate(
      "playlistId"
    );
    res.status(200).json(playlistItems);
  } catch (error) {
    console.error("Error fetching playlist items:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Remove video from playlist
app.delete("/removeFromPlaylist", async (req, res) => {
  const { videoId, playlistId } = req.body;

  try {
    await PlaylistItem.findOneAndDelete({ videoId, playlistId });
    res
      .status(200)
      .json({ message: "Video removed from playlist successfully" });
  } catch (error) {
    console.error("Error removing video from playlist:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Fetch Playlist Videos
app.get("/playlistVideos/:playlistId", async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.playlistId);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    const playlistItems = await PlaylistItem.find({
      playlistId: req.params.playlistId,
    })
      .populate({
        path: "videoId",
        select:
          "videoTitle videoThumbnail videoFile videoDescription createdAt",
      })
      .lean();

    // Filter out null videoIds and map to video details
    const videos = playlistItems
      .filter((item) => item.videoId !== null)
      .map((item) => ({
        _id: item.videoId._id,
        videoTitle: item.videoId.videoTitle,
        thumbnail: item.videoId.videoThumbnail, // Match frontend expectation
        url: item.videoId.videoFile, // Match frontend expectation
        description: item.videoId.videoDescription,
        createdAt: item.videoId.createdAt,
      }));

    res.status(200).json({ videos });
  } catch (error) {
    console.error("Error fetching playlist videos:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Remove Video from Playlist
app.delete("/removeFromPlaylist", async (req, res) => {
  try {
    const { videoId, playlistId, userId } = req.body;

    if (!videoId || !playlistId || !userId) {
      return res
        .status(400)
        .json({ message: "Video ID, playlist ID, and user ID are required" });
    }

    const playlist = await Playlist.findById(playlistId);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    if (playlist.userId.toString() !== userId) {
      return res
        .status(403)
        .json({ message: "Unauthorized: You do not own this playlist" });
    }

    const result = await PlaylistItem.findOneAndDelete({ videoId, playlistId });
    if (!result) {
      return res.status(404).json({ message: "Video not found in playlist" });
    }

    res
      .status(200)
      .json({ message: "Video removed from playlist successfully" });
  } catch (error) {
    console.error("Error removing video from playlist:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Delete Playlist
app.delete("/deletePlaylist/:playlistId", async (req, res) => {
  try {
    const playlistId = req.params.playlistId;

    const playlist = await Playlist.findById(playlistId);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    // Delete all playlist items
    await PlaylistItem.deleteMany({ playlistId });

    // Delete the playlist
    await Playlist.findByIdAndDelete(playlistId);

    res.status(200).json({ message: "Playlist deleted successfully" });
  } catch (error) {
    console.error("Error deleting playlist:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

//ReportVideo schema
const reportVideoSchemaStructure = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userSchema",
    required: true,
  },
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "videoSchema",
    required: true,
  },
  reportDate: {
    type: Date,
    default: Date.now,
  },
  reportReason: {
    type: String,
    required: true,
  },
  reportDescription: {
    type: String,
    default: "",
    trim: true,
  },
});
const ReportVideo = mongoose.model(
  "reportVideoSchema",
  reportVideoSchemaStructure
);

app.get("/allReports", async (req, res) => {
  try {
    const reports = await ReportVideo.find()
      .populate({
        path: "userId",
        select: "userName", // Only fetch userName from userSchema
      })
      .populate({
        path: "videoId",
        select: "videoTitle studioId", // Fetch videoTitle and studioId
        populate: {
          path: "studioId",
          select: "studioName", // Fetch studioName from studioSchema
        },
      })
      .lean(); // Convert to plain JavaScript objects for better performance
    console.log(reports);

    res.json(reports);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE a video report
app.delete("/Adminreport/:id", async (req, res) => {
  try {
    const reportId = req.params.id;
    const deletedReport = await ReportVideo.findByIdAndDelete(reportId);

    if (!deletedReport) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.status(200).json({ message: "Report deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting report", error: error.message });
  }
});

//post complaint

app.post("/reportVideo", async (req, res) => {
  const { userId, videoId, reportReason, reportDescription } = req.body;

  try {
    // Validate input
    if (!userId || !videoId || !reportReason) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Create a new report
    const newReport = new ReportVideo({
      userId,
      videoId,
      reportReason,
      reportDescription,
    });

    // Save the report to the database
    await newReport.save();

    // Send success response
    res.status(201).json({
      message: "Report submitted successfully",
      report: newReport,
    });
  } catch (error) {
    console.error("Error submitting report:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

//Like delete
app.delete("/like/:videoId/:userId", async (req, res) => {
  try {
    const { videoId, userId } = req.params;

    const deletedLike = await Like.findOneAndDelete({ videoId, userId });

    if (!deletedLike) {
      return res.status(404).json({ message: "Like not found" });
    }

    const video = await Video.findByIdAndUpdate(
      videoId,
      { $inc: { videoLike: -1 } },
      { new: true }
    );

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    res.status(200).json({ message: "Video unliked successfully", video });
  } catch (error) {
    console.error("Error unliking video:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//Video like post
app.post("/like/:videoId/:userId", async (req, res) => {
  try {
    const { videoId, userId } = req.params;

    const existingLike = await Like.findOne({ videoId, userId });

    if (existingLike) {
      return res
        .status(400)
        .json({ message: "Video already liked by the user" });
    }

    const newLike = new Like({ videoId, userId });
    await newLike.save();

    const video = await Video.findByIdAndUpdate(
      videoId,
      { $inc: { videoLike: 1 } },
      { new: true }
    );

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    res.status(201).json({ message: "Video liked successfully", video });
  } catch (error) {
    console.error("Error liking video:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// //follow schema
const followSchemaStructure = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userSchema",
  },
  studioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "studioSchema",
  },
  followDate: {
    type: Date,
    default: Date.now,
  },
});

const Follow = mongoose.model("followSchema", followSchemaStructure);

//post follow
app.post("/follow/:studioId/:userId", async (req, res) => {
  try {
    const { studioId, userId } = req.params;
    const existingFollow = await Follow.findOne({ userId, studioId });
    if (existingFollow) {
      return res.status(400).json({
        message: "User is already following this studio",
      });
    }
    const newFollow = new Follow({ userId, studioId });
    await newFollow.save();
    res.status(201).json({ message: "User followed successfully" });
  } catch (error) {
    console.error("Error following studio:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

//delete follow
app.delete("/follow/:studioId/:userId", async (req, res) => {
  try {
    const { studioId, userId } = req.params;
    const existingFollow = await Follow.findOne({ userId, studioId });
    if (!existingFollow) {
      return res
        .status(404)
        .json({ message: "User is not following this studio" });
    }
    await Follow.findOneAndDelete({ userId, studioId });
    res.status(200).json({ message: "User unfollowed successfully" });
  } catch (error) {
    console.error("Error unfollowing studio:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

//comments actions

//Comment schema
const commentSchemaStructure = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userSchema",
  },
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "videoSchema",
  },
  commentText: {
    type: String,
    required: true,
  },
  commentDate: {
    type: Date,
    default: Date.now,
  },
  replies: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "userSchema",
      },
      replyText: {
        type: String,
        required: true,
      },
      replyDate: {
        type: Date,
        default: Date.now,
      },
    },
  ],
});
const Comment = mongoose.model("commentSchema", commentSchemaStructure);

// POST - Add a new comment
app.post("/comments", async (req, res) => {
  try {
    const { userId, videoId, commentText } = req.body;
    console.log(req.body);

    if (!userId || !videoId || !commentText) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newComment = new Comment({
      userId,
      videoId,
      commentText,
      commentDate: Date.now(),
      replies: [],
    });

    await newComment.save();

    // Populate the user data before sending response to match frontend expectations
    const populatedComment = await Comment.findById(newComment._id).populate(
      "userId",
      "username avatar _id"
    );

    res.status(201).json({
      message: "Comment added successfully",
      comment: populatedComment,
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET - Get all comments for a video
app.get("/comments/video/:videoId", async (req, res) => {
  try {
    const { videoId } = req.params;

    const comments = await Comment.find({ videoId })
      .populate("userId", "username avatar _id") // Include _id to match frontend
      .populate({
        path: "replies.userId",
        select: "username avatar _id",
      }) // Populate user info for replies
      .sort({ commentDate: -1 }); // Sort by newest first

    res.status(200).json(comments);
  } catch (error) {
    console.error("Error fetching comments:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// PUT - Update a comment
app.put("/comments/:commentId", async (req, res) => {
  try {
    const { commentId } = req.params;
    const { commentText } = req.body;

    if (!commentText) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const updatedComment = await Comment.findByIdAndUpdate(
      commentId,
      { commentText },
      { new: true }
    ).populate("userId", "username avatar _id");

    if (!updatedComment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    res.status(200).json({
      message: "Comment updated successfully",
      comment: updatedComment,
    });
  } catch (error) {
    console.error("Error updating comment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE - Delete a comment
app.delete("/comments/:commentId", async (req, res) => {
  try {
    const { commentId } = req.params;

    const deletedComment = await Comment.findByIdAndDelete(commentId);

    if (!deletedComment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Error deleting comment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST - Add a reply to a comment
app.post("/comments/:commentId/replies", async (req, res) => {
  try {
    const { commentId } = req.params;
    const { userId, replyText } = req.body;

    if (!userId || !replyText) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const newReply = {
      userId,
      replyText,
      replyDate: Date.now(),
    };

    comment.replies.push(newReply);
    await comment.save();

    // Get the reply with populated user data
    const updatedComment = await Comment.findById(commentId).populate({
      path: "replies.userId",
      select: "username avatar _id",
    });

    // Find the newly added reply (should be the last one)
    const addedReply =
      updatedComment.replies[updatedComment.replies.length - 1];

    res.status(201).json({
      message: "Reply added successfully",
      reply: addedReply,
    });
  } catch (error) {
    console.error("Error adding reply:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE - Delete a reply
app.delete("/comments/:commentId/replies/:replyId", async (req, res) => {
  try {
    const { commentId, replyId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Filter out the reply to be deleted
    comment.replies = comment.replies.filter(
      (reply) => reply._id.toString() !== replyId
    );

    await comment.save();

    res.status(200).json({ message: "Reply deleted successfully" });
  } catch (error) {
    console.error("Error deleting reply:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

//Hastag table
const hastagSchema = new mongoose.Schema({
  Name: {
    type: String,
    required: true,
  },
});
const Hashtag = mongoose.model("hastagSchema", hastagSchema);

const videoHashTag = new mongoose.Schema({
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "videoSchema",
  },
  hashtagId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "hastagSchema",
  },
});
const VideoHashTag = mongoose.model("videoHashTag", videoHashTag);

const streamKeySchema = new mongoose.Schema(
  {
    studioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "studioSchema",
      required: true,
    },
    key: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["valid", "invalid"],
      default: "valid",
    },
  },
  {
    timestamps: true,
  }
);

const StreamKey = mongoose.model("StreamKey", streamKeySchema);

// POST /api/stream-key
app.post("/streamKeySave", async (req, res) => {
  try {
    const { studioId, key } = req.body;
    console.log(req.body);

    if (!studioId || !key) {
      return res
        .status(400)
        .json({ message: "Studio ID and stream key are required" });
    }
    const StreamKeyOld = await StreamKey.findOne({
      status: "true",
      studioId: studioId,
    });
    if (StreamKeyOld) {
      res.status(201).json(StreamKeyOld);
    } else {
      const newStreamKey = new StreamKey({
        studioId,
        key,
        status: "valid", // default to "valid" if not provided
      });

      const savedKey = await newStreamKey.save();
      res.status(201).json(savedKey);
    }
  } catch (error) {
    console.error("Error saving stream key:", error);
    res.status(500).json({ message: "Server error" });
  }
});
//get stream key
app.get("/api/stream-key/:studioId", async (req, res) => {
  try {
    const { studioId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studioId)) {
      return res.status(400).json({ message: "Invalid Studio ID" });
    }

    const streamKey = await StreamKey.findOne({
      studioId,
      status: "valid",
    });

    if (!streamKey) {
      return res.json({ message: "No valid stream key found" });
    }

    res.status(200).json(streamKey);
  } catch (error) {
    console.error("Error fetching stream key:", error);
    res.status(500).json({ message: "Server error" });
  }
});

//get live stream id
app.get("/livestream/by-stream-key/:streamKey", async (req, res) => {
  try {
    const { streamKey } = req.params;

    const liveStream = await LiveStream.findOne({ streamKey })
      .select("_id")
      .lean();

    if (!liveStream) {
      return res.status(404).json({ error: "Live stream not found" });
    }

    res.json({ livestreamId: liveStream._id }); // Note the field name 'livestreamId'
  } catch (error) {
    console.error("Error fetching live stream:", error);
    res.status(500).json({ error: "Server error" });
  }
});

//settings
app.get("/api/user/id/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ userEmail: user.userEmail, userName: user.userName });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user email by _id
app.put("/api/user/id/:id", async (req, res) => {
  try {
    const { userEmail } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { userEmail, userName: userEmail.split("@")[0] },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ userEmail: user.userEmail, userName: user.userName });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user password by _id
app.patch("/api/user/password/id/:id", async (req, res) => {
  try {
    const { userPassword } = req.body;
    const hashedPassword = await bcrypt.hash(userPassword, 10);
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { userPassword: hashedPassword },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user by _id
app.delete("/api/user/id/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Liked
app.get("/liked-videos/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // 1. Validate userId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user ID format" });
    }

    // 2. Fetch liked videos (with populated video details)
    const likedVideos = await Like.find({ userId })
      .populate({
        path: "videoId",
        select:
          "videoThumbnail videoTitle videoDescription videoLike videoComment",
      })
      .sort({ likeDate: -1 });

    // 3. Filter out likes where video was deleted (videoId is null)
    const validLikedVideos = likedVideos.filter(
      (like) => like.videoId !== null
    );

    // 4. Map to the required structure (with corrected thumbnail URL)
    const videos = validLikedVideos.map((like) => ({
      id: like.videoId._id,
      thumbnail: `http://localhost:5000/thumbnail/${like.videoId.videoThumbnail}`, // Fixed URL format
      title: like.videoId.videoTitle,
      description: like.videoId.videoDescription,
      likes: like.videoId.videoLike,
      comments: like.videoId.videoComment,
      likeDate: like.likeDate,
    }));

    res.status(200).json({ videos });
  } catch (error) {
    console.error("Error fetching liked videos:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

//notifi
app.get("/noti/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Step 1: Find all studios the user follows
    const follows = await Follow.find({ userId }).populate("studioId");
    if (!follows || follows.length === 0) {
      return res.status(200).json({ notifications: [] });
    }

    // Step 2: Get studio IDs
    const studioIds = follows.map((follow) => follow.studioId._id);

    // Step 3: Find videos uploaded by these studios (e.g., within the last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const videos = await Video.find({
      studioId: { $in: studioIds },
      createdAt: { $gte: sevenDaysAgo }, // Assuming videos have a createdAt field
    })
      .populate("studioId")
      .sort({ createdAt: -1 }) // Sort by newest first
      .limit(10); // Limit to 10 notifications

    // Step 4: Format notifications
    const notifications = videos.map((video) => ({
      id: video._id,
      type: "video",
      streamer: video.studioId.studioName,
      message: `uploaded a new video: ${video.videoTitle}`,
      time: video.createdAt.toLocaleString(), // Format date as needed
    }));

    res.status(200).json({ notifications });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});
//count msg
app.get("/message-count/:liveId", async (req, res) => {
  try {
    const { liveId } = req.params;
    console.log(req.params);

    // Validate if liveId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(liveId)) {
      return res.status(400).json({ error: "Invalid LiveId format" });
    }

    const messageCount = await LiveChat.countDocuments({ LiveId: liveId });
    console.log(messageCount);

    res.json({
      success: true,
      liveId: liveId,
      messageCount: messageCount,
    });
  } catch (error) {
    console.error("Error fetching message count:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// GET: Fetch studio data
app.get("/studio/:sid", async (req, res) => {
  try {
    const studio = await Studio.findById(req.params.sid);
    if (!studio) {
      return res.status(404).json({ message: "Studio not found" });
    }
    res.json({
      studioName: studio.studioName,
      studioEmail: studio.studioEmail,
      studioPassword: studio.studioPassword, // Note: In production, don't return password
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT: Update studio profile by ID
app.put("/UpdateProfile/:sid", async (req, res) => {
  try {
    console.log("PUT /UpdateProfile/:sid request body:", req.body); // Log request body
    const { studioName, studioEmail, studioPassword } = req.body;

    // Validate input
    if (!studioName || !studioEmail || !studioPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate ObjectID
    if (!mongoose.Types.ObjectId.isValid(req.params.sid)) {
      return res.status(400).json({ message: "Invalid studio ID" });
    }

    // Update without hashing password
    const updatedStudio = await Studio.findByIdAndUpdate(
      req.params.sid,
      { studioName, studioEmail, studioPassword },
      { new: true, runValidators: true }
    );

    if (!updatedStudio) {
      return res.status(404).json({ message: "Studio not found" });
    }

    res.json({ message: "Profile updated successfully" });
  } catch (err) {
    console.error("PUT /UpdateProfile/:sid error:", err); // Log error
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE: Delete studio account by ID
app.delete("/studio/:sid", async (req, res) => {
  try {
    const deletedStudio = await Studio.findByIdAndDelete(req.params.sid);
    if (!deletedStudio) {
      return res.status(404).json({ message: "Studio not found" });
    }
    res.json({ message: "Account deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

//end
app.post("/endStream/:streamKey/:liveStreamId", async (req, res) => {
  try {
    const { streamKey, liveStreamId } = req.params;

    // Validate liveStreamId
    if (!mongoose.Types.ObjectId.isValid(liveStreamId)) {
      return res.status(400).json({ error: "Invalid liveStreamId" });
    }

    // Find and update the live stream
    const liveStream = await LiveStream.findOneAndUpdate(
      {
        _id: liveStreamId,
        streamKey: streamKey,
      },
      {
        isLive: false,
        endedAt: new Date(),
      },
      { new: true }
    );

    if (!liveStream) {
      return res
        .status(404)
        .json({ error: "Live stream not found or streamKey mismatch" });
    }

    res.status(200).json({
      message: "Stream ended successfully",
      liveStream,
    });
  } catch (error) {
    console.error("Error ending stream:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


app.get('/StudioallVideos', async (req, res) => {
  try {
    const { studioId } = req.query; // Get studioId from query params

    // Validate studioId
    if (!studioId) {
      return res.status(400).json({ message: 'studioId is required' });
    }

    // Check if studio exists
    const studio = await Studio.findById(studioId);
    if (!studio) {
      return res.status(404).json({ message: 'Studio not found' });
    }

    // Fetch videos for the studio
    const videos = await Video.find({ studioId }).sort({ createdAt: -1 });
    res.status(200).json(videos);
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE a video by videoId
app.delete('/video/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;
    const { studioId } = req.query; // Get studioId from query params for authorization

    // Validate inputs
    if (!videoId || !studioId) {
      return res.status(400).json({ message: 'videoId and studioId are required' });
    }

    // Check if studio exists
    const studio = await Studio.findById(studioId);
    if (!studio) {
      return res.status(404).json({ message: 'Studio not found' });
    }

    // Find the video
    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Verify the video belongs to the studio
    if (video.studioId.toString() !== studioId) {
      return res.status(403).json({ message: 'Unauthorized: Video does not belong to this studio' });
    }

    // Delete the video
    await Video.findByIdAndDelete(videoId);
    res.status(200).json({ message: 'Video deleted successfully' });
  } catch (error) {
    console.error('Error deleting video:', error);
    res.status(500).json({ message: 'Server error' });
  }
});