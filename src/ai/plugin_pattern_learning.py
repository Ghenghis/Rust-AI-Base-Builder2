"""
Plugin Pattern Learning System
=============================

Analyzes Rust plugins to learn building patterns and optimization strategies.
"""

import os
import re
import json
import logging
from pathlib import Path
from typing import Dict, List, Tuple, Any, Optional
from dataclasses import dataclass

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@dataclass
class BuildingPattern:
    """Represents a learned building pattern"""
    name: str
    description: str
    components: List[str]
    sequence: List[str]
    optimization_level: int
    raid_resistance: int
    resource_efficiency: float
    plugin_source: str

@dataclass
class PluginInsight:
    """Represents insights extracted from a plugin"""
    plugin_name: str
    building_methods: List[str]
    optimization_techniques: List[str]
    security_features: List[str]
    automation_level: int
    complexity_score: int

class PluginAnalyzer:
    """Analyzes Rust plugins for building patterns"""
    
    def __init__(self, plugins_folder: str = "RUST-Plugins"):
        self.plugins_folder = Path(plugins_folder)
        self.patterns = {}
        self.insights = {}
    
    def _validate_pattern_structure(self, pattern: Dict[str, Any]) -> bool:
        """Validate pattern data structure"""
        required_keys = ['type', 'frequency', 'context']
        return all(key in pattern for key in required_keys)
    
    def _extract_pattern_features(self, data: Dict[str, Any]) -> List[str]:
        """Extract features from pattern data"""
        features = []
        if 'components' in data:
            features.extend(data['components'])
        if 'relationships' in data:
            features.extend(data['relationships'])
        if 'metadata' in data:
            features.extend(data['metadata'].keys())
        return features
    
    def _calculate_pattern_similarity(self, pattern1: Dict, pattern2: Dict) -> float:
        """Calculate similarity between two patterns"""
        features1 = set(self._extract_pattern_features(pattern1))
        features2 = set(self._extract_pattern_features(pattern2))
        
        if not features1 and not features2:
            return 1.0
        if not features1 or not features2:
            return 0.0
        
        intersection = len(features1.intersection(features2))
        union = len(features1.union(features2))
        return intersection / union if union > 0 else 0.0
    
    def _process_pattern_batch(self, patterns: List[Dict]) -> List[Dict]:
        """Process a batch of patterns efficiently"""
        processed = []
        for pattern in patterns:
            if self._validate_pattern_structure(pattern):
                processed.append(pattern)
        return processed
        
    def analyze_all_plugins(self) -> Dict[str, PluginInsight]:
        """Analyze all plugins in the folder"""
        logger.info(f"🔍 Analyzing plugins in {self.plugins_folder}")
        
        if not self.plugins_folder.exists():
            logger.error(f"❌ Plugins folder not found: {self.plugins_folder}")
            return {}
        
        plugin_files = list(self.plugins_folder.glob("*.cs"))
        logger.info(f"Found {len(plugin_files)} plugin files")
        
        for plugin_file in plugin_files:
            try:
                insight = self.analyze_plugin(plugin_file)
                if insight:
                    self.insights[plugin_file.stem] = insight
                    logger.info(f"✅ Analyzed {plugin_file.name}")
            except Exception as e:
                logger.error(f"❌ Error analyzing {plugin_file.name}: {e}")
        
        return self.insights
    
    def analyze_plugin(self, plugin_file: Path) -> Optional[PluginInsight]:
        """Analyze individual plugin file"""
        try:
            with open(plugin_file, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
            
            # Extract building methods
            building_methods = self.extract_building_methods(content)
            
            # Extract optimization techniques
            optimizations = self.extract_optimizations(content)
            
            # Extract security features
            security = self.extract_security_features(content)
            
            # Calculate scores
            automation_level = self.calculate_automation_level(content)
            complexity_score = self.calculate_complexity(content)
            
            return PluginInsight(
                plugin_name=plugin_file.stem,
                building_methods=building_methods,
                optimization_techniques=optimizations,
                security_features=security,
                automation_level=automation_level,
                complexity_score=complexity_score
            )
            
        except Exception as e:
            logger.error(f"❌ Error reading {plugin_file}: {e}")
            return None
    
    def _get_building_patterns(self) -> List[str]:
        """Get building-related regex patterns"""
        return [
            r'BuildingBlock\s*\w+',
            r'Foundation\s*\w+',
            r'Wall\s*\w+',
            r'Door\s*\w+',
            r'Ceiling\s*\w+',
            r'Roof\s*\w+',
            r'Upgrade\s*\w+',
            r'Place\w*Building',
            r'Construct\w*',
            r'Build\w*Structure'
        ]
    
    def _extract_matches_from_patterns(self, content: str, patterns: List[str]) -> List[str]:
        """Extract matches from content using regex patterns"""
        methods = []
        for pattern in patterns:
            matches = re.findall(pattern, content, re.IGNORECASE)
            methods.extend(matches)
        return methods
    
    def extract_building_methods(self, content: str) -> List[str]:
        """Extract building-related methods from plugin code"""
        patterns = self._get_building_patterns()
        methods = self._extract_matches_from_patterns(content, patterns)
        return list(set(methods))
    
    def extract_optimizations(self, content: str) -> List[str]:
        """Extract optimization techniques"""
        optimizations = []
        
        # Look for optimization keywords
        opt_patterns = [
            'honeycomb',
            'stability',
            'upkeep',
            'decay',
            'raid cost',
            'efficiency',
            'resource optimization',
            'build cost',
            'material usage',
            'structural integrity'
        ]
        
        for pattern in opt_patterns:
            if re.search(pattern, content, re.IGNORECASE):
                optimizations.append(pattern)
        
        return optimizations
    
    def extract_security_features(self, content: str) -> List[str]:
        """Extract security-related features"""
        security = []
        
        security_patterns = [
            'airlock',
            'trap',
            'turret',
            'external tc',
            'shooting floor',
            'peek down',
            'bunker',
            'hidden',
            'secure',
            'anti-raid',
            'defensive'
        ]
        
        for pattern in security_patterns:
            if re.search(pattern, content, re.IGNORECASE):
                security.append(pattern)
        
        return security
    
    def calculate_automation_level(self, content: str) -> int:
        """Calculate automation level (0-10)"""
        automation_indicators = [
            'auto',
            'automatic',
            'timer',
            'schedule',
            'event',
            'trigger',
            'loop',
            'coroutine'
        ]
        
        score = 0
        for indicator in automation_indicators:
            matches = len(re.findall(indicator, content, re.IGNORECASE))
            score += min(matches, 3)  # Cap contribution per indicator
        
        return min(score, 10)
    
    def calculate_complexity(self, content: str) -> int:
        """Calculate complexity score (0-10)"""
        # Count various complexity indicators
        lines = len(content.split('\n'))
        methods = len(re.findall(r'void\s+\w+\s*\(', content))
        classes = len(re.findall(r'class\s+\w+', content))
        conditionals = len(re.findall(r'if\s*\(', content))
        loops = len(re.findall(r'(for|while|foreach)\s*\(', content))
        
        # Weighted complexity score
        complexity = (
            (lines // 100) +
            (methods // 5) +
            (classes * 2) +
            (conditionals // 10) +
            (loops // 5)
        )
        
        return min(complexity, 10)

class PatternLearner:
    """Learns building patterns from plugin analysis"""
    
    def __init__(self):
        self.learned_patterns = {}
        
    def learn_from_insights(self, insights: Dict[str, PluginInsight]) -> Dict[str, BuildingPattern]:
        """Learn patterns from plugin insights"""
        logger.info("🧠 Learning patterns from plugin insights")
        
        # Group plugins by functionality
        building_plugins = self.group_by_functionality(insights)
        
        # Extract patterns from each group
        for group_name, plugins in building_plugins.items():
            pattern = self.extract_pattern_from_group(group_name, plugins)
            if pattern:
                self.learned_patterns[group_name] = pattern
        
        logger.info(f"✅ Learned {len(self.learned_patterns)} patterns")
        return self.learned_patterns
    
    def _categorize_auto_builders(self, insight: PluginInsight) -> bool:
        """Check if plugin is an auto builder"""
        return any('auto' in method.lower() for method in insight.building_methods)
    
    def _categorize_base_designers(self, insight: PluginInsight) -> bool:
        """Check if plugin is a base designer"""
        return any('design' in method.lower() for method in insight.building_methods)
    
    def _categorize_raid_bases(self, insight: PluginInsight) -> bool:
        """Check if plugin is for raid bases"""
        return any('raid' in feature.lower() for feature in insight.security_features)
    
    def _categorize_optimization_tools(self, insight: PluginInsight) -> bool:
        """Check if plugin is an optimization tool"""
        return bool(insight.optimization_techniques)
    
    def _categorize_security_systems(self, insight: PluginInsight) -> bool:
        """Check if plugin is a security system"""
        return len(insight.security_features) > 2
    
    def group_by_functionality(self, insights: Dict[str, PluginInsight]) -> Dict[str, List[PluginInsight]]:
        """Group plugins by their functionality"""
        groups = {
            'auto_builders': [],
            'base_designers': [],
            'raid_bases': [],
            'optimization_tools': [],
            'security_systems': []
        }
        
        for insight in insights.values():
            if self._categorize_auto_builders(insight):
                groups['auto_builders'].append(insight)
            if self._categorize_base_designers(insight):
                groups['base_designers'].append(insight)
            if self._categorize_raid_bases(insight):
                groups['raid_bases'].append(insight)
            if self._categorize_optimization_tools(insight):
                groups['optimization_tools'].append(insight)
            if self._categorize_security_systems(insight):
                groups['security_systems'].append(insight)
        
        return {k: v for k, v in groups.items() if v}  # Remove empty groups
    
    def extract_pattern_from_group(self, group_name: str, plugins: List[PluginInsight]) -> Optional[BuildingPattern]:
        """Extract common pattern from plugin group"""
        if not plugins:
            return None
        
        # Aggregate common elements
        all_methods = []
        all_optimizations = []
        all_security = []
        
        for plugin in plugins:
            all_methods.extend(plugin.building_methods)
            all_optimizations.extend(plugin.optimization_techniques)
            all_security.extend(plugin.security_features)
        
        # Find most common elements
        common_methods = self.find_common_elements(all_methods, min_frequency=2)
        common_optimizations = self.find_common_elements(all_optimizations, min_frequency=2)
        common_security = self.find_common_elements(all_security, min_frequency=2)
        
        # Calculate average scores
        avg_automation = sum(p.automation_level for p in plugins) / len(plugins)
        avg_complexity = sum(p.complexity_score for p in plugins) / len(plugins)
        
        # Create building sequence based on common methods
        sequence = self.generate_build_sequence(common_methods)
        
        return BuildingPattern(
            name=group_name.replace('_', ' ').title(),
            description=f"Pattern learned from {len(plugins)} plugins",
            components=common_methods + common_security,
            sequence=sequence,
            optimization_level=int(avg_automation),
            raid_resistance=len(common_security),
            resource_efficiency=min(len(common_optimizations) / 5.0, 1.0),
            plugin_source=f"{len(plugins)} plugins"
        )
    
    def find_common_elements(self, elements: List[str], min_frequency: int = 2) -> List[str]:
        """Find elements that appear frequently"""
        from collections import Counter
        counter = Counter(elements)
        return [elem for elem, count in counter.items() if count >= min_frequency]
    
    def generate_build_sequence(self, methods: List[str]) -> List[str]:
        """Generate logical build sequence from methods"""
        # Priority order for building
        priority_order = [
            'foundation',
            'tool cupboard', 
            'wall',
            'doorway',
            'door',
            'ceiling',
            'roof',
            'upgrade'
        ]
        
        sequence = []
        for priority in priority_order:
            matching_methods = [m for m in methods if priority.lower() in m.lower()]
            if matching_methods:
                sequence.append(matching_methods[0])
        
        return sequence

class PluginPatternSystem:
    """Complete plugin pattern learning system"""
    
    def __init__(self, plugins_folder: str = "RUST-Plugins"):
        self.analyzer = PluginAnalyzer(plugins_folder)
        self.learner = PatternLearner()
        self.patterns_db = {}
        
    def analyze_and_learn(self) -> Dict[str, BuildingPattern]:
        """Complete analysis and learning process"""
        logger.info("🚀 Starting plugin pattern analysis and learning")
        
        # Step 1: Analyze all plugins
        insights = self.analyzer.analyze_all_plugins()
        
        if not insights:
            logger.warning("⚠️ No plugin insights extracted")
            return {}
        
        # Step 2: Learn patterns from insights
        patterns = self.learner.learn_from_insights(insights)
        
        # Step 3: Store patterns
        self.patterns_db = patterns
        
        # Step 4: Save to file
        self.save_patterns_to_file()
        
        logger.info(f"✅ Plugin pattern learning completed: {len(patterns)} patterns learned")
        return patterns
    
    def save_patterns_to_file(self, filename: str = "learned_patterns.json"):
        """Save learned patterns to JSON file"""
        try:
            # Convert patterns to serializable format
            serializable_patterns = {}
            for name, pattern in self.patterns_db.items():
                serializable_patterns[name] = {
                    'name': pattern.name,
                    'description': pattern.description,
                    'components': pattern.components,
                    'sequence': pattern.sequence,
                    'optimization_level': pattern.optimization_level,
                    'raid_resistance': pattern.raid_resistance,
                    'resource_efficiency': pattern.resource_efficiency,
                    'plugin_source': pattern.plugin_source
                }
            
            with open(filename, 'w') as f:
                json.dump(serializable_patterns, f, indent=2)
            
            logger.info(f"💾 Patterns saved to {filename}")
            
        except Exception as e:
            logger.error(f"❌ Error saving patterns: {e}")
    
    def load_patterns_from_file(self, filename: str = "learned_patterns.json") -> bool:
        """Load patterns from JSON file"""
        try:
            with open(filename, 'r') as f:
                data = json.load(f)
            
            # Convert back to BuildingPattern objects
            for name, pattern_data in data.items():
                self.patterns_db[name] = BuildingPattern(**pattern_data)
            
            logger.info(f"📂 Loaded {len(self.patterns_db)} patterns from {filename}")
            return True
            
        except FileNotFoundError:
            logger.info(f"No existing patterns file found: {filename}")
            return False
        except Exception as e:
            logger.error(f"❌ Error loading patterns: {e}")
            return False
    
    def _score_pattern_by_name(self, pattern: BuildingPattern, priority: str) -> int:
        """Score pattern based on name match"""
        return 3 if priority.lower() in pattern.name.lower() else 0
    
    def _score_pattern_by_components(self, pattern: BuildingPattern, priority: str) -> int:
        """Score pattern based on component match"""
        return 2 if any(priority.lower() in comp.lower() for comp in pattern.components) else 0
    
    def _score_pattern_by_sequence(self, pattern: BuildingPattern, priority: str) -> int:
        """Score pattern based on sequence match"""
        return 1 if any(priority.lower() in step.lower() for step in pattern.sequence) else 0
    
    def _calculate_pattern_score(self, pattern: BuildingPattern, priorities: List[str]) -> int:
        """Calculate total score for a pattern"""
        score = 0
        for priority in priorities:
            score += self._score_pattern_by_name(pattern, priority)
            score += self._score_pattern_by_components(pattern, priority)
            score += self._score_pattern_by_sequence(pattern, priority)
        return score
    
    def get_pattern_recommendations(self, base_type: str, priorities: List[str]) -> List[BuildingPattern]:
        """Get pattern recommendations based on requirements"""
        recommendations = []
        
        for pattern in self.patterns_db.values():
            score = self._calculate_pattern_score(pattern, priorities)
            if score > 0:
                recommendations.append((pattern, score))
        
        # Sort by score and return top patterns
        recommendations.sort(key=lambda x: x[1], reverse=True)
        return [pattern for pattern, score in recommendations[:3]]
    
    def generate_pattern_report(self) -> str:
        """Generate comprehensive pattern analysis report"""
        if not self.patterns_db:
            return "No patterns learned yet. Run analyze_and_learn() first."
        
        report = []
        report.append("🧠 PLUGIN PATTERN LEARNING REPORT")
        report.append("=" * 50)
        report.append(f"Total Patterns Learned: {len(self.patterns_db)}")
        report.append("")
        
        for name, pattern in self.patterns_db.items():
            report.append(f"📋 {pattern.name}")
            report.append(f"   Description: {pattern.description}")
            report.append(f"   Components: {len(pattern.components)} items")
            report.append(f"   Build Steps: {len(pattern.sequence)} steps")
            report.append(f"   Optimization Level: {pattern.optimization_level}/10")
            report.append(f"   Raid Resistance: {pattern.raid_resistance}/10")
            report.append(f"   Resource Efficiency: {pattern.resource_efficiency:.1%}")
            report.append(f"   Source: {pattern.plugin_source}")
            report.append("")
        
        return "\n".join(report)

# Test function
async def test_plugin_learning():
    """Test the plugin pattern learning system"""
    logger.info("🧪 Testing Plugin Pattern Learning System")
    
    system = PluginPatternSystem()
    
    # Analyze and learn patterns
    patterns = system.analyze_and_learn()
    
    if patterns:
        logger.info("✅ Pattern learning successful")
        
        # Generate report
        report = system.generate_pattern_report()
        logger.info(report)
        
        # Test recommendations
        recommendations = system.get_pattern_recommendations("2x2", ["security", "optimization"])
        logger.info(f"📊 Found {len(recommendations)} pattern recommendations")
        
        return True
    else:
        logger.warning("⚠️ No patterns learned")
        return False

if __name__ == "__main__":
    import asyncio
    asyncio.run(test_plugin_learning())
