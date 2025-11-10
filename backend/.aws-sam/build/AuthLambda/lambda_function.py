import json
import boto3
import os
import hashlib
import jwt
import datetime
import uuid
import random
import string
import secrets
import requests
from botocore.exceptions import ClientError

# --- DynamoDB setup ---
dynamodb = boto3.resource("dynamodb")

USERS_TABLE_NAME = os.environ.get("USERS_TABLE", "Users")
CAPTCHAS_TABLE_NAME = os.environ.get("CAPTCHAS_TABLE", "Captchas")
QUIZ_TABLE_NAME = os.environ.get("QUIZ_TABLE", "QuizAnswers")

users_table = dynamodb.Table(USERS_TABLE_NAME)
captchas_table = dynamodb.Table(CAPTCHAS_TABLE_NAME)
quiz_table = dynamodb.Table(QUIZ_TABLE_NAME)

# --- JWT & config ---
JWT_SECRET = os.environ.get("JWT_SECRET", "supersecretkey")
JWT_ALGORITHM = "HS256"
JWT_EXP_SECONDS = int(os.environ.get("JWT_EXP_SECONDS", 3600))
CAPTCHA_TTL_SECONDS = int(os.environ.get("CAPTCHA_TTL_SECONDS", 300))

# --- SES config ---
SES_REGION = os.environ.get("SES_REGION", "ap-southeast-2")
SES_SENDER = os.environ.get("SES_SENDER", "lifetimegps.noreply@gmail.com")
RESET_LINK_BASE = os.environ.get("RESET_LINK_BASE", "https://lifetimegps.com/reset-password")

ses = boto3.client("ses", region_name=SES_REGION)

# --- Helpers ---
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def generate_jwt(email: str) -> str:
    payload = {"email": email, "exp": datetime.datetime.utcnow() + datetime.timedelta(seconds=JWT_EXP_SECONDS)}
    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return token if isinstance(token, str) else token.decode("utf-8")

def respond(status: int, body: dict):
    return {
        "statusCode": status,
        "headers": {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "OPTIONS,GET,POST",
            "Access-Control-Allow-Headers": "Content-Type,Authorization",
        },
        "body": json.dumps(body)
    }

def random_captcha_text(length=6):
    chars = string.ascii_uppercase + string.digits
    return "".join(random.choice(chars) for _ in range(length))

def now_epoch_seconds():
    return int(datetime.datetime.utcnow().timestamp())

# --- Captcha operations ---
def create_captcha():
    captcha_id = str(uuid.uuid4())
    text = random_captcha_text(6)
    expires_at = now_epoch_seconds() + CAPTCHA_TTL_SECONDS
    captchas_table.put_item(Item={"captcha_id": captcha_id, "solution": text, "expires_at": expires_at})
    return {"captcha_id": captcha_id, "captcha_text": text, "expires_at": expires_at}

def verify_and_consume_captcha(captcha_id: str, solution: str) -> bool:
    try:
        resp = captchas_table.get_item(Key={"captcha_id": captcha_id})
    except ClientError:
        return False
    item = resp.get("Item")
    if not item:
        return False
    if item.get("expires_at", 0) < now_epoch_seconds():
        return False
    if str(item.get("solution", "")).strip().upper() != str(solution).strip().upper():
        return False
    try:
        captchas_table.delete_item(Key={"captcha_id": captcha_id})
    except Exception:
        pass
    return True


# ===============================
#        MAIN HANDLER
# ===============================
def lambda_handler(event, context):
    print("EVENT:", json.dumps(event))

    if event.get("httpMethod") == "OPTIONS":
        return respond(200, {"message": "CORS preflight OK"})

    path = (
        event.get("path")
        or event.get("rawPath")
        or event.get("requestContext", {}).get("http", {}).get("path", "")
        or event.get("resource", "")
    ).lower()

    method = (event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method") or "").upper()

    # --- GET /captcha ---
    if method == "GET" and "/captcha" in path:
        return respond(200, create_captcha())

    # --- POST routes ---
    if method == "POST":
        try:
            body = json.loads(event.get("body") or "{}")
        except Exception:
            return respond(400, {"message": "Invalid JSON body"})

        email = body.get("email", "")
        password = body.get("password", "")
        password_confirm = body.get("password_confirm", "")
        captcha_id = body.get("captcha_id", "")
        captcha_value = body.get("captcha_value", "")
        full_name = body.get("full_name", "")
        dob = body.get("dob", "")
        university = body.get("university", "")
        degree = body.get("degree", "")

        # ✅ New profile fields
        gender = body.get("gender", "")
        interests = body.get("interests", [])
        career_goal = body.get("career_goal", "")
        skills = body.get("skills", [])
        location = body.get("location", "")
        bio = body.get("bio", "")

        # --- Captcha required for signin/signup ---
        if ("/signup" in path) or ("/signin" in path):
            if not captcha_id or not captcha_value:
                return respond(400, {"message": "Captcha required", "success": False})
            if not verify_and_consume_captcha(captcha_id, captcha_value):
                return respond(400, {"message": "Invalid or expired captcha", "success": False})

        # --- SIGNUP ---
        if "/signup" in path:
            if not email or not password or not password_confirm:
                return respond(400, {"message": "email, password, and password_confirm are required"})
            if password != password_confirm:
                return respond(400, {"message": "Passwords do not match"})
            try:
                resp = users_table.get_item(Key={"email": email})
                if "Item" in resp:
                    return respond(400, {"message": "User already exists", "success": False})
                users_table.put_item(Item={
                    "email": email,
                    "password": hash_password(password),
                    "full_name": full_name,
                    "dob": dob,
                    "university": university,
                    "degree": degree,
                    "gender": gender,
                    "interests": interests,
                    "career_goal": career_goal,
                    "skills": skills,
                    "location": location,
                    "bio": bio,
                    "created_at": datetime.datetime.utcnow().isoformat()
                })
                token = generate_jwt(email)
                return respond(200, {"message": "User created successfully", "token": token, "success": True})
            except ClientError as e:
                print("DynamoDB error:", e)
                return respond(500, {"message": "Internal error"})

        # --- SIGNIN ---
        if "/signin" in path:
            if not email or not password:
                return respond(400, {"message": "email and password required"})
            try:
                resp = users_table.get_item(Key={"email": email})
                user = resp.get("Item")
                if not user or user.get("password") != hash_password(password):
                    return respond(401, {"message": "Invalid credentials", "success": False})
                token = generate_jwt(email)
                profile = {k: user.get(k) for k in [
                    "email", "full_name", "dob", "university", "degree", "gender",
                    "interests", "career_goal", "skills", "location", "bio"
                ]}
                return respond(200, {"message": "Login successful", "token": token, "profile": profile, "success": True})
            except ClientError as e:
                print("Signin error:", e)
                return respond(500, {"message": "Internal error"})

        # --- UPDATE PROFILE ---
        if "/update-profile" in path:
            token = event.get("headers", {}).get("Authorization", "").replace("Bearer ", "")
            if not token:
                return respond(401, {"message": "Missing Authorization token"})
            try:
                decoded = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
                email = decoded["email"]
            except Exception:
                return respond(401, {"message": "Invalid or expired token"})

            allowed_fields = [
                "full_name", "dob", "university", "degree", "gender",
                "interests", "career_goal", "skills", "location", "bio"
            ]

            # Build safe update expressions
            update_fields = {f: body[f] for f in allowed_fields if f in body and body[f] is not None}
            if not update_fields:
                return respond(400, {"message": "No valid fields to update"})

            update_expr = "SET " + ", ".join(f"#{k} = :{k}" for k in update_fields)
            expr_attr_names = {f"#{k}": k for k in update_fields}
            expr_attr_values = {f":{k}": v for k, v in update_fields.items()}

            try:
                users_table.update_item(
                    Key={"email": email},
                    UpdateExpression=update_expr,
                    ExpressionAttributeNames=expr_attr_names,
                    ExpressionAttributeValues=expr_attr_values,
                )
                resp = users_table.get_item(Key={"email": email})
                user = resp.get("Item", {})
                profile = {k: user.get(k) for k in [
                    "email", "full_name", "dob", "university", "degree", "gender",
                    "interests", "career_goal", "skills", "location", "bio"
                ]}
                return respond(200, {"message": "Profile updated successfully", "profile": profile})
            except ClientError as e:
                print("Profile update error:", e)
                return respond(500, {"message": "Internal error"})


        # --- FORGOT PASSWORD ---
        if "/forgot-password" in path:
            if not email:
                return respond(400, {"message": "Email is required"})
            try:
                resp = users_table.get_item(Key={"email": email})
                if "Item" not in resp:
                    return respond(404, {"message": "User not found"})

                reset_token = secrets.token_urlsafe(32)
                expires_at = now_epoch_seconds() + 1800
                users_table.update_item(
                    Key={"email": email},
                    UpdateExpression="SET reset_token = :t, reset_expires = :e",
                    ExpressionAttributeValues={":t": reset_token, ":e": expires_at}
                )

                reset_link = f"{RESET_LINK_BASE}?token={reset_token}&email={email}"
                print("📧 Reset link:", reset_link)

                ses.send_email(
                    Source=SES_SENDER,
                    Destination={"ToAddresses": [email]},
                    Message={
                        "Subject": {"Data": "LifetimeGPS Password Reset"},
                        "Body": {
                            "Html": {"Data": f"<p>Click below to reset your password:</p><p><a href='{reset_link}'>{reset_link}</a></p>"},
                            "Text": {"Data": f"Reset link: {reset_link}"}
                        },
                    },
                )

                print("✅ Email sent successfully.")
                return respond(200, {"message": "Reset link sent to email."})
            except Exception as e:
                print("❌ Forgot password error:", e)
                return respond(500, {"message": "Failed to send reset email"})

        # --- RESET PASSWORD ---
        if "/reset-password" in path:
            token = body.get("token")
            new_password = body.get("new_password")
            if not token or not new_password:
                return respond(400, {"message": "token and new_password required"})
            try:
                resp = users_table.scan(
                    FilterExpression="reset_token = :t",
                    ExpressionAttributeValues={":t": token}
                )
                items = resp.get("Items", [])
                if not items:
                    return respond(400, {"message": "Invalid token"})
                user = items[0]
                if user.get("reset_expires", 0) < now_epoch_seconds():
                    return respond(400, {"message": "Token expired"})
                users_table.update_item(
                    Key={"email": user["email"]},
                    UpdateExpression="REMOVE reset_token, reset_expires SET password = :p",
                    ExpressionAttributeValues={":p": hash_password(new_password)},
                )
                return respond(200, {"message": "Password reset successful"})
            except Exception as e:
                print("Reset password error:", e)
                return respond(500, {"message": "Internal error"})

        # --- QUIZ SUBMIT ---
        if "/quiz-submit" in path:
            token = event.get("headers", {}).get("Authorization", "").replace("Bearer ", "")
            if not token:
                return respond(401, {"message": "Missing Authorization token"})
            try:
                decoded = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
                email = decoded["email"]
            except Exception:
                return respond(401, {"message": "Invalid or expired token"})

            answers = body.get("answers", {})
            quiz_table.put_item(Item={
                "email": email,
                "answers": answers,
                "submitted_at": datetime.datetime.utcnow().isoformat()
            })
            return respond(200, {"message": "Quiz answers saved", "success": True})

        # --- QUIZ GET ---
        if "/quiz-get" in path:
            token = event.get("headers", {}).get("Authorization", "").replace("Bearer ", "")
            if not token:
                return respond(401, {"message": "Missing Authorization token"})
            try:
                decoded = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
                email = decoded["email"]
                resp = quiz_table.get_item(Key={"email": email})
                item = resp.get("Item", {})
                return respond(200, {"message": "Quiz retrieved", "quiz": item, "success": True})
            except Exception as e:
                print("Quiz get error:", e)
                return respond(500, {"message": "Internal error"})


                # --- RECOMMEND REQUEST ---
        if "/recommend-request" in path:
            token = event.get("headers", {}).get("Authorization", "").replace("Bearer ", "")
            if not token:
                return respond(401, {"message": "Missing Authorization token"})

            try:
                decoded = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
                email = decoded["email"]
            except Exception:
                return respond(401, {"message": "Invalid or expired token"})

            try:
                # 1️⃣ Get user info
                user_resp = users_table.get_item(Key={"email": email})
                user = user_resp.get("Item", {})
                if not user:
                    return respond(404, {"message": "User not found"})

                # 2️⃣ Get quiz answers
                quiz_resp = quiz_table.get_item(Key={"email": email})
                quiz = quiz_resp.get("Item", {}).get("answers", {})
                if not quiz:
                    return respond(404, {"message": "Quiz answers not found"})

                # 3️⃣ Build request payload
                payload = {
                    "age": int(user.get("dob", "2000-01-01").split("-")[0]) - 2000 + 25,  # fallback if dob not numeric
                    "degree": user.get("degree", ""),
                    "gender": user.get("gender", ""),
                }
                payload.update(quiz)

                print("📤 Sending to recommendation API:", payload)

                # 4️⃣ Send to external API
                headers = {
                    "Content-Type": "application/json",
                    "x-api-key": os.environ.get("RECOMMEND_API_KEY", "")
                }

                resp = requests.post(
                    os.environ.get("RECOMMEND_API", ""),
                    headers=headers,
                    json=payload,
                    timeout=30
                )

                if resp.status_code != 200:
                    print("❌ External API failed:", resp.text)
                    return respond(500, {"message": "Failed to get recommendation"})

                recommendation_data = resp.json()

                # 5️⃣ Save result in Recommendations table
                rec_table = dynamodb.Table(os.environ.get("RECOMMENDATIONS_TABLE", "Recommendations"))
                rec_table.put_item(Item={
                    "email": email,
                    "recommendation": recommendation_data,
                    "timestamp": datetime.datetime.utcnow().isoformat()
                })

                return respond(200, {"message": "Recommendation generated successfully", "success": True})

            except Exception as e:
                print("❌ Recommend request error:", e)
                return respond(500, {"message": "Internal server error"})


    # --- Default ---
    return respond(404, {"message": "Not found"})
