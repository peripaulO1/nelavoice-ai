(function () {
  "use strict";

  const messagesEl = document.getElementById("messages");
  const historyEl = document.getElementById("history-list");
  const historyCount = document.getElementById("history-count");
  const cropList = document.getElementById("crop-list");
  const form = document.getElementById("composer");
  const input = document.getElementById("input");
  const mic = document.getElementById("mic");
  const statusEl = document.getElementById("status");
  const speakToggle = document.getElementById("speak-replies");
  const langToggle = document.getElementById("lang-toggle");
  const clearBtn = document.getElementById("clear-history");

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let listening = false;
  let voiceLang = "te-IN";
  let sending = false;

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function formatTime(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" });
  }

  function scrollMessages() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addBubble(entry) {
    const node = document.createElement("article");
    node.className = "bubble " + (entry.role === "user" ? "user" : "assistant");
    node.textContent = entry.text;
    const meta = document.createElement("span");
    meta.className = "meta";
    const bits = [entry.role === "user" ? (entry.source === "voice" ? "Voice" : "Typed") : "NelaVoice"];
    if (entry.crop) bits.push(entry.crop);
    if (entry.language) bits.push(entry.language);
    bits.push(formatTime(entry.at));
    meta.textContent = bits.filter(Boolean).join(" · ");
    node.appendChild(meta);
    messagesEl.appendChild(node);
  }

  function renderThread(list) {
    messagesEl.innerHTML = "";
    if (!list.length) {
      addBubble({
        role: "assistant",
        text: "నమస్కారం. నేను నేలవాయిస్. మాట్లాడండి లేదా టైప్ చేయండి. పంట పేరు, నేల, లేదా పురుగు చెప్పండి.\n\nNamaskaram. Speak or type a crop, soil, or pest question. No internet API is used.",
        at: new Date().toISOString(),
        language: "te"
      });
    } else {
      list.forEach(addBubble);
    }
    scrollMessages();
    renderHistory(list);
  }

  function renderHistory(list) {
    historyEl.innerHTML = "";
    const turns = [];
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].role === "user") {
        turns.push({ user: list[i], answer: list[i + 1] && list[i + 1].role === "assistant" ? list[i + 1] : null });
      }
    }
    historyCount.textContent = String(turns.length);
    if (!turns.length) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "No saved turns yet.";
      historyEl.appendChild(empty);
      return;
    }
    turns.slice().reverse().forEach((turn) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-item";
      const title = document.createElement("strong");
      title.textContent = turn.user.text.slice(0, 80);
      const sub = document.createElement("span");
      sub.textContent = (turn.answer ? turn.answer.text : "").slice(0, 90);
      btn.appendChild(title);
      btn.appendChild(sub);
      btn.addEventListener("click", function () {
        input.value = turn.user.text;
        input.focus();
      });
      li.appendChild(btn);
      historyEl.appendChild(li);
    });
  }

  function pickVoice(lang) {
    const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    const wanted = lang === "te" ? "te" : "en";
    return (
      voices.find((voice) => voice.lang && voice.lang.toLowerCase().startsWith(wanted)) ||
      voices.find((voice) => voice.lang && voice.lang.toLowerCase().startsWith("en")) ||
      voices[0] ||
      null
    );
  }

  function speak(text, language) {
    if (!speakToggle.checked || !window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(language);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = language === "te" ? "te-IN" : "en-IN";
    }
    utterance.rate = language === "te" ? 0.95 : 1;
    window.speechSynthesis.speak(utterance);
  }

  async function sendMessage(text, source) {
    const message = text.trim();
    if (!message || sending) return;
    sending = true;
    setStatus(source === "voice" ? "Heard you. Thinking…" : "Thinking…");
    addBubble({ role: "user", text: message, source: source, at: new Date().toISOString() });
    scrollMessages();
    input.value = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message, source: source })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      renderThread(data.messages || []);
      speak(data.reply, data.language);
      setStatus(data.crop ? "Answered about " + data.crop + "." : "Answer ready.");
    } catch (err) {
      setStatus(err.message || "Could not reach NelaVoice.");
      addBubble({
        role: "assistant",
        text: "సర్వర్ సమాధానం ఇవ్వలేదు. npm start తో సర్వర్ నడుస్తోందో చూడండి.",
        at: new Date().toISOString()
      });
    } finally {
      sending = false;
    }
  }

  function setupRecognition() {
    if (!SpeechRecognition) {
      mic.disabled = true;
      setStatus("This browser has no speech recognition. Type your question. Chrome or Edge can listen.");
      return;
    }
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = voiceLang;

    recognition.onstart = function () {
      listening = true;
      mic.classList.add("listening");
      mic.setAttribute("aria-pressed", "true");
      setStatus(voiceLang === "te-IN" ? "వింటున్నాను… మాట్లాడండి." : "Listening… speak now.");
    };

    recognition.onresult = function (event) {
      let finalText = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += piece;
        else interim += piece;
      }
      input.value = (finalText || interim).trim();
      if (finalText.trim()) sendMessage(finalText, "voice");
    };

    recognition.onerror = function (event) {
      listening = false;
      mic.classList.remove("listening");
      const reason = event.error || "unknown";
      if (reason === "not-allowed") {
        setStatus("Microphone permission blocked. Allow the mic, or type instead.");
      } else if (reason === "no-speech") {
        setStatus("No speech heard. Try again closer to the microphone.");
      } else {
        setStatus("Voice error: " + reason);
      }
    };

    recognition.onend = function () {
      listening = false;
      mic.classList.remove("listening");
      mic.setAttribute("aria-pressed", "false");
    };
  }

  mic.addEventListener("click", function () {
    if (!recognition) return;
    if (listening) {
      recognition.stop();
      return;
    }
    recognition.lang = voiceLang;
    try {
      window.speechSynthesis && window.speechSynthesis.cancel();
      recognition.start();
    } catch (err) {
      setStatus("Voice is already starting. Wait a second and tap Speak again.");
    }
  });

  langToggle.addEventListener("click", function () {
    voiceLang = voiceLang === "te-IN" ? "en-IN" : "te-IN";
    langToggle.textContent = voiceLang === "te-IN" ? "Voice: తెలుగు" : "Voice: English";
    setStatus(voiceLang === "te-IN" ? "Voice input set to Telugu (te-IN)." : "Voice input set to English (en-IN).");
  });

  speakToggle.addEventListener("change", function () {
    if (!speakToggle.checked && window.speechSynthesis) window.speechSynthesis.cancel();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    sendMessage(input.value, "text");
  });

  input.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input.value, "text");
    }
  });

  clearBtn.addEventListener("click", async function () {
    if (!window.confirm("Clear saved conversation history on this server?")) return;
    const response = await fetch("/api/history", { method: "DELETE" });
    if (response.ok) {
      renderThread([]);
      setStatus("History cleared.");
    }
  });

  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      sendMessage(chip.getAttribute("data-ask") || chip.textContent, "text");
    });
  });

  async function loadCrops() {
    try {
      const response = await fetch("/api/crops");
      const crops = await response.json();
      cropList.innerHTML = "";
      crops.forEach(function (crop) {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "crop-item";
        const title = document.createElement("strong");
        title.textContent = crop.te + " · " + crop.en;
        const sub = document.createElement("span");
        sub.textContent = (crop.pests || []).slice(0, 2).join(", ");
        btn.appendChild(title);
        btn.appendChild(sub);
        btn.addEventListener("click", function () {
          const question = /[\u0C00-\u0C7F]/.test(crop.te)
            ? crop.te + " సాగు సలహా చెప్పు"
            : "Advice for " + crop.en;
          sendMessage(question, "text");
        });
        li.appendChild(btn);
        cropList.appendChild(li);
      });
    } catch (err) {
      cropList.innerHTML = "<li class='empty'>Crop list unavailable.</li>";
    }
  }

  async function loadHistory() {
    try {
      const response = await fetch("/api/history");
      const data = await response.json();
      renderThread(data.messages || []);
    } catch (err) {
      renderThread([]);
      setStatus("Server not reachable yet.");
    }
  }

  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = function () {
      pickVoice("te");
    };
  }

  setupRecognition();
  loadCrops();
  loadHistory();
})();
