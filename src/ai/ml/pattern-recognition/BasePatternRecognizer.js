/**
 * BasePatternRecognizer - Identifies common base building patterns
 * Uses statistical analysis to recognize and classify base designs
 */

export class BasePatternRecognizer {
    constructor(options = {}) {
        this.patterns = new Map();
        this.featureWeights = {
            symmetry: 0.25,
            chokePoints: 0.2,
            resourceEfficiency: 0.15,
            defenseScore: 0.2,
            expansionPotential: 0.1,
            raidResistance: 0.1
        };
        this.similarityThreshold = options.similarityThreshold || 0.85;
        this.knownPatterns = this.initializeDefaultPatterns();
    }

    //#region Pattern Analysis & Recommendations
    
    generateRecommendations(features, matches) {
        const recommendations = [];
        
        this._addFeatureBasedRecommendations(recommendations, features);
        this._addPatternBasedRecommendations(recommendations, matches);
        
        return recommendations;
    }
    
    _addFeatureBasedRecommendations(recommendations, features) {
        const featureChecks = [
            {
                condition: features.defenseScore < 0.5,
                recommendation: {
                    priority: 'high',
                    message: 'Base has low defense. Consider adding more defensive structures like walls and turrets.',
                    action: 'add_defense'
                }
            },
            {
                condition: features.raidResistance < 0.4,
                recommendation: {
                    priority: 'high',
                    message: 'Base is vulnerable to raids. Consider upgrading to stronger materials or adding more layers.',
                    action: 'improve_materials'
                }
            },
            {
                condition: features.expansionPotential < 0.3,
                recommendation: {
                    priority: 'medium',
                    message: 'Limited room for expansion. Consider leaving more open space for future growth.',
                    action: 'plan_expansion'
                }
            }
        ];
        
        featureChecks.forEach(check => {
            if (check.condition) {
                recommendations.push(check.recommendation);
            }
        });
    }
    
    _addPatternBasedRecommendations(recommendations, matches) {
        if (matches.length === 0) return;
        
        const bestMatch = matches[0];
        const patternRecommendations = this._getPatternRecommendations();
        
        for (const pattern of patternRecommendations) {
            if (bestMatch.name === pattern.name && bestMatch.similarity > pattern.threshold) {
                recommendations.push(pattern.recommendation);
                break;
            }
        }
    }
    
    _getPatternRecommendations() {
        return [
            {
                name: 'honeycomb',
                threshold: 0.85,
                recommendation: {
                    priority: 'low',
                    message: 'Honeycomb pattern detected. Consider adding internal airlocks for better security.',
                    action: 'add_airlocks'
                }
            },
            {
                name: 'bunker',
                threshold: 0.9,
                recommendation: {
                    priority: 'medium',
                    message: 'Bunker pattern detected. Ensure you have multiple exits in case of raids.',
                    action: 'add_exits'
                }
            },
            {
                name: 'open_base',
                threshold: 0.8,
                recommendation: {
                    priority: 'high',
                    message: 'Open base detected. Consider adding more defensive structures and choke points.',
                    action: 'add_defense'
                }
            }
        ];
    }
    
    calculateBaseScore(features) {
        // Calculate overall base score using weighted sum of features
        let score = 0;
        let totalWeight = 0;
        
        for (const [feature, weight] of Object.entries(this.featureWeights)) {
            score += (features[feature] || 0) * weight;
            totalWeight += weight;
        }
        
        return totalWeight > 0 ? score / totalWeight : 0;
    }
    
    /**
     * Analyze a base layout and identify matching patterns
     * @param {Object} baseLayout - The base layout to analyze
     * @returns {Object} Analysis results with pattern matches and metrics
     */
    analyzeBase(baseLayout) {
        const features = this.extractFeatures(baseLayout);
        const matches = this.findMatchingPatterns(features);
        const score = this.calculateBaseScore(features);
        
        return {
            features,
            matches,
            score,
            recommendations: this.generateRecommendations(features, matches)
        };
    }

    /**
     * Extract numerical features from a base layout
     */
    extractFeatures(baseLayout) {
        return {
            symmetry: this.calculateSymmetryScore(baseLayout),
            chokePoints: this.countChokePoints(baseLayout),
            resourceEfficiency: this.calculateResourceEfficiency(baseLayout),
            defenseScore: this.calculateDefenseScore(baseLayout),
            expansionPotential: this.calculateExpansionPotential(baseLayout),
            raidResistance: this.calculateRaidResistance(baseLayout)
        };
    }

    /**
     * Find known patterns that match the base's features
     */
    findMatchingPatterns(features) {
        const matches = [];
        
        for (const [patternName, pattern] of this.knownPatterns.entries()) {
            const similarity = this.calculateSimilarity(features, pattern.features);
            if (similarity >= this.similarityThreshold) {
                matches.push({
                    name: patternName,
                    similarity,
                    confidence: this.calculateConfidence(similarity, pattern.sampleSize)
                });
            }
        }
        
        return matches.sort((a, b) => b.similarity - a.similarity);
    }
    
    //#endregion
    
    //#region Pattern Management
    
    calculateSimilarity(features1, features2) {
        // Calculate cosine similarity between two feature vectors
        let dotProduct = 0;
        let norm1 = 0;
        let norm2 = 0;
        
        for (const key in features1) {
            if (features2.hasOwnProperty(key)) {
                dotProduct += features1[key] * features2[key];
                norm1 += features1[key] * features1[key];
                norm2 += features2[key] * features2[key];
            }
        }
        
        if (norm1 === 0 || norm2 === 0) return 0;
        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }
    
    calculateConfidence(similarity, sampleSize) {
        // Confidence increases with similarity and sample size
        const minSamples = 10;
        const sampleFactor = Math.min(1, Math.log10(sampleSize) / Math.log10(minSamples * 10));
        return similarity * (0.5 + 0.5 * sampleFactor);
    }
    
    //#endregion
    
    //#region Feature Calculation
    
    calculateSymmetryScore(baseLayout) {
        if (!baseLayout?.grid) return 0;
        
        const grid = baseLayout.grid;
        const size = grid.length;
        
        const horizontalSymmetry = this._calculateHorizontalSymmetry(grid, size);
        const verticalSymmetry = this._calculateVerticalSymmetry(grid, size);
        
        const totalSymmetricCells = horizontalSymmetry.symmetric + verticalSymmetry.symmetric;
        const totalCells = horizontalSymmetry.total + verticalSymmetry.total;
        
        return totalCells > 0 ? totalSymmetricCells / totalCells : 0;
    }
    
    _calculateHorizontalSymmetry(grid, size) {
        let symmetricCells = 0;
        let totalCells = 0;
        
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size / 2; x++) {
                if (grid[y][x] === grid[y][size - 1 - x]) {
                    symmetricCells++;
                }
                totalCells++;
            }
        }
        
        return { symmetric: symmetricCells, total: totalCells };
    }
    
    _calculateVerticalSymmetry(grid, size) {
        let symmetricCells = 0;
        let totalCells = 0;
        
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size / 2; x++) {
                const isValidCell = grid[x] && grid[y] && grid[size - 1 - x];
                if (isValidCell && grid[x][y] === grid[size - 1 - x][y]) {
                    symmetricCells++;
                }
                totalCells++;
            }
        }
        
        return { symmetric: symmetricCells, total: totalCells };
    }
    
    countChokePoints(baseLayout) {
        if (!baseLayout?.grid) return 0;
        
        const grid = baseLayout.grid;
        const size = grid.length;
        let chokePoints = 0;
        
        // Simple choke point detection: count narrow passages
        for (let y = 1; y < size - 1; y++) {
            for (let x = 1; x < size - 1; x++) {
                if (grid[y][x]) continue; // Skip if cell is occupied
                
                // Check if this is a passage (empty cell surrounded by walls)
                const neighbors = [
                    grid[y-1][x], grid[y+1][x], // vertical
                    grid[y][x-1], grid[y][x+1]  // horizontal
                ].filter(Boolean);
                
                if (neighbors.length >= 2) {
                    chokePoints++;
                }
            }
        }
        
        return chokePoints;
    }
    
    calculateResourceEfficiency(baseLayout) {
        if (!baseLayout?.buildings?.length) return 0;
        
        const buildings = baseLayout.buildings;
        const resourceCosts = {
            wood: 0, stone: 0, metal: 0, hqm: 0
        };
        
        // Calculate total resource cost of all buildings
        buildings.forEach(building => {
            const cost = this.getBuildingCost(building.type);
            Object.entries(cost).forEach(([resource, amount]) => {
                resourceCosts[resource] += amount;
            });
        });
        
        // Calculate efficiency based on resource usage distribution
        const totalResources = Object.values(resourceCosts).reduce((sum, val) => sum + val, 0);
        if (totalResources === 0) return 0;
        
        // More balanced resource usage is considered more efficient
        const resourceRatios = Object.values(resourceCosts).map(v => v / totalResources);
        const entropy = -resourceRatios.reduce((sum, p) => p > 0 ? sum + p * Math.log2(p) : sum, 0);
        const maxEntropy = Math.log2(resourceRatios.length);
        
        return entropy / maxEntropy; // Normalize to 0-1 range
    }
    
    getBuildingCost(buildingType) {
        // Simplified building costs - should be expanded with actual game data
        const costs = {
            foundation: { wood: 300, stone: 0, metal: 0, hqm: 0 },
            wall: { wood: 200, stone: 0, metal: 0, hqm: 0 },
            door: { wood: 100, stone: 0, metal: 0, hqm: 0 },
            window: { wood: 50, stone: 0, metal: 0, hqm: 0 },
            stairs: { wood: 150, stone: 0, metal: 0, hqm: 0 },
            roof: { wood: 200, stone: 0, metal: 0, hqm: 0 },
            furnace: { wood: 100, stone: 200, metal: 0, hqm: 0 },
            workbench: { wood: 500, stone: 100, metal: 0, hqm: 0 },
            storage: { wood: 300, stone: 100, metal: 0, hqm: 0 },
            bed: { wood: 100, stone: 0, metal: 0, hqm: 0 },
            turret: { wood: 100, stone: 0, metal: 200, hqm: 0 },
            trap: { wood: 50, stone: 0, metal: 100, hqm: 0 },
            gate: { wood: 300, stone: 0, metal: 100, hqm: 0 }
        };
        
        return costs[buildingType] || { wood: 0, stone: 0, metal: 0, hqm: 0 };
    }
    
    calculateDefenseScore(baseLayout) {
        if (!baseLayout?.buildings?.length) return 0;
        
        const buildings = baseLayout.buildings;
        let defenseScore = 0;
        let totalBuildings = 0;
        
        // Calculate defense score based on building types and positions
        buildings.forEach(building => {
            const buildingDefense = this.getBuildingDefenseValue(building.type);
            const positionScore = this.calculatePositionDefenseScore(building.position, baseLayout.grid);
            defenseScore += buildingDefense * positionScore;
            totalBuildings++;
        });
        
        // Normalize score based on number of buildings
        return totalBuildings > 0 ? Math.min(1, defenseScore / (totalBuildings * 2)) : 0;
    }
    
    getBuildingDefenseValue(buildingType) {
        // Defense values for different building types
        const defenseValues = {
            foundation: 0.5,
            wall: 1.0,
            door: 0.3,
            window: 0.1,
            stairs: 0.2,
            roof: 0.3,
            furnace: 0.4,
            workbench: 0.2,
            storage: 0.6,
            bed: 0.1,
            turret: 2.0,
            trap: 1.5,
            gate: 1.2
        };
        
        return defenseValues[buildingType] || 0;
    }
    
    calculatePositionDefenseScore(position, grid) {
        if (!position || !grid) return 0.5; // Neutral score if position is unknown
        
        const { x, y } = position;
        const size = grid.length;
        
        return this._getPositionDefenseValue(x, y, size);
    }
    
    _getPositionDefenseValue(x, y, size) {
        if (this._isPerimeterPosition(x, y, size)) {
            return 1.5; // Perimeter positions are more defensive
        }
        
        if (this._isNearPerimeterPosition(x, y, size)) {
            return 1.0;
        }
        
        // Lower score for center positions
        return 0.5;
    }
    
    _isPerimeterPosition(x, y, size) {
        return x === 0 || x === size - 1 || y === 0 || y === size - 1;
    }
    
    _isNearPerimeterPosition(x, y, size) {
        return x <= 1 || x >= size - 2 || y <= 1 || y >= size - 2;
    }
    
    calculateExpansionPotential(baseLayout) {
        if (!baseLayout?.grid) return 0;
        
        const grid = baseLayout.grid;
        const size = grid.length;
        
        const expansionData = this._analyzeExpansionCells(grid, size);
        return expansionData.validSpots > 0 ? expansionData.totalScore / expansionData.validSpots : 0;
    }
    
    _analyzeExpansionCells(grid, size) {
        let totalScore = 0;
        let validSpots = 0;
        
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if (this._isCellOccupied(grid, x, y)) continue;
                
                const cellScore = this._calculateCellExpansionScore(grid, x, y, size);
                if (cellScore > 0) {
                    totalScore += cellScore;
                    validSpots++;
                }
            }
        }
        
        return { totalScore, validSpots };
    }
    
    _isCellOccupied(grid, x, y) {
        return grid[y] && grid[y][x];
    }
    
    _calculateCellExpansionScore(grid, x, y, size) {
        const neighbors = this._getNeighborCounts(grid, x, y, size);
        const distanceFromEdge = this._calculateDistanceFromEdge(x, y, size);
        
        // Good expansion spots are next to existing structures but not too crowded
        if (neighbors.walls > 0 || neighbors.floors > 0) {
            const connectivityScore = Math.min(1, (neighbors.walls + neighbors.floors) / 4);
            return connectivityScore + (distanceFromEdge * 0.3);
        }
        
        return 0;
    }
    
    _calculateDistanceFromEdge(x, y, size) {
        return Math.min(x, y, size - 1 - x, size - 1 - y) / size;
    }
    
    _isValidPosition(x, y, size) {
        return x >= 0 && x < size && y >= 0 && y < size;
    }
    
    _getNeighborCounts(grid, x, y, size) {
        const neighbors = this._getNeighborPositions(x, y);
        return this._countNeighborTypes(grid, neighbors, size);
    }
    
    _getNeighborPositions(x, y) {
        const positions = [];
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                positions.push({ x: x + dx, y: y + dy });
            }
        }
        return positions;
    }
    
    _countNeighborTypes(grid, positions, size) {
        let walls = 0;
        let floors = 0;
        
        for (const pos of positions) {
            if (!this._isValidPosition(pos.x, pos.y, size)) continue;
            
            const cellType = grid[pos.y][pos.x];
            if (cellType === 'wall') walls++;
            if (cellType === 'foundation') floors++;
        }
        
        return { walls, floors };
    }
    
    _isValidPosition(x, y, size) {
        return y >= 0 && y < size && x >= 0 && x < size;
    }
    
    calculateRaidResistance(baseLayout) {
        if (!baseLayout?.buildings?.length) return 0;
        
        const buildings = baseLayout.buildings;
        let raidResistance = 0;
        let totalBuildings = 0;
        
        // Calculate raid resistance based on building types and materials
        buildings.forEach(building => {
            const buildingResistance = this.getBuildingRaidResistance(building.type, building.material);
            raidResistance += buildingResistance;
            totalBuildings++;
        });
        
        // Normalize score based on number of buildings
        return totalBuildings > 0 ? Math.min(1, raidResistance / (totalBuildings * 3)) : 0;
    }
    
    getBuildingRaidResistance(buildingType, material = 'wood') {
        // Base resistance values by building type
        const baseResistance = {
            foundation: 1.0,
            wall: 1.5,
            door: 0.8,
            window: 0.3,
            stairs: 0.2,
            roof: 0.5,
            furnace: 0.7,
            workbench: 0.4,
            storage: 1.2,
            bed: 0.2,
            turret: 1.8,
            trap: 1.0,
            gate: 1.5
        };
        
        // Material multipliers
        const materialMultipliers = {
            wood: 1.0,
            stone: 2.0,
            metal: 3.0,
            armored: 5.0,
            hqm: 8.0
        };
        
        const base = baseResistance[buildingType] || 0;
        const multiplier = materialMultipliers[material] || 1.0;
        
        return base * multiplier;
    }
    
    //#endregion
    
    //#region Pattern Management
    
    initializeDefaultPatterns() {
        const patterns = new Map();
        
        // Honeycomb pattern
        patterns.set('honeycomb', {
            features: {
                symmetry: 0.9,
                chokePoints: 2,
                resourceEfficiency: 0.85,
                defenseScore: 0.9,
                expansionPotential: 0.7,
                raidResistance: 0.8
            },
            sampleSize: 100,
            description: 'Efficient hexagonal pattern with good defense',
            strengths: ['Defense', 'Resource Efficiency'],
            weaknesses: ['Expansion']
        });
        
        // Bunker pattern
        patterns.set('bunker', {
            features: {
                symmetry: 0.95,
                chokePoints: 1,
                resourceEfficiency: 0.6,
                defenseScore: 1.0,
                expansionPotential: 0.3,
                raidResistance: 0.9
            },
            sampleSize: 75,
            description: 'Compact, highly defensive structure',
            strengths: ['Defense', 'Raid Resistance'],
            weaknesses: ['Expansion', 'Resource Efficiency']
        });
        
        // Add more patterns as needed...
        
        return patterns;
    }
    
    addPattern(name, features, metadata = {}) {
        this.knownPatterns.set(name, {
            features,
            sampleSize: metadata.sampleSize || 1,
            description: metadata.description || '',
            strengths: metadata.strengths || [],
            weaknesses: metadata.weaknesses || []
        });
    }
    
    removePattern(name) {
        return this.knownPatterns.delete(name);
    }
    
    //#endregion
    
    //#region Helper Methods
    
    calculateSimilarity(features1, features2) {
        let similarity = 0;
        let totalWeight = 0;
        
        for (const [feature, weight] of Object.entries(this.featureWeights)) {
            const diff = Math.abs((features1[feature] || 0) - (features2[feature] || 0));
            similarity += (1 - diff) * weight;
            totalWeight += weight;
        }
        
        return totalWeight > 0 ? similarity / totalWeight : 0;
    }
    
    calculateConfidence(similarity, sampleSize) {
        // Confidence increases with both similarity and sample size
        const sampleConfidence = 1 - Math.exp(-0.1 * sampleSize);
        return (similarity * 0.7) + (sampleConfidence * 0.3);
    }
    
    calculateBaseScore(features) {
        let score = 0;
        
        for (const [feature, weight] of Object.entries(this.featureWeights)) {
            score += (features[feature] || 0) * weight;
        }
        
        return Math.min(1, Math.max(0, score)); // Clamp between 0 and 1
    }
    
    generateRecommendations(features, matches) {
        const recommendations = [];
        
        // Add general recommendations based on feature scores
        this._addGeneralRecommendations(recommendations, features);
        
        // Add pattern-specific recommendations
        this._addPatternRecommendations(recommendations, matches);
        
        return recommendations;
    }
    
    _addGeneralRecommendations(recommendations, features) {
        if (features.symmetry < 0.5) {
            recommendations.push('Consider making your base more symmetrical for better defense');
        }
        
        if (features.chokePoints < 2) {
            recommendations.push('Add more choke points to control raider movement');
        }
        
        if (features.resourceEfficiency < 0.6) {
            recommendations.push('Optimize resource usage by reducing wasted space');
        }
    }
    
    _addPatternRecommendations(recommendations, matches) {
        if (matches.length === 0) return;
        
        const bestMatch = matches[0];
        const pattern = this.knownPatterns.get(bestMatch.name);
        
        if (!pattern) return;
        
        recommendations.push(`Pattern detected: ${pattern.description}`);
        
        if (pattern.weaknesses.length > 0) {
            recommendations.push(
                `Watch out for: ${pattern.weaknesses.join(', ')}`
            );
        }
    }
    
    //#endregion
    
    //#region Serialization
    
    toJSON() {
        return {
            patterns: Array.from(this.patterns.entries()),
            featureWeights: this.featureWeights,
            similarityThreshold: this.similarityThreshold,
            knownPatterns: Array.from(this.knownPatterns.entries())
        };
    }
    
    static fromJSON(json) {
        const recognizer = new BasePatternRecognizer({
            similarityThreshold: json.similarityThreshold
        });
        
        recognizer.patterns = new Map(json.patterns);
        recognizer.featureWeights = { ...json.featureWeights };
        recognizer.knownPatterns = new Map(json.knownPatterns);
        
        return recognizer;
    }
    
    //#endregion
}

export default BasePatternRecognizer;
