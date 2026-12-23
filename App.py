from pathlib import Path
import joblib
import pandas as pd
from flask import Flask, jsonify, render_template, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app) 

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "crop_dt_model.joblib"

# For Google Colab Model joblib
model = joblib.load(MODEL_PATH)
FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]


@app.route("/")
def home():
    # For (static/style.css and static/app.js) load
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(silent=True) or {}

    try:
        values = [float(data[feat]) for feat in FEATURES]
    except (KeyError, TypeError, ValueError):
        return jsonify({
            "error": "Sabhi 7 fields (N, P, K, temperature, humidity, ph, rainfall) valid numbers hone chahiye."
        }), 400

    input_df = pd.DataFrame([values], columns=FEATURES)
    prediction = str(model.predict(input_df)[0])

    response = {"crop": prediction.upper()}

#For top 3 matching
    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(input_df)[0]
        top_idx = probs.argsort()[::-1][:3]
        response["top_matches"] = [
            {
                "crop": str(model.classes_[i]).upper(),
                "confidence": round(float(probs[i]) * 100, 2),
            }
            for i in top_idx
            if probs[i] > 0
        ]

    return jsonify(response)


if __name__ == "__main__":
    app.run(debug=True, port=5000)