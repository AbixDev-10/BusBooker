class MessageParser {
  constructor(actionProvider) {
    this.actionProvider = actionProvider;
  }

  parse(message) {
    const lower = message.toLowerCase();

    if (lower.includes("book")) {
      this.actionProvider.handleBooking();
    } else if (lower.includes("payment")) {
      this.actionProvider.handlePayment();
    } else {
      this.actionProvider.handleUnknown();
    }
  }
}

export default MessageParser;
