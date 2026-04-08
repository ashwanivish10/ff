"""
FlavorFusion Backend - AI Recipe Generator + Auth
Uses Ollama + Mistral for local LLM recipe generation.
Uses MongoDB Atlas for user authentication.
"""

import json
import os
import datetime
import requests
import bcrypt
import jwt
from functools import wraps
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

# ===== CONFIG =====
OLLAMA_URL = "http://localhost:11434"
MODEL_NAME = "mistral"
JWT_SECRET = "flavorfusion_secret_key_2026_change_in_production"
MONGO_URI = "mongodb+srv://tsmhappy4_db_user:wKcZL7hiRw50Sceq@ff.kaschop.mongodb.net/?appName=ff"

# ===== MONGODB =====
try:
    client = MongoClient(MONGO_URI)
    db = client["flavorfusion"]
    users_collection = db["users"]
    recipes_collection = db["saved_recipes"]
    activities_collection = db["activities"]
    # Create unique index on email
    users_collection.create_index("email", unique=True)
    print("✅ Connected to MongoDB Atlas")
except Exception as e:
    print(f"⚠️  MongoDB connection error: {e}")
    db = None


def log_activity(email, action, item, icon="✏️", color="#FF6B00"):
    """Log a user activity to the database."""
    try:
        activities_collection.insert_one({
            "user_email": email,
            "action": action,
            "item": item,
            "icon": icon,
            "color": color,
            "created_at": datetime.datetime.utcnow(),
        })
    except Exception as e:
        print(f"Activity log error: {e}")


# ===== AUTH HELPERS =====
def create_token(user_id, email, name):
    payload = {
        "user_id": str(user_id),
        "email": email,
        "name": name,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

        if not token:
            return jsonify({"error": "Authentication required"}), 401

        try:
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            request.user = data
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired. Please login again."}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401

        return f(*args, **kwargs)
    return decorated


# ===== AUTH ROUTES =====

@app.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json()
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({"error": "Name, email, and password are required"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    if "@" not in email:
        return jsonify({"error": "Invalid email address"}), 400

    # Check if user exists
    if users_collection.find_one({"email": email}):
        return jsonify({"error": "An account with this email already exists"}), 409

    # Hash password
    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())

    # Create user
    user = {
        "name": name,
        "email": email,
        "password": hashed,
        "created_at": datetime.datetime.utcnow(),
        "saved_recipes": [],
    }

    result = users_collection.insert_one(user)
    log_activity(email, "Joined", "FlavorFusion! 🎉", "🏆", "#FFB347")

    token = create_token(result.inserted_id, email, name)

    return jsonify({
        "success": True,
        "token": token,
        "user": {"name": name, "email": email},
    }), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = users_collection.find_one({"email": email})

    if not user:
        return jsonify({"error": "No account found with this email"}), 401

    if not bcrypt.checkpw(password.encode("utf-8"), user["password"]):
        return jsonify({"error": "Incorrect password"}), 401

    token = create_token(user["_id"], email, user["name"])

    return jsonify({
        "success": True,
        "token": token,
        "user": {"name": user["name"], "email": email},
    })


@app.route("/api/auth/me", methods=["GET"])
@token_required
def get_me():
    user = users_collection.find_one({"email": request.user["email"]}, {"password": 0})
    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "name": user["name"],
        "email": user["email"],
        "created_at": str(user.get("created_at", "")),
    })


# ===== SAVE/GET RECIPES =====

@app.route("/api/recipes/save", methods=["POST"])
@token_required
def save_recipe():
    data = request.get_json()
    recipe = data.get("recipe")

    if not recipe:
        return jsonify({"error": "Recipe data required"}), 400

    recipe_doc = {
        "user_email": request.user["email"],
        "recipe": recipe,
        "saved_at": datetime.datetime.utcnow(),
    }
    recipes_collection.insert_one(recipe_doc)
    log_activity(request.user["email"], "Saved", recipe.get("name", "a recipe"), "❤️", "#FF6B8A")

    return jsonify({"success": True, "message": "Recipe saved!"})


@app.route("/api/activities", methods=["GET"])
@token_required
def get_activities():
    """Get recent activities for the logged-in user."""
    acts = list(activities_collection.find(
        {"user_email": request.user["email"]},
        {"_id": 0, "action": 1, "item": 1, "icon": 1, "color": 1, "created_at": 1}
    ).sort("created_at", -1).limit(10))

    for a in acts:
        delta = datetime.datetime.utcnow() - a["created_at"]
        if delta.days == 0:
            hours = delta.seconds // 3600
            if hours == 0:
                mins = delta.seconds // 60
                a["time"] = f"{max(1, mins)} min ago"
            else:
                a["time"] = f"{hours} hour{'s' if hours > 1 else ''} ago"
        elif delta.days == 1:
            a["time"] = "Yesterday"
        else:
            a["time"] = f"{delta.days} days ago"
        a["created_at"] = str(a["created_at"])

    return jsonify({"activities": acts})


@app.route("/api/recipes/saved", methods=["GET"])
@token_required
def get_saved_recipes():
    recipes = list(recipes_collection.find(
        {"user_email": request.user["email"]},
        {"_id": 0, "recipe": 1, "saved_at": 1}
    ).sort("saved_at", -1).limit(20))

    for r in recipes:
        r["saved_at"] = str(r["saved_at"])

    return jsonify({"recipes": recipes})


# ===== OLLAMA / RECIPE GENERATION =====

def check_ollama():
    try:
        resp = requests.get(f"{OLLAMA_URL}/api/tags", timeout=3)
        if resp.status_code == 200:
            models = [m["name"] for m in resp.json().get("models", [])]
            has_mistral = any("mistral" in m for m in models)
            return True, has_mistral
    except Exception:
        pass
    return False, False


def generate_with_ollama(ingredients):
    ingredients_str = ", ".join(ingredients)

    prompt = f"""You are a professional chef AI. Generate a detailed recipe using these ingredients: {ingredients_str}

You MUST respond ONLY with valid JSON in this exact format (no markdown, no extra text):
{{
  "name": "Recipe Name",
  "cuisine": "Indian/Italian/Asian/Mediterranean/etc",
  "time": "25 min",
  "difficulty": "Easy/Medium/Advanced",
  "nutrition": {{
    "calories": 450,
    "protein": "24g",
    "carbs": "52g",
    "fats": "18g"
  }},
  "tags": ["Healthy", "High Protein"],
  "goals": ["Build Muscle", "Eat Healthy"],
  "ingredients": [
    {{"name": "Ingredient 1", "quantity": "200g"}},
    {{"name": "Ingredient 2", "quantity": "1 cup"}}
  ],
  "steps": [
    "Step 1 detailed instruction",
    "Step 2 detailed instruction",
    "Step 3 detailed instruction",
    "Step 4 detailed instruction",
    "Step 5 detailed instruction"
  ],
  "chefs_tip": "A helpful cooking tip for this recipe"
}}

Use the provided ingredients as the primary ones and add any common pantry items (oil, salt, spices) as needed. Make the recipe realistic and delicious. Respond ONLY with the JSON object."""

    try:
        resp = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False,
                "format": "json",
                "options": {
                    "temperature": 0.7,
                    "top_p": 0.9,
                    "num_predict": 1024,
                }
            },
            timeout=300,
        )

        if resp.status_code == 200:
            raw_text = resp.json().get("response", "")
            json_text = raw_text.strip()

            if "```json" in json_text:
                json_text = json_text.split("```json")[1].split("```")[0].strip()
            elif "```" in json_text:
                json_text = json_text.split("```")[1].split("```")[0].strip()

            start = json_text.find("{")
            end = json_text.rfind("}") + 1
            if start != -1 and end > start:
                json_text = json_text[start:end]

            recipe = json.loads(json_text)

            required = ["name", "ingredients", "steps"]
            for field in required:
                if field not in recipe:
                    raise ValueError(f"Missing field: {field}")

            if "nutrition" not in recipe:
                recipe["nutrition"] = {"calories": 400, "protein": "20g", "carbs": "45g", "fats": "15g"}
            elif isinstance(recipe["nutrition"].get("calories"), str):
                recipe["nutrition"]["calories"] = int(''.join(filter(str.isdigit, recipe["nutrition"]["calories"])) or "400")

            for key, default in [("tags", ["Healthy"]), ("goals", ["Eat Healthy"]),
                                 ("chefs_tip", "Let ingredients reach room temperature before cooking."),
                                 ("time", "30 min"), ("difficulty", "Medium"), ("cuisine", "Fusion")]:
                if key not in recipe:
                    recipe[key] = default

            recipe["generated_by"] = "mistral"
            return recipe

    except json.JSONDecodeError as e:
        print(f"JSON parse error: {e}")
        print(f"Raw response: {raw_text[:500]}")
    except Exception as e:
        print(f"Ollama error: {e}")

    return None


@app.route("/api/health", methods=["GET"])
def health():
    ollama_running, has_mistral = check_ollama()
    return jsonify({
        "status": "ok",
        "ollama_running": ollama_running,
        "mistral_available": has_mistral,
        "db_connected": db is not None,
    })


@app.route("/api/generate-recipe", methods=["POST"])
@token_required
def generate_recipe():
    data = request.get_json()
    ingredients = data.get("ingredients", [])

    if not ingredients:
        return jsonify({"error": "Please provide at least one ingredient"}), 400

    ingredients = [i.strip().lower() for i in ingredients if i.strip()]

    ollama_running, has_mistral = check_ollama()

    if not ollama_running:
        return jsonify({"error": "Ollama is not running. Please start Ollama first."}), 503

    if not has_mistral:
        return jsonify({"error": "Mistral model not found. Run: ollama pull mistral"}), 503

    recipe = generate_with_ollama(ingredients)

    if recipe:
        log_activity(request.user["email"], "Generated", recipe.get("name", "a recipe"), "🍳", "#FF6B00")
        return jsonify({"success": True, "recipe": recipe})
    else:
        return jsonify({"error": "Failed to generate recipe. Please try again."}), 500


if __name__ == "__main__":
    print("🚀 FlavorFusion Backend starting on http://localhost:5000")

    ollama_ok, mistral_ok = check_ollama()
    if ollama_ok:
        print("✅ Ollama is running")
        if mistral_ok:
            print("✅ Mistral model is available")
        else:
            print("⚠️  Mistral not found. Run: ollama pull mistral")
    else:
        print("⚠️  Ollama is not running. Start it first!")

    app.run(host="0.0.0.0", port=5000, debug=True)
