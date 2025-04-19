import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./Components/Home/Home";
import History from "./pages/History";
import Liked from "./pages/Liked";
import Report from "./pages/Report";
import About from "./pages/About";
import Luffy from "./../assets/luffy.jpg";
import Play from "./pages/Play";
import Playlist from "./pages/Playlist";
import Settings from "./pages/settings";
import LiveStreams from "./pages/LiveStreams";
import Live from "./pages/Live";

const RouterUser = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* <Route path="/history" element={<History />} /> */}
      <Route path="/liked" element={<Liked />} />
      <Route path="/report" element={<Report />} />
      <Route path="/about" element={<About />} />
      <Route path="*" element={<Home />} />
      <Route path="/playlist" element={<Playlist />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/live/:streamId" element={<Live />} />
      <Route path="/live-streams" element={<LiveStreams />} />

      <Route path="/play/:id" element={<Play />} />
    </Routes>
  );
};

export default RouterUser;
