"""Learning Engine Module - Machine Learning Core"""

import numpy as np
import tensorflow as tf
from typing import Dict, List, Any
import logging
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class BasePattern:
    """Learned base pattern"""
    pattern_id: str
    pattern_type: str
    defense_score: float
    efficiency_score: float
    innovation_score: float
    learned_from: List[str]

class LearningEngine:
    """GPU-accelerated machine learning engine"""
    
    # Model architecture parameters
    INPUT_DIM = 200
    HIDDEN_LAYERS = [512, 256, 128, 64]
    OUTPUT_DIM = 16
    LEARNING_RATE = 0.001
    
    def __init__(self):
        self.model = None
        self.innovation_model = None
        self.training_history = []
        self.is_initialized = False
        
    def initialize(self):
        """Initialize neural networks"""
        try:
            # Check for GPU availability
            gpu_available = len(tf.config.list_physical_devices('GPU')) > 0
            logger.info(f"GPU Available: {gpu_available}")
            
            # Create main learning model
            self.model = self._create_model()
            
            # Create innovation model
            self.innovation_model = self._create_innovation_model()
            
            self.is_initialized = True
            logger.info("Learning engine initialized")
            
        except Exception as e:
            logger.error(f"Failed to initialize learning engine: {e}")
            raise
    
    def _create_model(self) -> tf.keras.Model:
        """Create the main learning model"""
        model = tf.keras.Sequential()
        
        # Input layer
        model.add(tf.keras.layers.Dense(
            self.HIDDEN_LAYERS[0], 
            activation='relu', 
            input_shape=(self.INPUT_DIM,)
        ))
        model.add(tf.keras.layers.Dropout(0.3))
        
        # Hidden layers
        for units in self.HIDDEN_LAYERS[1:]:
            model.add(tf.keras.layers.Dense(units, activation='relu'))
            model.add(tf.keras.layers.BatchNormalization())
            
        # Output layer
        model.add(tf.keras.layers.Dense(self.OUTPUT_DIM, activation='sigmoid'))
        
        # Compile model
        model.compile(
            optimizer=tf.keras.optimizers.Adam(learning_rate=self.LEARNING_RATE),
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        
        return model
    
    def _create_innovation_model(self) -> tf.keras.Model:
        """Create the innovation generation model"""
        model = tf.keras.Sequential([
            tf.keras.layers.Dense(256, activation='relu', input_shape=(100,)),
            tf.keras.layers.Dense(128, activation='relu'),
            tf.keras.layers.Dense(200, activation='tanh')
        ])
        
        model.compile(
            optimizer=tf.keras.optimizers.Adam(learning_rate=self.LEARNING_RATE / 2),
            loss='mse'
        )
        
        return model
    
    async def learn(self, analysis: Dict) -> List[BasePattern]:
        """Learn patterns from analysis"""
        if not self.is_initialized:
            self.initialize()
            
        try:
            # Create feature vector
            features = self._extract_features(analysis)
            
            # Classify pattern
            pattern_type = self._classify_pattern(analysis)
            
            # Create pattern object
            pattern = BasePattern(
                pattern_id=f"pattern_{len(self.training_history)}",
                pattern_type=pattern_type,
                defense_score=analysis.get('defensive_analysis', {}).get('defense_score', 0),
                efficiency_score=analysis.get('resource_analysis', {}).get('efficiency', 0),
                innovation_score=self._calculate_innovation_score(analysis),
                learned_from=[]
            )
            
            # Train model on new pattern
            await self._train_on_pattern(features, pattern)
            
            return [pattern]
            
        except Exception as e:
            logger.error(f"Learning failed: {e}")
            return []
    
    def _extract_features(self, analysis: Dict) -> np.ndarray:
        """Extract feature vector from analysis"""
        features = []
        
        # Structure features
        struct_analysis = analysis.get('structure_analysis', {})
        features.extend([
            struct_analysis.get('defensive_ratio', 0),
            struct_analysis.get('access_ratio', 0)
        ])
        
        # Spatial features
        spatial_analysis = analysis.get('spatial_analysis', {})
        features.extend([
            spatial_analysis.get('density', 0),
            spatial_analysis.get('compactness', 0)
        ])
        
        # Defense features
        defense_analysis = analysis.get('defensive_analysis', {})
        features.extend([
            defense_analysis.get('defense_score', 0),
            defense_analysis.get('avg_wall_grade', 0) / 3.0
        ])
        
        # Resource features
        resource_analysis = analysis.get('resource_analysis', {})
        features.append(resource_analysis.get('efficiency', 0))
        
        # Pad to INPUT_DIM
        while len(features) < self.INPUT_DIM:
            features.append(0.0)
            
        return np.array(features[:self.INPUT_DIM], dtype=np.float32)
    
    def _classify_pattern(self, analysis: Dict) -> str:
        """Classify pattern type based on analysis"""
        defense_score = analysis.get('defensive_analysis', {}).get('defense_score', 0)
        efficiency = analysis.get('resource_analysis', {}).get('efficiency', 0)
        
        if defense_score > 0.7:
            return "defensive"
        elif efficiency > 0.7:
            return "economic"
        else:
            return "hybrid"
    
    def _calculate_innovation_score(self, analysis: Dict) -> float:
        """Calculate innovation score"""
        # Simplified innovation scoring
        spatial = analysis.get('spatial_analysis', {})
        defense = analysis.get('defensive_analysis', {})
        
        factors = [
            spatial.get('compactness', 0),
            defense.get('defense_score', 0),
            1.0 if defense.get('wall_count', 0) > 20 else 0.5
        ]
        
        return min(1.0, np.mean(factors))
    
    async def _train_on_pattern(self, features: np.ndarray, pattern: BasePattern):
        """Train model on new pattern"""
        try:
            X = features.reshape(1, -1)
            
            # Create target based on pattern type
            y = np.zeros((1, self.OUTPUT_DIM))
            if pattern.pattern_type == "defensive":
                y[0, 0] = 1
            elif pattern.pattern_type == "economic":
                y[0, 1] = 1
            else:
                y[0, 2] = 1
            
            # Train model
            history = self.model.fit(X, y, epochs=1, verbose=0)
            self.training_history.append({
                "pattern_id": pattern.pattern_id,
                "loss": float(history.history['loss'][0])
            })
            
        except Exception as e:
            logger.error(f"Training failed: {e}")
    
    def get_performance_metrics(self) -> Dict:
        """Get model performance metrics"""
        if not self.training_history:
            return {"trained_patterns": 0, "avg_loss": 0}
            
        losses = [h['loss'] for h in self.training_history]
        return {
            "trained_patterns": len(self.training_history),
            "avg_loss": np.mean(losses),
            "min_loss": np.min(losses),
            "max_loss": np.max(losses)
        }
    
    def save_model(self, path: str):
        """Save models to disk"""
        if self.model:
            self.model.save(f"{path}_main.keras")
        if self.innovation_model:
            self.innovation_model.save(f"{path}_innovation.keras")
    
    def load_model(self, path: str):
        """Load models from disk"""
        try:
            self.model = tf.keras.models.load_model(f"{path}_main.keras")
            self.innovation_model = tf.keras.models.load_model(f"{path}_innovation.keras")
            self.is_initialized = True
        except Exception as e:
            logger.error(f"Failed to load models: {e}")
            raise
    
    def cleanup(self):
        """Clean up resources"""
        tf.keras.backend.clear_session()
