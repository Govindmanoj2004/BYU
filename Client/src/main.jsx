import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RouterMain from "./RouterMain.jsx";
import { SocketContext } from "./socketConfig/socketContext.jsx";
import { socket } from "./socketConfig/socket.js";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <SocketContext.Provider value={{ socket }}>
      <ToastContainer />
      <RouterMain />
    </SocketContext.Provider>
  </BrowserRouter>
);
