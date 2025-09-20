/**
 * Real Utility AI System for Rust Base Building
 * Production-ready implementation with actual scoring
 */

export class RustBaseUtilityAI {
    constructor(config = {}) {
        this.config = {
            debugMode: false,
            evaluationTimeout: 100,
            ...config
        };
        
        // Utility functions for different aspects
        this.utilityFunctions = {
            defense: new DefenseUtility(),
            resources: new ResourceUtility(),
            expansion: new ExpansionUtility(),
            efficiency: new EfficiencyUtility(),
            raid: new RaidUtility()
        };
        
        // Weights for combining utilities
        this.weights = {
            defense: 0.35,
            resources: 0.25,
            expansion: 0.15,
            efficiency: 0.15,
            raid: 0.10
        };
        
        this.evaluationHistory = [];
    }
    
    evaluate(context, options) {
        const startTime = performance.now();
        const evaluations = [];
        
        for (const option of options) {
            const scores = this.calculateUtilityScores(option, context);
            const totalScore = this.combineScores(scores);
            
            evaluations.push({
                ...option,
                utilityScores: scores,
                totalScore: totalScore
            });
        }
        
        // Sort by total score
        evaluations.sort((a, b) => b.totalScore - a.totalScore);
        
        const evaluationTime = performance.now() - startTime;
        
        // Store in history
        this.evaluationHistory.push({
            timestamp: Date.now(),
            context: context,
            topChoice: evaluations[0],
            evaluationTime: evaluationTime
        });
        
        // Limit history size
        if (this.evaluationHistory.length > 100) {
            this.evaluationHistory.shift();
        }
        
        if (this.config.debugMode) {
            console.log('Utility AI Evaluation:', {
                topChoice: evaluations[0],
                evaluationTime: evaluationTime
            });
        }
        
        return evaluations;
    }
    
    calculateUtilityScores(option, context) {
        const scores = {};
        
        for (const [aspect, utilityFunc] of Object.entries(this.utilityFunctions)) {
            scores[aspect] = utilityFunc.evaluate(option, context);
        }
        
        return scores;
    }
    
    combineScores(scores) {
        let totalScore = 0;
        
        for (const [aspect, score] of Object.entries(scores)) {
            totalScore += score * (this.weights[aspect] || 0);
        }
        
        return Math.max(0, Math.min(1, totalScore));
    }
    
    getEvaluationHistory() {
        return this.evaluationHistory;
    }
    
    getUtilityWeights() {
        return { ...this.weights };
    }
    
    setUtilityWeights(newWeights) {
        this.weights = { ...this.weights, ...newWeights };
    }
    
    enableDebug() {
        this.config.debugMode = true;
    }
    
    disableDebug() {
        this.config.debugMode = false;
    }
}

// Individual utility functions
class DefenseUtility {
    evaluate(option, context) {
        let score = 0;
        
        // Base defense rating
        const baseLayout = option.baseLayout || {};
        
        // Wall coverage
        if (baseLayout.walls) {
            score += Math.min(baseLayout.walls / 20, 1) * 0.3;
        }
        
        // Honeycomb presence
        if (baseLayout.hasHoneycomb) {
            score += 0.2;
        }
        
        // Airlock presence
        if (baseLayout.hasAirlock) {
            score += 0.15;
        }
        
        // Turret coverage
        if (baseLayout.turrets) {
            score += Math.min(baseLayout.turrets / 4, 1) * 0.2;
        }
        
        // Material strength
        if (baseLayout.materials) {
            const materialScore = baseLayout.materials.includes('armored') ? 1.0 :
                                  baseLayout.materials.includes('metal') ? 0.7 :
                                  baseLayout.materials.includes('stone') ? 0.4 : 0.2;
            score += materialScore * 0.15;
        }
        
        // Height advantage
        const heightLevels = baseLayout.heightLevels || 1;
        score += Math.min((heightLevels - 1) / 3, 1) * 0.1;
        
        // Vulnerability assessment
        const vulnerabilities = baseLayout.vulnerabilities || 0;
        score -= vulnerabilities * 0.1;
        
        return Math.max(0, Math.min(1, score));
    }
}

class ResourceUtility {
    evaluate(option, context) {
        let score = 0;
        const resources = context.resources || {};
        const cost = option.resourceCost || {};
        
        // Check resource availability
        const woodAvailable = resources.wood || 0;
        const stoneAvailable = resources.stone || 0;
        const metalAvailable = resources.metal || 0;
        
        const woodCost = cost.wood || 0;
        const stoneCost = cost.stone || 0;
        const metalCost = cost.metal || 0;
        
        // Can afford?
        if (woodAvailable >= woodCost && 
            stoneAvailable >= stoneCost && 
            metalAvailable >= metalCost) {
            score += 0.5;
            
            // Efficiency score (lower cost is better)
            const totalCost = woodCost + stoneCost * 2 + metalCost * 4;
            const maxExpectedCost = 5000;
            score += (1 - Math.min(totalCost / maxExpectedCost, 1)) * 0.3;
            
            // Resource balance (not depleting one resource too much)
            const woodRatio = woodCost / Math.max(woodAvailable, 1);
            const stoneRatio = stoneCost / Math.max(stoneAvailable, 1);
            const metalRatio = metalCost / Math.max(metalAvailable, 1);
            
            const balanceScore = 1 - Math.max(woodRatio, stoneRatio, metalRatio);
            score += balanceScore * 0.2;
        }
        
        return Math.max(0, Math.min(1, score));
    }
}

class ExpansionUtility {
    evaluate(option, context) {
        let score = 0;
        const baseLayout = option.baseLayout || {};
        const currentSize = context.currentBaseSize || 4;
        
        // Expansion value
        const newSize = baseLayout.size || currentSize;
        if (newSize > currentSize) {
            score += Math.min((newSize - currentSize) / 10, 1) * 0.4;
        }
        
        // Strategic position
        if (baseLayout.position) {
            // Near resources
            if (baseLayout.nearResources) {
                score += 0.2;
            }
            
            // Good terrain
            if (baseLayout.terrainAdvantage) {
                score += 0.15;
            }
            
            // Not too far from current base
            const distance = baseLayout.distanceFromMain || 0;
            if (distance > 0 && distance < 50) {
                score += (1 - distance / 50) * 0.15;
            }
        }
        
        // Growth potential
        if (baseLayout.growthPotential) {
            score += baseLayout.growthPotential * 0.1;
        }
        
        return Math.max(0, Math.min(1, score));
    }
}

class EfficiencyUtility {
    evaluate(option, context) {
        let score = 0;
        const baseLayout = option.baseLayout || {};
        
        // Space efficiency
        if (baseLayout.size && baseLayout.usableSpace) {
            const efficiency = baseLayout.usableSpace / baseLayout.size;
            score += efficiency * 0.3;
        }
        
        // Build time efficiency
        const buildTime = option.estimatedBuildTime || 100;
        const maxAcceptableTime = 300;
        score += (1 - Math.min(buildTime / maxAcceptableTime, 1)) * 0.25;
        
        // Path efficiency
        if (baseLayout.hasEfficientPaths) {
            score += 0.15;
        }
        
        // Storage organization
        if (baseLayout.organizedStorage) {
            score += 0.15;
        }
        
        // Maintenance efficiency
        const maintenanceCost = baseLayout.maintenanceCost || 0;
        const maxMaintenance = 100;
        score += (1 - Math.min(maintenanceCost / maxMaintenance, 1)) * 0.15;
        
        return Math.max(0, Math.min(1, score));
    }
}

class RaidUtility {
    evaluate(option, context) {
        let score = 0;
        const baseLayout = option.baseLayout || {};
        const raidInfo = context.raidInfo || {};
        
        // Raid defense preparation
        if (raidInfo.threatLevel > 0) {
            // Immediate defense priority
            if (baseLayout.hasHoneycomb) score += 0.3;
            if (baseLayout.hasAirlock) score += 0.2;
            if (baseLayout.turrets > 2) score += 0.2;
            
            // Counter-raid capability
            if (baseLayout.hasCounterRaid) {
                score += 0.15;
            }
        }
        
        // Loot protection
        if (baseLayout.lootRooms) {
            const protection = baseLayout.lootProtection || 0;
            score += protection * 0.15;
        }
        
        return Math.max(0, Math.min(1, score));
    }
}

export default RustBaseUtilityAI;