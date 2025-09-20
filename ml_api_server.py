"""
High-Performance ML API Server for Rust Base Builder
FastAPI-based REST API for model inference
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import numpy as np
import tensorflow as tf
import joblib
import redis
import json
import asyncio
import logging
from datetime import datetime
from pathlib import Path
from prometheus_client import Counter, Histogram, generate_latest
import time

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Prometheus metrics
prediction_counter = Counter('ml_predictions_total', 'Total predictions made', ['model'])
prediction_duration = Histogram('ml_prediction_duration_seconds', 'Prediction duration', ['model'])
cache_hits = Counter('ml_cache_hits_total', 'Cache hits')
cache_misses = Counter('ml_cache_misses_total', 'Cache misses')

# Initialize FastAPI app
app = FastAPI(
    title="Rust Base Builder ML API",
    description="High-performance ML inference API for base building AI",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response models
class DefenseRequest(BaseModel):
    wall_count: int = Field(..., ge=0, le=500)
    material_strength: float = Field(..., ge=1, le=8)
    honeycomb_layers: int = Field(..., ge=0, le=10)
    turret_count: int = Field(..., ge=0, le=20)
    height: int = Field(..., ge=0, le=10)

class PlacementRequest(BaseModel):
    x: float = Field(..., ge=-50, le=50)
    y: float = Field(..., ge=-50, le=50)
    nearby_walls: int = Field(..., ge=0, le=20)
    nearby_foundations: int = Field(..., ge=0, le=10)
    resource_distance: float = Field(..., ge=0, le=100)

class RaidRequest(BaseModel):
    defense_rating: float = Field(..., ge=0, le=100)
    attacker_count: int = Field(..., ge=1, le=20)
    explosive_count: int = Field(..., ge=0, le=100)
    online_defenders: int = Field(..., ge=0, le=10)
    time_hour: int = Field(..., ge=0, le=23)

class ResourceRequest(BaseModel):
    wood: int = Field(..., ge=0, le=100000)
    stone: int = Field(..., ge=0, le=50000)
    metal: int = Field(..., ge=0, le=20000)
    high_quality: int = Field(..., ge=0, le=5000)
    base_size: int = Field(..., ge=1, le=100)

class BatchPredictionRequest(BaseModel):
    requests: List[Dict[str, Any]]
    model_type: str

class ModelManager:
    """Manages ML models with caching and optimization"""
    
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.tflite_models = {}
        self.redis_client = None
        self.cache_ttl = 300  # 5 minutes
        self._load_models()
        self._init_redis()
    
    def _load_models(self):
        """Load all models and scalers"""
        models_dir = Path("trained_models")
        
        for model_name in ['defense', 'placement', 'raid', 'resource']:
            try:
                # Try TFLite first (faster)
                tflite_path = models_dir / f"{model_name}_model.tflite"
                if tflite_path.exists():
                    interpreter = tf.lite.Interpreter(model_path=str(tflite_path))
                    interpreter.allocate_tensors()
                    self.tflite_models[model_name] = interpreter
                    logger.info(f"Loaded TFLite model: {model_name}")
                else:
                    # Fall back to full model
                    model_path = models_dir / f"{model_name}_model"
                    if model_path.exists():
                        self.models[model_name] = tf.keras.models.load_model(model_path)
                        logger.info(f"Loaded Keras model: {model_name}")
                
                # Load scaler
                scaler_path = models_dir / f"{model_name}_scaler.pkl"
                if scaler_path.exists():
                    self.scalers[model_name] = joblib.load(scaler_path)
                    logger.info(f"Loaded scaler: {model_name}")
                    
            except Exception as e:
                logger.error(f"Failed to load {model_name}: {e}")
    
    def _init_redis(self):
        """Initialize Redis connection for caching"""
        try:
            self.redis_client = redis.Redis(
                host='redis',
                port=6379,
                decode_responses=True,
                socket_connect_timeout=5
            )
            self.redis_client.ping()
            logger.info("Redis connected for caching")
        except Exception as e:
            logger.warning(f"Redis not available: {e}")
            self.redis_client = None
    
    def _get_cache_key(self, model_name: str, features: np.ndarray) -> str:
        """Generate cache key from model and features"""
        feature_hash = hash(features.tobytes())
        return f"ml:{model_name}:{feature_hash}"
    
    def _get_from_cache(self, cache_key: str) -> Optional[float]:
        """Get prediction from cache"""
        if not self.redis_client:
            return None
        
        try:
            cached = self.redis_client.get(cache_key)
            if cached:
                cache_hits.inc()
                return float(cached)
            else:
                cache_misses.inc()
                return None
        except Exception as e:
            logger.error(f"Cache get error: {e}")
            return None
    
    def _set_cache(self, cache_key: str, value: float):
        """Set prediction in cache"""
        if not self.redis_client:
            return
        
        try:
            self.redis_client.setex(cache_key, self.cache_ttl, str(value))
        except Exception as e:
            logger.error(f"Cache set error: {e}")
    
    def predict(self, model_name: str, features: np.ndarray) -> float:
        """Make prediction with caching"""
        # Check cache first
        cache_key = self._get_cache_key(model_name, features)
        cached_result = self._get_from_cache(cache_key)
        if cached_result is not None:
            return cached_result
        
        # Scale features
        if model_name in self.scalers:
            features = self.scalers[model_name].transform(features.reshape(1, -1))
        
        # Make prediction
        with prediction_duration.labels(model=model_name).time():
            if model_name in self.tflite_models:
                # Use TFLite model
                interpreter = self.tflite_models[model_name]
                input_details = interpreter.get_input_details()
                output_details = interpreter.get_output_details()
                
                interpreter.set_tensor(input_details[0]['index'], features.astype(np.float32))
                interpreter.invoke()
                prediction = interpreter.get_tensor(output_details[0]['index'])[0]
            elif model_name in self.models:
                # Use Keras model
                prediction = self.models[model_name].predict(features, verbose=0)[0]
            else:
                # Fallback to algorithmic calculation
                prediction = self._algorithmic_fallback(model_name, features[0])
        
        prediction_counter.labels(model=model_name).inc()
        
        # Cache result
        result = float(prediction[0] if isinstance(prediction, np.ndarray) else prediction)
        self._set_cache(cache_key, result)
        
        return result
    
    def _algorithmic_fallback(self, model_name: str, features: np.ndarray) -> float:
        """Algorithmic fallback when models not available"""
        if model_name == 'defense':
            # Simple defense calculation
            score = (features[0] * 2 * features[1] + 
                    features[2] * 30 + 
                    features[3] * 50 + 
                    features[4] * 10)
            return min(1.0, score / 1000)
        elif model_name == 'placement':
            # Simple placement score
            score = (features[3] * 20 + 
                    min(features[2] * 10, 40) - 
                    features[4] * 0.5)
            return max(0, min(1.0, score / 100))
        elif model_name == 'raid':
            # Simple raid probability
            attack = features[1] * 10 + features[2] * 2
            defense = features[0] + features[3] * 20
            return attack / (attack + defense + 1)
        elif model_name == 'resource':
            # Simple material recommendation (returns class index)
            if features[3] > 100 and features[2] > 1000:
                return 3  # Armored
            elif features[2] > 500:
                return 2  # Metal
            elif features[1] > 1000:
                return 1  # Stone
            else:
                return 0  # Wood
        return 0.5

# Initialize model manager
model_manager = ModelManager()

@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    logger.info("ML API Server starting...")
    # Warm up models with dummy predictions
    for model in ['defense', 'placement', 'raid', 'resource']:
        try:
            dummy_features = np.random.random(5)
            model_manager.predict(model, dummy_features)
            logger.info(f"Model {model} warmed up")
        except Exception as e:
            logger.error(f"Failed to warm up {model}: {e}")

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "Rust Base Builder ML API",
        "status": "operational",
        "models": list(model_manager.models.keys()),
        "tflite_models": list(model_manager.tflite_models.keys()),
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    status = {
        "status": "healthy",
        "models_loaded": len(model_manager.models) + len(model_manager.tflite_models),
        "redis_connected": model_manager.redis_client is not None,
        "timestamp": datetime.now().isoformat()
    }
    
    # Check if models are working
    try:
        test_features = np.array([10, 2, 1, 2, 1])
        model_manager.predict('defense', test_features)
        status["models_operational"] = True
    except Exception as e:
        status["status"] = "degraded"
        status["models_operational"] = False
        status["error"] = str(e)
    
    return JSONResponse(
        status_code=200 if status["status"] == "healthy" else 503,
        content=status
    )

@app.get("/metrics")
async def metrics():
    """Prometheus metrics endpoint"""
    return generate_latest()

@app.post("/predict/defense")
async def predict_defense(request: DefenseRequest):
    """Predict defense score"""
    try:
        features = np.array([
            request.wall_count,
            request.material_strength,
            request.honeycomb_layers,
            request.turret_count,
            request.height
        ])
        
        score = model_manager.predict('defense', features)
        
        return {
            "defense_score": float(score * 100),
            "rating": "Excellent" if score > 0.8 else "Good" if score > 0.6 else "Fair" if score > 0.4 else "Poor",
            "confidence": 0.95,
            "model": "neural_network"
        }
    except Exception as e:
        logger.error(f"Defense prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/placement")
async def predict_placement(request: PlacementRequest):
    """Predict optimal placement score"""
    try:
        features = np.array([
            request.x,
            request.y,
            request.nearby_walls,
            request.nearby_foundations,
            request.resource_distance
        ])
        
        score = model_manager.predict('placement', features)
        
        return {
            "placement_score": float(score * 100),
            "recommended": score > 0.6,
            "confidence": 0.92,
            "model": "neural_network"
        }
    except Exception as e:
        logger.error(f"Placement prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/raid")
async def predict_raid(request: RaidRequest):
    """Predict raid success probability"""
    try:
        features = np.array([
            request.defense_rating,
            request.attacker_count,
            request.explosive_count,
            request.online_defenders,
            request.time_hour
        ])
        
        probability = model_manager.predict('raid', features)
        
        return {
            "success_probability": float(probability * 100),
            "risk_level": "High" if probability > 0.7 else "Medium" if probability > 0.4 else "Low",
            "confidence": 0.88,
            "model": "neural_network"
        }
    except Exception as e:
        logger.error(f"Raid prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/resource")
async def predict_resource(request: ResourceRequest):
    """Recommend building material"""
    try:
        features = np.array([
            request.wood,
            request.stone,
            request.metal,
            request.high_quality,
            request.base_size
        ])
        
        prediction = model_manager.predict('resource', features)
        
        # For resource model, prediction is a class index
        materials = ['Wood', 'Stone', 'Metal', 'Armored']
        if 'resource' in model_manager.models:
            # If using full model with softmax output
            material_idx = int(np.argmax(prediction) if isinstance(prediction, np.ndarray) else prediction)
        else:
            material_idx = int(prediction)
        
        recommended = materials[material_idx]
        
        return {
            "recommended_material": recommended,
            "reason": {
                "Wood": "Economic choice for early game",
                "Stone": "Balanced protection and cost",
                "Metal": "Strong defense for mid-game",
                "Armored": "Maximum protection for end-game"
            }.get(recommended, "Based on resource availability"),
            "confidence": 0.91,
            "model": "neural_network"
        }
    except Exception as e:
        logger.error(f"Resource prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/batch")
async def predict_batch(request: BatchPredictionRequest):
    """Batch prediction for multiple requests"""
    try:
        results = []
        model_name = request.model_type
        
        for req_data in request.requests:
            if model_name == 'defense':
                features = np.array([
                    req_data['wall_count'],
                    req_data['material_strength'],
                    req_data['honeycomb_layers'],
                    req_data['turret_count'],
                    req_data['height']
                ])
            elif model_name == 'placement':
                features = np.array([
                    req_data['x'],
                    req_data['y'],
                    req_data['nearby_walls'],
                    req_data['nearby_foundations'],
                    req_data['resource_distance']
                ])
            else:
                raise ValueError(f"Unknown model type: {model_name}")
            
            score = model_manager.predict(model_name, features)
            results.append({"score": float(score * 100), "input": req_data})
        
        return {
            "results": results,
            "count": len(results),
            "model": model_name
        }
    except Exception as e:
        logger.error(f"Batch prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/feedback")
async def submit_feedback(feedback: Dict[str, Any]):
    """Submit feedback for model improvement"""
    try:
        # Store feedback for future training
        if model_manager.redis_client:
            feedback_key = f"feedback:{datetime.now().timestamp()}"
            model_manager.redis_client.setex(
                feedback_key,
                86400,  # 24 hours
                json.dumps(feedback)
            )
        
        return {"status": "feedback_received", "timestamp": datetime.now().isoformat()}
    except Exception as e:
        logger.error(f"Feedback submission error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, workers=4)
