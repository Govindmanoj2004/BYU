import React from "react";
import { Route, Routes } from "react-router-dom";
import Studios from "./pages/Studios";
import Users from "./pages/Users";
import Videos from "./pages/Videos";
import LIveStreams from "./pages/LIveStreams";
import Complaints from "./pages/Complaints";

const AdminRouter = () => {
  return (
    <Routes>
      <Route path="/allStudios" element={<Studios />} />
      <Route path="/allUsers" element={<Users />} />
      <Route path="/allVideos" element={<Videos />} />
      <Route path="/allLive" element={<LIveStreams />} />
      <Route path="/allComplaints" element={<Complaints />} />
    </Routes>
  );
};

export default AdminRouter;
