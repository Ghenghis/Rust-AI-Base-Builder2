#!/usr/bin/env python3
"""
Teaching System - Interactive learning and guidance for users
"""

import logging
from typing import Dict, List, Any, Optional
from datetime import datetime
import random

logger = logging.getLogger(__name__)

class TeachingSystem:
    """Interactive teaching system for base building guidance"""
    
    def __init__(self):
        self.current_session = None
        self.session_history = []
        self.teaching_modules = self._initialize_modules()
        self.tips_database = self._initialize_tips()
        
    def initialize(self):
        """Initialize the teaching system"""
        logger.info("🎓 Teaching system initialized")
        return True
    
    def _initialize_modules(self) -> Dict[str, Dict]:
        """Initialize teaching modules for different skill levels"""
        return {
            "beginner": {
                "lessons": [
                    "Basic Foundation Placement",
                    "Wall Construction Fundamentals",
                    "Door and Window Placement",
                    "Basic Defense Concepts"
                ],
                "difficulty": 1,
                "estimated_time": "15-20 minutes"
            },
            "intermediate": {
                "lessons": [
                    "Honeycomb Techniques",
                    "Airlock Design",
                    "Turret Placement Strategy",
                    "Resource Efficiency"
                ],
                "difficulty": 2,
                "estimated_time": "25-30 minutes"
            },
            "advanced": {
                "lessons": [
                    "Advanced Raid Defense",
                    "Multi-TC Layouts",
                    "Bunker Base Design",
                    "Online Raid Protection"
                ],
                "difficulty": 3,
                "estimated_time": "35-45 minutes"
            },
            "expert": {
                "lessons": [
                    "Meta Base Designs",
                    "Electrical Systems Integration",
                    "Trap Base Mechanics",
                    "Clan Base Architecture"
                ],
                "difficulty": 4,
                "estimated_time": "45-60 minutes"
            }
        }
    
    def _initialize_tips(self) -> List[Dict]:
        """Initialize tips database"""
        return [
            {
                "category": "foundation",
                "tip": "Always start with a strong foundation layout. Square foundations are more stable than triangular ones.",
                "level": "beginner"
            },
            {
                "category": "defense",
                "tip": "Place your Tool Cupboard (TC) in the center of your base for maximum protection.",
                "level": "beginner"
            },
            {
                "category": "honeycomb",
                "tip": "Honeycomb adds extra layers that raiders must go through, significantly increasing raid cost.",
                "level": "intermediate"
            },
            {
                "category": "airlock",
                "tip": "Always use airlocks to prevent door camping and maintain base security.",
                "level": "intermediate"
            },
            {
                "category": "turret",
                "tip": "Place turrets at different heights to cover blind spots and maximize coverage.",
                "level": "advanced"
            },
            {
                "category": "bunker",
                "tip": "Bunker bases use stability mechanics to create nearly unraidable cores.",
                "level": "advanced"
            },
            {
                "category": "electrical",
                "tip": "Use HBHF sensors to automatically control your turrets and save power.",
                "level": "expert"
            },
            {
                "category": "trap",
                "tip": "Shotgun traps behind windows can surprise raiders and defend key areas.",
                "level": "expert"
            }
        ]
    
    async def start_session(self, user_level: str = "beginner") -> Dict:
        """Start a new teaching session"""
        try:
            if user_level not in self.teaching_modules:
                user_level = "beginner"
            
            module = self.teaching_modules[user_level]
            
            self.current_session = {
                "id": f"session_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                "level": user_level,
                "module": module,
                "started_at": datetime.now().isoformat(),
                "current_lesson": 0,
                "progress": 0,
                "completed_lessons": []
            }
            
            self.session_history.append(self.current_session)
            
            logger.info(f"🎓 Started {user_level} teaching session")
            
            return {
                "session_id": self.current_session["id"],
                "level": user_level,
                "lessons": module["lessons"],
                "estimated_time": module["estimated_time"],
                "first_lesson": self._get_lesson_content(module["lessons"][0])
            }
            
        except Exception as e:
            logger.error(f"Failed to start teaching session: {e}")
            return {"error": str(e)}
    
    def _get_lesson_content(self, lesson_name: str) -> Dict:
        """Get content for a specific lesson"""
        lesson_content = {
            "Basic Foundation Placement": {
                "objective": "Learn how to place foundations effectively",
                "steps": [
                    "Select a flat area for your base",
                    "Place your first foundation",
                    "Expand with adjacent foundations",
                    "Ensure proper alignment and snap points"
                ],
                "tips": [
                    "Start small and expand as needed",
                    "Square foundations offer more internal space",
                    "Triangle foundations are great for corners"
                ]
            },
            "Honeycomb Techniques": {
                "objective": "Master the art of honeycomb protection",
                "steps": [
                    "Build your main base structure",
                    "Add triangle foundations around the perimeter",
                    "Place walls on all honeycomb foundations",
                    "Upgrade honeycomb to at least stone"
                ],
                "tips": [
                    "Honeycomb dramatically increases raid cost",
                    "Empty honeycomb is often sufficient",
                    "Consider double or triple honeycomb for high-value loot"
                ]
            }
        }
        
        return lesson_content.get(lesson_name, {
            "objective": f"Learn about {lesson_name}",
            "steps": ["Follow the guided instructions"],
            "tips": ["Practice makes perfect"]
        })
    
    def get_next_lesson(self) -> Optional[Dict]:
        """Get the next lesson in the current session"""
        if not self.current_session:
            return None
        
        lessons = self.current_session["module"]["lessons"]
        current = self.current_session["current_lesson"]
        
        if current < len(lessons) - 1:
            self.current_session["current_lesson"] += 1
            next_lesson = lessons[current + 1]
            
            return {
                "lesson_number": current + 2,
                "lesson_name": next_lesson,
                "content": self._get_lesson_content(next_lesson),
                "progress": ((current + 2) / len(lessons)) * 100
            }
        
        return None
    
    def complete_lesson(self, lesson_name: str) -> Dict:
        """Mark a lesson as completed"""
        if not self.current_session:
            return {"error": "No active session"}
        
        if lesson_name not in self.current_session["completed_lessons"]:
            self.current_session["completed_lessons"].append(lesson_name)
        
        total_lessons = len(self.current_session["module"]["lessons"])
        completed = len(self.current_session["completed_lessons"])
        
        self.current_session["progress"] = (completed / total_lessons) * 100
        
        return {
            "lesson_completed": lesson_name,
            "progress": self.current_session["progress"],
            "completed_count": completed,
            "total_count": total_lessons
        }
    
    def get_tip(self, category: Optional[str] = None, level: Optional[str] = None) -> Dict:
        """Get a random tip based on category and level"""
        filtered_tips = self.tips_database
        
        if category:
            filtered_tips = [t for t in filtered_tips if t["category"] == category]
        
        if level:
            filtered_tips = [t for t in filtered_tips if t["level"] == level]
        
        if filtered_tips:
            tip = random.choice(filtered_tips)
            return {
                "tip": tip["tip"],
                "category": tip["category"],
                "level": tip["level"]
            }
        
        return {
            "tip": "Keep practicing and experimenting with different base designs!",
            "category": "general",
            "level": "all"
        }
    
    def get_session_summary(self) -> Optional[Dict]:
        """Get summary of current session"""
        if not self.current_session:
            return None
        
        return {
            "session_id": self.current_session["id"],
            "level": self.current_session["level"],
            "progress": self.current_session["progress"],
            "completed_lessons": self.current_session["completed_lessons"],
            "time_elapsed": self._calculate_time_elapsed()
        }
    
    def _calculate_time_elapsed(self) -> str:
        """Calculate time elapsed in current session"""
        if not self.current_session:
            return "0 minutes"
        
        start_time = datetime.fromisoformat(self.current_session["started_at"])
        elapsed = datetime.now() - start_time
        minutes = int(elapsed.total_seconds() / 60)
        
        return f"{minutes} minutes"
    
    def end_session(self) -> Dict:
        """End the current teaching session"""
        if not self.current_session:
            return {"error": "No active session"}
        
        summary = self.get_session_summary()
        self.current_session = None
        
        logger.info("🎓 Teaching session ended")
        
        return {
            "session_ended": True,
            "summary": summary
        }
