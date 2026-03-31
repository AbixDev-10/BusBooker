import { createChatBotMessage } from "react-chatbot-kit";

class ActionProvider {
  constructor(createChatBotMessage, setStateFunc) {
    this.createChatBotMessage = createChatBotMessage;
    this.setState = setStateFunc;
  }

  handleBooking() {
    const msg = this.createChatBotMessage(
      "To book a bus: Search → Select Seats → Login → Pay ✅"
    );
    this.updateChat(msg);
  }

  handlePayment() {
    const msg = this.createChatBotMessage(
      "We support Razorpay. Payments are 100% secure 🔒"
    );
    this.updateChat(msg);
  }

  handleUnknown() {
    const msg = this.createChatBotMessage(
      "Sorry 😅 I didn’t understand. Try: booking, payment, login"
    );
    this.updateChat(msg);
  }

  updateChat(message) {
    this.setState((prev) => ({
      ...prev,
      messages: [...prev.messages, message],
    }));
  }
}

export default ActionProvider;
