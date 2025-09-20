"""Knowledge Manager Module - Manages learned patterns and knowledge"""

import json
import pickle
from pathlib import Path
from typing import Dict, List, Any
import logging
from dataclasses import asdict

logger = logging.getLogger(__name__)

class KnowledgeManager:
    """Manages storage and retrieval of learned knowledge"""
    
    def __init__(self):
        self.patterns = {}
        self.knowledge_base = {}
        self.knowledge_path = Path("knowledge")
        
    def store_patterns(self, patterns: List):
        """Store new patterns"""
        for pattern in patterns:
            pattern_id = pattern.pattern_id
            self.patterns[pattern_id] = pattern
            
        logger.info(f"Stored {len(patterns)} new patterns")
    
    def get_patterns_by_type(self, pattern_type: str) -> List:
        """Get patterns of a specific type"""
        return [
            p for p in self.patterns.values()
            if p.pattern_type == pattern_type or pattern_type == "hybrid"
        ]
    
    def pattern_count(self) -> int:
        """Get total pattern count"""
        return len(self.patterns)
    
    def get_pattern_summary(self) -> Dict:
        """Get summary of stored patterns"""
        type_counts = {}
        
        for pattern in self.patterns.values():
            ptype = pattern.pattern_type
            type_counts[ptype] = type_counts.get(ptype, 0) + 1
        
        return {
            "total_patterns": len(self.patterns),
            "patterns_by_type": type_counts,
            "unique_types": list(type_counts.keys())
        }
    
    def save_knowledge(self, path: str):
        """Save knowledge to disk"""
        try:
            output_path = Path(path)
            output_path.parent.mkdir(parents=True, exist_ok=True)
            
            # Convert patterns to serializable format
            serializable_patterns = {}
            for pid, pattern in self.patterns.items():
                if hasattr(pattern, '__dict__'):
                    serializable_patterns[pid] = asdict(pattern)
                else:
                    serializable_patterns[pid] = pattern
            
            knowledge_data = {
                "patterns": serializable_patterns,
                "knowledge_base": self.knowledge_base,
                "metadata": {
                    "total_patterns": len(self.patterns),
                    "version": "1.0"
                }
            }
            
            with open(path, 'w') as f:
                json.dump(knowledge_data, f, indent=2, default=str)
                
            logger.info(f"Saved knowledge to {path}")
            
        except Exception as e:
            logger.error(f"Failed to save knowledge: {e}")
            raise
    
    def load_knowledge(self, path: str):
        """Load knowledge from disk"""
        try:
            if not Path(path).exists():
                logger.warning(f"Knowledge file not found: {path}")
                return
            
            with open(path, 'r') as f:
                knowledge_data = json.load(f)
            
            # Reconstruct patterns
            from base_learner.learning_engine import BasePattern
            
            loaded_patterns = knowledge_data.get("patterns", {})
            for pid, pattern_data in loaded_patterns.items():
                if isinstance(pattern_data, dict):
                    pattern = BasePattern(**pattern_data)
                    self.patterns[pid] = pattern
            
            self.knowledge_base = knowledge_data.get("knowledge_base", {})
            
            logger.info(f"Loaded {len(self.patterns)} patterns from {path}")
            
        except Exception as e:
            logger.error(f"Failed to load knowledge: {e}")
    
    def load_existing_knowledge(self):
        """Load any existing knowledge files"""
        knowledge_file = self.knowledge_path / "knowledge.json"
        if knowledge_file.exists():
            self.load_knowledge(str(knowledge_file))
    
    def clear(self):
        """Clear all stored knowledge"""
        self.patterns.clear()
        self.knowledge_base.clear()
        logger.info("Knowledge cleared")
