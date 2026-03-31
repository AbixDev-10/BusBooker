import { createChatBotMessage } from "react-chatbot-kit";

const config = {
  botName: "BusBot 🤖",
  
  initialMessages: [
    createChatBotMessage("Hi 👋 How can I help you?")
  ],
};

export default config;
