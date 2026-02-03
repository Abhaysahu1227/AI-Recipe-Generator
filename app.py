from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
import requests

app = Flask(__name__)
CORS(app)

# ---------- DATABASE CONNECTION ----------
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="abhay1227",     # apna password
    database="recipe_app"
)

cur = db.cursor(dictionary=True)

# ---------- OPTIONAL DEEPSEEK API KEY ----------
# Blank rakho to rule-based auto use hoga
DEEPSEEK_API_KEY = "sk-064da25d609b469b988b97d208bc4d91"

# ---------- SIGNUP ----------
@app.route("/signup", methods=["POST"])
def signup():
    data = request.json
    name = data["name"]
    email = data["email"]
    password = data["password"]

    cur.execute("SELECT * FROM users WHERE email=%s", (email,))
    if cur.fetchone():
        return jsonify({"msg": "Email already registered"})

    cur.execute(
        "INSERT INTO users (name, email, password) VALUES (%s, %s, %s)",
        (name, email, password)
    )
    db.commit()

    return jsonify({
        "msg": "Signup successful",
        "id": cur.lastrowid
    })

# ---------- LOGIN ----------
@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data["email"]
    password = data["password"]

    cur.execute(
        "SELECT * FROM users WHERE email=%s AND password=%s",
        (email, password)
    )
    user = cur.fetchone()

    if user:
        return jsonify({
            "id": user["id"],
            "name": user["name"]
        })
    return jsonify({})

# ---------- HYBRID RECIPE GENERATION ----------
@app.route("/generate_recipe", methods=["POST"])
def generate_recipe():
    ingredients = request.json["ingredients"]

    # ---------- TRY DEEPSEEK ----------
    try:
        if DEEPSEEK_API_KEY != "":
            response = requests.post(
                "https://api.deepseek.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {DEEPSEEK_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "deepseek-chat",
                    "messages": [
                        {"role": "user", "content": f"Generate a cooking recipe using {ingredients}"}
                    ]
                },
                timeout=5
            )

            if response.status_code == 200:
                ai_recipe = response.json()["choices"][0]["message"]["content"]
                return jsonify({
                    "source": "DeepSeek AI",
                    "recipe": ai_recipe
                })
    except:
        pass  # agar fail hua to rule-based chalega

    # ---------- RULE-BASED FALLBACK ----------
    rule_recipe = f"""
Recipe Name: Simple Homemade Recipe

Ingredients:
{ingredients}

Instructions:
1. Heat oil in a pan.
2. Add ingredients and spices.
3. Cook for 15–20 minutes.
4. Stir well and serve hot.

Cooking Time: 20 minutes
Calories: ~250 kcal
"""

    return jsonify({
        "source": "Rule-Based System",
        "recipe": rule_recipe
    })

# ---------- RUN SERVER ----------
if __name__ == "__main__":
    app.run(debug=True)
