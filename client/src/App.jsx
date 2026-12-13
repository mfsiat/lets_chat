import React from "react";

import { BrowserRouter, Route, Routes } from "react-router-dom";

import Join from "./Components/Join/Join.jsx";
import Chat from "./Components/Chat/Chat.jsx";

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Join />} />
      <Route path="/chat" element={<Chat />} />
    </Routes>
  </BrowserRouter>
);

export default App;
