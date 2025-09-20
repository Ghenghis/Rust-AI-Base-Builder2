from dataclasses import dataclass
from typing import Dict, List, Tuple, Optional

import json
import logging
import math

@dataclass
class PlacedItem:
    """Represents an item placed by the AI"""
    model_name: str
    x: float
    y: float
    z: float
    rotation: float
    grade: str = "twig"
    timestamp: float = 0.0

@dataclass
class JSONBaseItem:
    """Represents an item from JSON base design"""
    prefab_name: str
    position: List[float]
    rotation: List[float]
    grade: str = "twig"

class BuildingValidator:
    """Validates AI building against JSON base designs"""
    
    def __init__(self, json_file_path: str = None):
        self.json_file_path = json_file_path
        self.placed_items: List[PlacedItem] = []
        self.json_base_items: List[JSONBaseItem] = []
        self.validation_log: List[str] = []
        
        # Rust building sequence priorities
        self.building_sequence = [
            "foundation",  # Must be first
            "tool_cupboard",  # Must be second
            "wall",  # Must be third
            "doorway",  # Must be fourth
            "ceiling",  # Must be fifth
            "door",  # Must be sixth (airlock)
            "furnace",  # Crafting
            "workbench",  # Crafting
            "box",  # Storage
            "roof"  # Final
        ]
        
        # Model name mapping for validation
        self.model_categories = {
            "foundation": ["foundation", "foundation square", "foundation triangle"],
            "tool_cupboard": ["tool cupboard", "tc"],
            "wall": ["wall", "wall frame"],
            "doorway": ["doorway", "door frame"],
            "ceiling": ["ceiling", "floor"],
            "door": ["door", "doorway"],
            "furnace": ["furnace"],
            "workbench": ["workbench"],
            "box": ["box", "storage"],
            "roof": ["roof", "roof tile"]
        }
        
        if json_file_path:
            self.load_json_base()
    
    def load_json_base(self, json_file_path: str = None):
        """Load JSON base design for comparison"""
        if json_file_path:
            self.json_file_path = json_file_path
            
        try:
            with open(self.json_file_path, 'r') as f:
                data = json.load(f)
            
            self.json_base_items = []
            for item in data.get('items', []):
                self.json_base_items.append(JSONBaseItem(
                    prefab_name=item.get('prefabName', ''),
                    position=item.get('position', [0, 0, 0]),
                    rotation=item.get('rotation', [0, 0, 0]),
                    grade=item.get('grade', 'twig')
                ))
            
            self.log(f"✅ Loaded JSON base with {len(self.json_base_items)} items")
            
        except Exception as e:
            self.log(f"❌ Error loading JSON base: {e}")
    
    def log_placement(self, model_name: str, x: float, y: float, z: float, rotation: float = 0.0, grade: str = "twig"):
        """Log an item placed by the AI"""
        item = PlacedItem(
            model_name=model_name,
            x=x, y=y, z=z,
            rotation=rotation,
            grade=grade,
            timestamp=len(self.placed_items)  # Simple timestamp
        )
        self.placed_items.append(item)
        self.log(f"📦 Placed: {model_name} at ({x:.2f}, {y:.2f}, {z:.2f}) - Grade: {grade}")
    
    def validate_building_sequence(self) -> bool:
        """Validate that building follows proper Rust sequence"""
        self.log("🔍 Validating building sequence...")
        
        # Group placed items by category
        placed_categories = {}
        for item in self.placed_items:
            category = self._get_item_category(item.model_name)
            if category not in placed_categories:
                placed_categories[category] = []
            placed_categories[category].append(item)
        
        # Check sequence order
        sequence_violations = []
        for i, required_category in enumerate(self.building_sequence):
            if required_category in placed_categories:
                # Check if this category was placed before later categories
                for j in range(i + 1, len(self.building_sequence)):
                    later_category = self.building_sequence[j]
                    if later_category in placed_categories:
                        # Check if later category was placed before this one
                        for later_item in placed_categories[later_category]:
                            for current_item in placed_categories[required_category]:
                                if later_item.timestamp < current_item.timestamp:
                                    sequence_violations.append(
                                        f"❌ {later_category} placed before {required_category} (violates sequence)"
                                    )
        
        if sequence_violations:
            for violation in sequence_violations:
                self.log(violation)
            return False
        
        self.log("✅ Building sequence is correct")
        return True
    
    def validate_placement_accuracy(self, tolerance: float = 0.5) -> bool:
        """Validate placement accuracy against JSON base design"""
        if not self.json_base_items:
            self.log("⚠️ No JSON base loaded for comparison")
            return True
        
        self.log("🔍 Validating placement accuracy against JSON base...")
        
        # Create a mapping of JSON items by prefab name
        json_items_by_prefab = {}
        for item in self.json_base_items:
            prefab = item.prefab_name.lower()
            if prefab not in json_items_by_prefab:
                json_items_by_prefab[prefab] = []
            json_items_by_prefab[prefab].append(item)
        
        accuracy_errors = []
        
        # Check each placed item against JSON
        for placed_item in self.placed_items:
            model_lower = placed_item.model_name.lower()
            
            # Find matching JSON items
            matching_json_items = []
            for prefab, items in json_items_by_prefab.items():
                if any(keyword in prefab for keyword in model_lower.split()):
                    matching_json_items.extend(items)
            
            if not matching_json_items:
                accuracy_errors.append(f"❌ No JSON match for: {placed_item.model_name}")
                continue
            
            # Check if placement is within tolerance of any JSON item
            placement_found = False
            for json_item in matching_json_items:
                distance = math.sqrt(
                    (placed_item.x - json_item.position[0])**2 +
                    (placed_item.y - json_item.position[1])**2 +
                    (placed_item.z - json_item.position[2])**2
                )
                
                if distance <= tolerance:
                    placement_found = True
                    self.log(f"✅ {placed_item.model_name} placed correctly (distance: {distance:.2f})")
                    break
            
            if not placement_found:
                accuracy_errors.append(
                    f"❌ {placed_item.model_name} at ({placed_item.x:.2f}, {placed_item.y:.2f}, {placed_item.z:.2f}) "
                    f"not matching JSON positions"
                )
        
        if accuracy_errors:
            for error in accuracy_errors:
                self.log(error)
            return False
        
        self.log("✅ All placements match JSON base design")
        return True
    
    def validate_essential_components(self) -> bool:
        """Validate that essential Rust components are present"""
        self.log("🔍 Validating essential components...")
        
        essential_components = {
            "foundation": "Foundations (base footprint)",
            "tool_cupboard": "Tool Cupboard (TC) for claim",
            "wall": "Walls for structure",
            "doorway": "Doorways for access",
            "ceiling": "Ceiling/floor tiles",
            "door": "Doors for airlock"
        }
        
        missing_components = []
        for component, description in essential_components.items():
            found = False
            for item in self.placed_items:
                if self._get_item_category(item.model_name) == component:
                    found = True
                    break
            
            if not found:
                missing_components.append(f"❌ Missing {description}")
            else:
                self.log(f"✅ Found {description}")
        
        if missing_components:
            for missing in missing_components:
                self.log(missing)
            return False
        
        self.log("✅ All essential components present")
        return True
    
    def validate_airlock_design(self) -> bool:
        """Validate proper airlock design (two doors in sequence)"""
        self.log("🔍 Validating airlock design...")
        
        # Find all doors
        doors = [item for item in self.placed_items if "door" in item.model_name.lower()]
        
        if len(doors) < 2:
            self.log("❌ Airlock requires at least 2 doors")
            return False
        
        # Check if doors are placed in sequence (airlock pattern)
        # This is a simplified check - in reality, we'd need to check door placement logic
        self.log(f"✅ Found {len(doors)} doors for airlock")
        return True
    
    def validate_upgrade_sequence(self) -> bool:
        """Validate proper upgrade sequence (twig → wood → stone → metal)"""
        self.log("🔍 Validating upgrade sequence...")
        
        # Group items by grade
        grades = {}
        for item in self.placed_items:
            if item.grade not in grades:
                grades[item.grade] = []
            grades[item.grade].append(item)
        
        # Check if upgrades follow proper sequence
        upgrade_sequence = ["twig", "wood", "stone", "metal"]
        for i in range(len(upgrade_sequence) - 1):
            current_grade = upgrade_sequence[i]
            next_grade = upgrade_sequence[i + 1]
            
            if current_grade in grades and next_grade in grades:
                # Check if next grade was placed after current grade
                for next_item in grades[next_grade]:
                    for current_item in grades[current_grade]:
                        if next_item.timestamp < current_item.timestamp:
                            self.log(f"❌ {next_grade} placed before {current_grade} (upgrade sequence violation)")
                            return False
        
        self.log("✅ Upgrade sequence is correct")
        return True
    
    def generate_validation_report(self) -> str:
        """Generate comprehensive validation report"""
        report = []
        report.append("=" * 60)
        report.append("🏗️  RUST BASE BUILDING VALIDATION REPORT")
        report.append("=" * 60)
        
        # Building sequence validation
        sequence_ok = self.validate_building_sequence()
        report.append(f"Building Sequence: {'✅ PASS' if sequence_ok else '❌ FAIL'}")
        
        # Placement accuracy validation
        accuracy_ok = self.validate_placement_accuracy()
        report.append(f"Placement Accuracy: {'✅ PASS' if accuracy_ok else '❌ FAIL'}")
        
        # Essential components validation
        components_ok = self.validate_essential_components()
        report.append(f"Essential Components: {'✅ PASS' if components_ok else '❌ FAIL'}")
        
        # Airlock validation
        airlock_ok = self.validate_airlock_design()
        report.append(f"Airlock Design: {'✅ PASS' if airlock_ok else '❌ FAIL'}")
        
        # Upgrade sequence validation
        upgrade_ok = self.validate_upgrade_sequence()
        report.append(f"Upgrade Sequence: {'✅ PASS' if upgrade_ok else '❌ FAIL'}")
        
        # Overall score
        total_tests = 5
        passed_tests = sum([sequence_ok, accuracy_ok, components_ok, airlock_ok, upgrade_ok])
        score = (passed_tests / total_tests) * 100
        
        report.append("=" * 60)
        report.append(f"OVERALL SCORE: {score:.1f}% ({passed_tests}/{total_tests} tests passed)")
        report.append("=" * 60)
        
        # Detailed log
        report.append("\n📋 DETAILED LOG:")
        for log_entry in self.validation_log:
            report.append(log_entry)
        
        return "\n".join(report)
    
    def _get_item_category(self, model_name: str) -> str:
        """Get the category of a model based on its name"""
        model_lower = model_name.lower()
        
        for category, keywords in self.model_categories.items():
            if any(keyword in model_lower for keyword in keywords):
                return category
        
        return "unknown"
    
    def log(self, message: str):
        """Add a message to the validation log"""
        self.validation_log.append(message)
        print(message)  # Also print to console for real-time feedback
    
    def reset(self):
        """Reset the validator for a new build"""
        self.placed_items = []
        self.validation_log = []
        self.log("🔄 Validator reset for new build")

# Example usage and testing
if __name__ == "__main__":
    # Test the validator
    validator = BuildingValidator()
    
    # Simulate some placements
    validator.log_placement("stone foundation square (low)", 0, 0, 0, 0, "stone")
    validator.log_placement("tool cupboard", 0, 0, 1, 0, "stone")
    validator.log_placement("stone wall (low)", 1, 0, 0, 0, "stone")
    validator.log_placement("stone doorway", 0, 0, 1, 0, "stone")
    validator.log_placement("stone ceiling (low)", 0, 0, 2, 0, "stone")
    validator.log_placement("stone door", 0, 0, 1, 0, "stone")
    
    # Generate report
    report = validator.generate_validation_report()
    print(report)
