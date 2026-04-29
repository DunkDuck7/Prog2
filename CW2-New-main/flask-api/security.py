"""
security.py — Login & Privacy Backend for Meal Tracker
====================================================
Covers:
  - Secure password hashing (bcrypt)
  - JWT access + refresh token flow
  - Rate limiting (brute-force protection)
  - User data isolation (privacy enforcement)
  - Account deletion / data erasure (GDPR-style)
Dependencies:
  pip install bcrypt PyJWT python-dotenv
"""

import os # For environment variables (JWT_SECRET) and path handling
import time # For log in attempt time locking
import secrets # For generating secure random tokens (refresh token jti)
import bcrypt # For password hashing and verification
import jwt # For JSON WebToken encoding and decoding
from datetime import datetime, timedelta, timezone # For login attempt timing and token expiration
from functools import wraps # For the @require_auth decorator
from collections import defaultdict # For in-memory rate limiter
from pathlib import Path # For .env file handling
from dotenv import load_dotenv # For loading JWT_SECRET from .env
load_dotenv()



# ── Config ────────────────────────────────────────────────────────────────────
JWT_SECRET          = os.getenv("JWT_SECRET")          # must be set in .env, 32+ chars for security
JWT_ALGORITHM       = "HS256"
ACCESS_TOKEN_TTL    = timedelta(minutes=15)
REFRESH_TOKEN_TTL   = timedelta(days=7)

BCRYPT_ROUNDS       = 12          # exponential cost factor for bcrypt (12 is a good baseline for modern hardware), protects against brute-force attacks on password hashes.

# Brute-force lockout settings
MAX_ATTEMPTS        = 5
LOCKOUT_SECONDS     = 15 * 60    # 15 minutes

# Create a .env file with a strong random secret before running, doesn't create 
env_path = Path(".env")
if not env_path.exists():
    secret = os.urandom(32).hex()
    env_path.write_text(f"JWT_SECRET={secret}\n")

if not JWT_SECRET or len(JWT_SECRET) < 32:
    raise EnvironmentError(
        "JWT_SECRET must be set in .env and be at least 32 characters long."
    )

# ── In-memory rate limiter ─────────────────────

_login_attempts: dict[str, list[float]] = defaultdict(list)   # key → [timestamps]

def _is_locked_out(identifier: str) -> bool:
    """Return True if this identifier is currently locked out."""
    now = time.monotonic()
    attempts = _login_attempts[identifier]
    # Forgets old failed so only recent attempts count towards lockout.
    _login_attempts[identifier] = [t for t in attempts if now - t < LOCKOUT_SECONDS]
    return len(_login_attempts[identifier]) >= MAX_ATTEMPTS

def _record_attempt(identifier: str) -> None:
    _login_attempts[identifier].append(time.monotonic())

def _clear_attempts(identifier: str) -> None:
    _login_attempts.pop(identifier, None)

# ── Password helpers ──────────────────────────────────────────────────────────

def hash_password(plaintext: str) -> str:
    """Hash a password with bcrypt. Store the returned string."""
    if not plaintext or len(plaintext) < 8:
        raise ValueError("Password must be at least 8 characters.")
    return bcrypt.hashpw(plaintext.encode(), bcrypt.gensalt(BCRYPT_ROUNDS)).decode()


def verify_password(plaintext: str, hashed: str) -> bool:
    """Constant-time comparison — never short-circuit."""
    return bcrypt.checkpw(plaintext.encode(), hashed.encode())


# ── Token helpers ─────────────────────────────────────────────────────────────

def _build_token(payload: dict, ttl: timedelta) -> str:
    now = datetime.now(timezone.utc)
    payload.update({"iat": now, "exp": now + ttl})
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def create_access_token(user_id: int) -> str:
    return _build_token({"sub": str(user_id), "type": "access"}, ACCESS_TOKEN_TTL)


def create_refresh_token(user_id: int) -> str:
    """
    Creates a long-lived token that lets the user stay logged in.
    Save the returned token to the database — need it to log the user out later.
    """
    return _build_token(
        {"sub": str(user_id), "type": "refresh", "jti": secrets.token_hex(16)},
        REFRESH_TOKEN_TTL,
    )


def decode_token(token: str, expected_type: str = "access") -> dict:
    """
    Decode and validate a JWT.
    Raises jwt.ExpiredSignatureError or jwt.InvalidTokenError on failure.
    """
    payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    if payload.get("type") != expected_type:
        raise jwt.InvalidTokenError(f"Expected token type '{expected_type}'.")
    return payload


# ── Core auth functions ───────────────────────────────────────────────────────

class AuthError(Exception):
    """Raised for any authentication failure."""
    pass


def register_user(db, username: str, plaintext_password: str) -> dict:
    """
    Create a new user. Returns the new user record (without the password hash).
    `db` is the database connection/session
    """
    username = username.strip().lower()
    existing = db.execute("SELECT id FROM users WHERE username = ?", (username,)).fetchone()  
    if existing:
        raise AuthError("Username already taken.")
    pw_hash = hash_password(plaintext_password)
    db.execute("INSERT INTO users (username, password_hash) VALUES (?, ?)", (username, pw_hash))
    db.commit()
    user = db.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
    return _safe_user(user)


def login_user(db, username: str, plaintext_password: str) -> dict:
    """
    Authenticate a user. Returns access + refresh tokens on success.
    Raises AuthError on failure (message is deliberately vague to prevent enumeration).
    """
    identifier = username.strip().lower()

    if _is_locked_out(identifier):
        raise AuthError("Too many failed attempts. Try again in 15 minutes.")
    
    user = db.execute("SELECT * FROM users WHERE username = ?", (identifier,)).fetchone()

    # Always run verify_password even if user is None to prevent timing attacks
    dummy_hash = "$2b$12$KIXBkMoTGmUCmTMULnGOlegLkkBEGFNJhyHmgIzBXRJwvJZ1r5nEm"
    pw_ok = verify_password(plaintext_password, user["password_hash"] if user else dummy_hash)

    if not user or not pw_ok:
        _record_attempt(identifier)
        raise AuthError("Invalid credentials.")
    
    _clear_attempts(identifier)

    access  = create_access_token(user["id"])
    refresh = create_refresh_token(user["id"])

    db.execute("INSERT INTO refresh_tokens (user_id, token) VALUES (?, ?)", (user["id"], refresh))
    db.commit()

    return {"access_token": access, "refresh_token": refresh, "user": _safe_user(user)}


def refresh_access_token(db, refresh_token: str) -> str:
    """Exchange a valid refresh token for a new access token."""
    try:
        payload = decode_token(refresh_token, expected_type="refresh")
    except jwt.ExpiredSignatureError:
        raise AuthError("Refresh token has expired. Please log in again.")
    except jwt.InvalidTokenError:
        raise AuthError("Invalid refresh token.")
    
    # Verify the token exists in the DB (rotation / revocation check)
    stored = db.execute("SELECT user_id FROM refresh_tokens WHERE token = ?", (refresh_token,)).fetchone()
    if not stored:
        raise AuthError("Refresh token has been revoked.")
    
    return create_access_token(int(payload["sub"]))


def logout_user(db, refresh_token: str) -> None:
    """Revoke a refresh token (server-side logout)."""
    db.execute("DELETE FROM refresh_tokens WHERE token = ?", (refresh_token,))
    db.commit()


# ── Privacy / data isolation ──────────────────────────────────────────────────

def require_auth(f):
    """
    This is a security check that runs before any route that needs a logged-in user.

    It looks at the incoming request, finds the token the user's app sent, checks that the token is real and hasn't expired, then figures out which user is making the request and passes that through.

    Example of how to use it:
        @app.get("/meals")
        @require_auth
        def get_meals(current_user_id):
    """
    @wraps(f)
    def wrapper(*args, **kwargs):
        # ── Pull token from Authorization header ──
        from flask import request, abort
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            abort(401, "Missing or malformed Authorization header.")
        token = auth_header[7:]
        try:
            payload = decode_token(token, expected_type="access")
        except jwt.ExpiredSignatureError:
            abort(401, "Access token has expired.")
        except jwt.InvalidTokenError:
            abort(401, "Invalid access token.")
        kwargs["current_user_id"] = int(payload["sub"])
        return f(*args, **kwargs)
    return wrapper


def enforce_ownership(resource_owner_id: int, current_user_id: int) -> None:
    """
    Call this before returning or mutating any user-owned record.
    Raises PermissionError if the IDs don't match.
    """
    if resource_owner_id != current_user_id:
        raise PermissionError("You do not have access to this resource.")
    

# ── Data erasure (GDPR / privacy) ────────────────────────────────────────────

def delete_account(db, user_id: int, plaintext_password: str) -> None:
    """
    Hard-delete a user and all their data after re-verifying their password.
    """
    user = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    if not user:
        raise AuthError("User not found.")
    if not verify_password(plaintext_password, user["password_hash"]):
        raise AuthError("Incorrect password.")
    # Delete in dependency order
    db.execute("DELETE FROM meals WHERE user_id = ?", (user_id,))
    db.execute("DELETE FROM refresh_tokens WHERE user_id = ?", (user_id,))
    db.execute("DELETE FROM users WHERE id = ?", (user_id,))
    db.commit()


# ── Internal helpers ──────────────────────────────────────────────────────────

def _safe_user(user: dict) -> dict:
    """Strip sensitive fields before returning a user record to a caller."""
    sensitive = {"password_hash", "password", "pw_hash"}
    return {k: user[k] for k in user.keys() if k not in sensitive}
