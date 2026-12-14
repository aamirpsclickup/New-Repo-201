(function () {
  "use strict";

  const WORDS = [
    "browser", "cascade", "function", "hangman", "internet", "javascript",
    "keyboard", "monitor", "network", "pixel", "responsive", "variable"
  ];
  const MAX_WRONG = 6;
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const wordEl = document.getElementById("word");
  const keyboardEl = document.getElementById("keyboard");
  const statusEl = document.getElementById("status");
  const wrongCountEl = document.getElementById("wrong-count");
  const newGameButton = document.getElementById("new-game");
  const figureParts = Array.from(document.querySelectorAll("[data-part]"));

  let answer = "";
  let guessedLetters = new Set();
  let wrongGuesses = 0;
  let roundOver = false;
  let previousAnswer = "";

  function selectWord() {
    const choices = WORDS.length > 1
      ? WORDS.filter(function (word) { return word !== previousAnswer; })
      : WORDS;
    return choices[Math.floor(Math.random() * choices.length)].toUpperCase();
  }

  function buildKeyboard() {
    keyboardEl.replaceChildren();
    ALPHABET.split("").forEach(function (letter) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "key";
      button.textContent = letter;
      button.dataset.letter = letter;
      button.setAttribute("aria-label", "Guess " + letter);
      button.addEventListener("click", function () { makeGuess(letter); });
      keyboardEl.appendChild(button);
    });
  }

  function renderWord(revealAll) {
    wordEl.replaceChildren();
    answer.split("").forEach(function (letter) {
      const slot = document.createElement("span");
      const visible = revealAll || guessedLetters.has(letter);
      slot.className = "letter-slot";
      slot.textContent = visible ? letter : "";
      slot.setAttribute("aria-label", visible ? letter : "blank");
      wordEl.appendChild(slot);
    });
  }

  function updateDrawing() {
    wrongCountEl.textContent = String(wrongGuesses);
    figureParts.forEach(function (part, index) {
      part.hidden = index >= wrongGuesses;
    });
  }

  function setStatus(message, modifier) {
    statusEl.textContent = message;
    statusEl.className = "status" + (modifier ? " status--" + modifier : "");
  }

  function disableKeyboard() {
    keyboardEl.querySelectorAll("button").forEach(function (button) {
      button.disabled = true;
    });
  }

  function hasWon() {
    return answer.split("").every(function (letter) {
      return guessedLetters.has(letter);
    });
  }

  function makeGuess(input) {
    const letter = String(input).toUpperCase();
    if (roundOver || !/^[A-Z]$/.test(letter) || guessedLetters.has(letter)) return;

    guessedLetters.add(letter);
    const button = keyboardEl.querySelector('[data-letter="' + letter + '"]');
    const isCorrect = answer.includes(letter);

    if (button) {
      button.disabled = true;
      button.classList.add(isCorrect ? "key--correct" : "key--wrong");
    }

    if (isCorrect) {
      renderWord(false);
      if (hasWon()) {
        roundOver = true;
        disableKeyboard();
        setStatus("You won! The word was " + answer + ".", "win");
      } else {
        setStatus("Correct — " + letter + " is in the word.");
      }
      return;
    }

    wrongGuesses += 1;
    updateDrawing();
    if (wrongGuesses >= MAX_WRONG) {
      roundOver = true;
      renderWord(true);
      disableKeyboard();
      setStatus("Game over. The word was " + answer + ".", "loss");
    } else {
      setStatus("No " + letter + ". Try another letter.");
    }
  }

  function startNewGame() {
    answer = selectWord();
    previousAnswer = answer;
    guessedLetters = new Set();
    wrongGuesses = 0;
    roundOver = false;
    buildKeyboard();
    renderWord(false);
    updateDrawing();
    setStatus("Choose a letter to begin.");
  }

  document.addEventListener("keydown", function (event) {
    if (!event.ctrlKey && !event.metaKey && !event.altKey && /^[a-zA-Z]$/.test(event.key)) {
      makeGuess(event.key);
    }
  });
  newGameButton.addEventListener("click", startNewGame);
  startNewGame();
})();
