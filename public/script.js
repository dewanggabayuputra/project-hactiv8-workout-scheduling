const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Array untuk menyimpan riwayat percakapan agar bot memiliki konteks (memory)
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Tampilkan pesan user di UI
  appendMessage('user', userMessage);
  input.value = '';

  // Tambahkan pesan user ke riwayat
  conversationHistory.push({ role: 'user', text: userMessage });

  // Show temporary "Thinking..." bot message
  const botMessageDiv = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        // Kirim seluruh riwayat percakapan, bukan hanya pesan terakhir
        conversation: conversationHistory
      })
    });

    if (!response.ok) throw new Error('Network response was not ok');

    const data = await response.json();

    if (data && data.result) {
      // Render respon AI sebagai HTML menggunakan library marked
      botMessageDiv.innerHTML = marked.parse(data.result);
      
      // Tambahkan balasan bot ke riwayat agar konteks terjaga
      // Note: SDK Google GenAI menggunakan role 'model' untuk bot
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      botMessageDiv.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error:', error);
    botMessageDiv.textContent = 'Failed to get response from server.';
  }

  // Scroll to bottom after update
  chatBox.scrollTop = chatBox.scrollHeight;
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  // Menggunakan innerText/textContent untuk keamanan, tapi jika ingin format bold/list dari AI bisa dipertimbangkan innerHTML (dengan sanitasi)
  msg.innerText = text; 
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
