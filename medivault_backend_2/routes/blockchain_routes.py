"""Blockchain transaction routes"""
from flask import Blueprint, request, jsonify
from models import db
from models.blockchain_transaction import BlockchainTransaction

blockchain_bp = Blueprint('blockchain', __name__)

@blockchain_bp.route('/transactions', methods=['GET'])
def get_transactions():
    """Get all blockchain transactions"""
    try:
        limit = request.args.get('limit', 50, type=int)
        offset = request.args.get('offset', 0, type=int)

        transactions = BlockchainTransaction.query.order_by(
            BlockchainTransaction.timestamp.desc()
        ).limit(limit).offset(offset).all()

        return jsonify([tx.to_dict() for tx in transactions])
    except Exception as e:
        return jsonify({"error": f"Failed to get transactions: {str(e)}"}), 500

@blockchain_bp.route('/stats', methods=['GET'])
def get_blockchain_stats():
    """Get blockchain statistics"""
    try:
        total_transactions = BlockchainTransaction.query.count()

        # Count transactions by type
        transaction_types = db.session.query(
            BlockchainTransaction.transaction_type,
            db.func.count(BlockchainTransaction.id)
        ).group_by(BlockchainTransaction.transaction_type).all()

        type_counts = {tx_type: count for tx_type, count in transaction_types}

        return jsonify({
            'totalTransactions': total_transactions,
            'currentBlock': total_transactions,
            'activeUsers': 5,
            'transactionTypes': type_counts
        })
    except Exception as e:
        return jsonify({"error": f"Failed to get blockchain stats: {str(e)}"}), 500
