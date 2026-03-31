import { useState } from "react";
import Chatbot from "react-chatbot-kit";
import "react-chatbot-kit/build/main.css";

import config from "../chatbot/config";
import MessageParser from "../chatbot/MessageParser";
import ActionProvider from "../chatbot/ActionProvider";

import "./FloatingChatbot.css";

const FloatingChatbot = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && (
        <div className="chatbot-box">
          <Chatbot
            config={config}
            messageParser={MessageParser}
            actionProvider={ActionProvider}
          />
        </div>
      )}

      <button className="chatbot-fab" onClick={() => setOpen(!open)}>
        🤖
      </button>
    </>
  );
};

export default FloatingChatbot;
