const form = document.getElementById("cropForm");
const resultBox = document.getElementById("resultBox");
const errorBox = document.getElementById("errorBox");
const submitBtn = document.getElementById("submitBtn");

function fillValues(vals) {
  Object.entries(vals).forEach(([key, value]) => {
    const input = document.getElementById(key);
    if (input) {
      input.value = value;
    }
  });
}

document.getElementById("preset1").addEventListener("click", () => {
  fillValues({
    N: 90,
    P: 42,
    K: 43,
    temperature: 20.87,
    humidity: 82.0,
    ph: 6.5,
    rainfall: 202.93,
  });
});

document.getElementById("preset2").addEventListener("click", () => {
  fillValues({
    N: 95,
    P: 65,
    K: 88,
    temperature: 45,
    humidity: 25,
    ph: 7,
    rainfall: 254,
  });
});

document.getElementById("clearBtn").addEventListener("click", () => {
  form.reset();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.style.display = "none";
  submitBtn.disabled = true;
  submitBtn.textContent = "Predicting...";

  const payload = Object.fromEntries(new FormData(form).entries());

  try {
    // API call for connect Flask to JS
    const res = await fetch("/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Prediction error aaya.");
    }

    const listHtml =
      Array.isArray(data.top_matches) && data.top_matches.length
        ? `<ul class="matches">${data.top_matches
            .map(
              (m) =>
                `<li><span>${m.crop}</span><strong>${m.confidence}%</strong></li>`,
            )
            .join("")}</ul>`
        : "";

    resultBox.innerHTML = `
      <div class="result-caption">Recommended Crop</div>
      <div class="crop-big">${data.crop}</div>
      ${listHtml}
    `;
  } catch (err) {
    errorBox.textContent =
      " Not connect to Flask server. First connect to 'Python app.py' then open it http://127.0.0.1:5000 in browser.";
    errorBox.style.display = "block";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Recommend Crop";
  }
});
