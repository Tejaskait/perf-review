"""ML service: sentiment (VADER), trend (linear regression), skill gaps + learning."""
import re
from flask import Flask, request, jsonify
from sklearn.linear_model import LinearRegression
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

app, vader = Flask(__name__), SentimentIntensityAnalyzer()
COURSES = {
    "communication": ["Writing for clarity", "Presenting to stakeholders"],
    "technical": ["System design fundamentals", "Testing and code review practice"],
    "leadership": ["Coaching and delegation", "Leading without authority"],
    "teamwork": ["Giving and receiving feedback", "Collaboration workshop"],
    "problemSolving": ["Root cause analysis", "Decision frameworks"],
}

def label(score):
    return "positive" if score >= 0.05 else "negative" if score <= -0.05 else "neutral"

@app.post("/sentiment")
def sentiment():
    text = (request.json or {}).get("text", "").strip()
    parts = [s for s in re.split(r"(?<=[.!?;])\s+|\bbut\b|\bhowever\b", text) if s and s.strip()]
    scored = [(s.strip(" ,"), vader.polarity_scores(s)["compound"]) for s in parts]
    total = vader.polarity_scores(text)["compound"]
    return jsonify(score=total, label=label(total),
                   strengths=[s for s, c in scored if c >= 0.3],
                   concerns=[s for s, c in scored if c <= -0.2])

@app.post("/trend")
def trend():
    ratings = (request.json or {}).get("ratings", [])
    if len(ratings) < 2:
        return jsonify(direction="insufficient data", slope=0, predicted=None, points=len(ratings))
    model = LinearRegression().fit([[i] for i in range(len(ratings))], ratings)
    slope = float(model.coef_[0])
    nxt = min(5.0, max(1.0, float(model.predict([[len(ratings)]])[0])))
    direction = "improving" if slope > 0.1 else "declining" if slope < -0.1 else "stable"
    return jsonify(direction=direction, slope=round(slope, 2), predicted=round(nxt, 2), points=len(ratings))

@app.post("/skills")
def skills():
    body = request.json or {}
    have, need = body.get("current", {}), body.get("required", {})
    gaps = sorted(({"skill": k, "current": have.get(k, 0), "required": v, "gap": round(v - have.get(k, 0), 2)}
                   for k, v in need.items() if v > have.get(k, 0)), key=lambda g: -g["gap"])
    recs = [{"skill": g["skill"], "course": c, "priority": "high" if g["gap"] >= 1.5 else "medium"}
            for g in gaps for c in COURSES.get(g["skill"], [])]
    return jsonify(gaps=gaps, recommendations=recs)

if __name__ == "__main__":
    app.run(port=5001)
