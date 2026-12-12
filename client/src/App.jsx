import React from "react";

import { BrowserRouter as Router, Route } from "react-router-dom";

import Join from "./Components/Join/Join.jsx";
import Chat from "./Components/Chat/Chat.jsx";

const App = () => (
  <Router>
    <Route path="/" exact component={Join} /> 
    <Route path="/chat" component={Chat} /> 
  </Router>
);

export default App;
