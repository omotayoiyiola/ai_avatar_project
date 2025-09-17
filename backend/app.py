from flask import Flask, request, jsonify
from flask_cors import CORS
from rag_pipeline import qa_chain
from voice_clone import text_to_speech

app = Flask(__name__)
CORS(app)
# CORS(app, origins=["http://localhost:5173"])


@app.route("/ask", methods=["POST"])
def ask():
    question = request.json.get("question")
    answer = qa_chain.run(question)
    audio = text_to_speech(answer)
    return {"answer": answer, "audio": audio.decode("ISO-8859-1")}

if __name__ == "__main__":
    app.run(debug=True)