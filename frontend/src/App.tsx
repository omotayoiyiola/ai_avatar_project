import React from "react";
import Chat from "./components/Chat";
import "./index.css";

function App() {
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Personal AI Avatar</h1>
      <Chat />
    </div>
  );
}

export default App;
