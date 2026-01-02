const chatBox = document.getElementById("chatBox");
const input = document.getElementById("userInput");

let chatHistory = []; // resets on reload

function addMessage(text, sender) {
  const msg = document.createElement("div");
  msg.classList.add(sender === "user" ? "ai-user" : "ai-bot");
  msg.innerHTML = marked.parse(text);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  input.value = "";
  input.disabled = true;

  chatHistory.push({ role: "user", content: message });

  // ⏳ Typing indicator
  const typing = document.createElement("div");
  typing.className = "ai-msg ai-bot typing";
  typing.textContent = "Assistant is typing...";
  chatBox.appendChild(typing);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    const response = await fetch("http://127.0.0.1:5000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: chatHistory })
    });

    const data = await response.json();

    // ❌ Remove typing indicator
    typing.remove();

    addMessage(data.reply, "bot");
    chatHistory.push({ role: "assistant", content: data.reply });

  } catch (error) {
    typing.remove();
    addMessage("⚠️ Assistant unavailable.", "bot");
  } finally {
    input.disabled = false;
    input.focus();
  }
}


