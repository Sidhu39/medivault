"""Authentication routes"""
from flask import Blueprint, request, jsonify, session
from models import db
from models.patient import Patient
from models.doctor import Doctor

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400

        user_type = data.get('user_type')  # 'patient' or 'doctor'
        user_id = data.get('user_id')

        if not user_type or not user_id:
            return jsonify({"error": "Missing user_type or user_id"}), 400

        if user_type == 'patient':
            user = Patient.query.get(user_id)
        elif user_type == 'doctor':
            user = Doctor.query.get(user_id)
        else:
            return jsonify({"error": "Invalid user type"}), 400

        if user:
            session['user_id'] = user_id
            session['user_type'] = user_type
            session.permanent = True

            return jsonify({
                "success": True,
                "user": user.to_dict(),
                "user_type": user_type,
                "message": f"Login successful as {user_type}"
            })
        else:
            return jsonify({"error": "User not found"}), 404

    except Exception as e:
        return jsonify({"error": f"Login failed: {str(e)}"}), 500

@auth_bp.route('/logout', methods=['POST'])
def logout():
    """User logout endpoint"""
    try:
        session.clear()
        return jsonify({
            "success": True,
            "message": "Logout successful"
        })
    except Exception as e:
        return jsonify({"error": f"Logout failed: {str(e)}"}), 500

@auth_bp.route('/session', methods=['GET'])
def get_session():
    """Get current session information"""
    try:
        if 'user_id' in session and 'user_type' in session:
            return jsonify({
                "authenticated": True,
                "user_id": session['user_id'],
                "user_type": session['user_type']
            })
        else:
            return jsonify({
                "authenticated": False
            })
    except Exception as e:
        return jsonify({"error": f"Session check failed: {str(e)}"}), 500
