import BasePatternRecognizer from '../pattern-recognition/BasePatternRecognizer.js';

describe('BasePatternRecognizer', () => {
  let recognizer;
  
  const testPatterns = {
    honeycomb: {
      name: 'Honeycomb',
      description: 'Hexagonal wall pattern for optimal defense',
      features: {
        wallDensity: 0.8,
        airlockCount: 2,
        hasHoneycombing: true,
        turretCoverage: 0.7
      },
      weight: 1.0
    },
    bunker: {
      name: 'Bunker',
      description: 'Compact, heavily fortified structure',
      features: {
        wallDensity: 0.9,
        airlockCount: 1,
        hasHoneycombing: false,
        turretCoverage: 0.5,
        hasBunkerEntrance: true
      },
      weight: 0.9
    }
  };
  
  const testBase = {
    walls: [
      { x: 0, y: 0, z: 0, health: 1000, type: 'stone' },
      { x: 1, y: 0, z: 0, health: 1000, type: 'stone' },
      { x: 2, y: 0, z: 0, health: 1000, type: 'stone' },
      { x: 0, y: 0, z: 1, health: 1000, type: 'stone' },
      { x: 2, y: 0, z: 1, health: 1000, type: 'stone' },
      { x: 0, y: 0, z: 2, health: 1000, type: 'stone' },
      { x: 1, y: 0, z: 2, health: 1000, type: 'stone' },
      { x: 2, y: 0, z: 2, health: 1000, type: 'stone' },
    ],
    doors: [
      { x: 1, y: 0, z: 0, health: 1000, type: 'wood' },
      { x: 0, y: 0, z: 1, health: 1000, type: 'wood' }
    ],
    turrets: [
      { x: 0, y: 1, z: 0, health: 1000, type: 'auto' },
      { x: 2, y: 1, z: 2, health: 1000, type: 'auto' }
    ]
  };
  
  beforeEach(() => {
    recognizer = new BasePatternRecognizer({
      minSimilarity: 0.6,
      knownPatterns: testPatterns
    });
  });
  
  describe('initialization', () => {
    it('should initialize with default patterns', () => {
      const defaultRecognizer = new BasePatternRecognizer();
      expect(defaultRecognizer.knownPatterns.size).toBeGreaterThan(0);
    });
    
    it('should initialize with custom patterns', () => {
      expect(recognizer.knownPatterns.size).toBe(2);
      expect(recognizer.knownPatterns.has('honeycomb')).toBe(true);
      expect(recognizer.knownPatterns.has('bunker')).toBe(true);
    });
    
    it('should validate pattern structure', () => {
      expect(() => {
        new BasePatternRecognizer({
          knownPatterns: { invalid: { name: 'Invalid' } }
        });
      }).toThrow('Pattern must have a name, description, and features');
    });
  });
  
  describe('pattern analysis', () => {
    it('should analyze base and return pattern matches', () => {
      const analysis = recognizer.analyzeBase(testBase);
      
      expect(analysis).toHaveProperty('score');
      expect(analysis).toHaveProperty('matches');
      expect(Array.isArray(analysis.matches)).toBe(true);
      
      // Should have at least one match above the minimum similarity
      const hasMatch = analysis.matches.some(match => 
        match.similarity >= recognizer.config.minSimilarity
      );
      expect(hasMatch).toBe(true);
    });
    
    it('should return empty matches when no patterns match', () => {
      recognizer = new BasePatternRecognizer({
        minSimilarity: 0.95, // Very high threshold
        knownPatterns: testPatterns
      });
      
      const analysis = recognizer.analyzeBase(testBase);
      expect(analysis.matches.length).toBe(0);
    });
  });
  
  describe('feature extraction', () => {
    it('should extract base features correctly', () => {
      const features = recognizer.extractFeatures(testBase);
      
      expect(features).toHaveProperty('wallDensity');
      expect(features).toHaveProperty('airlockCount');
      expect(features).toHaveProperty('hasHoneycombing');
      expect(features).toHaveProperty('turretCoverage');
      
      // Specific assertions based on testBase
      expect(features.wallCount).toBe(8);
      expect(features.doorCount).toBe(2);
      expect(features.turretCount).toBe(2);
      expect(features.airlockCount).toBe(1); // Only one valid airlock (door with walls on both sides)
    });
    
    it('should handle empty base', () => {
      const features = recognizer.extractFeatures({
        walls: [],
        doors: [],
        turrets: []
      });
      
      expect(features.wallDensity).toBe(0);
      expect(features.airlockCount).toBe(0);
      expect(features.turretCoverage).toBe(0);
    });
  });
  
  describe('similarity calculation', () => {
    it('should calculate similarity between features', () => {
      const features1 = { a: 1, b: 0.5, c: true };
      const features2 = { a: 0.8, b: 0.6, c: true };
      
      const similarity = recognizer.calculateSimilarity(features1, features2);
      
      // Expected similarity calculation:
      // a: 1 - |1-0.8| = 0.8
      // b: 1 - |0.5-0.6| = 0.9
      // c: 1 (boolean match)
      // Average: (0.8 + 0.9 + 1) / 3 ≈ 0.9
      expect(similarity).toBeCloseTo(0.9, 1);
    });
    
    it('should handle missing features', () => {
      const features1 = { a: 1, b: 0.5 };
      const features2 = { a: 0.8, c: true };
      
      const similarity = recognizer.calculateSimilarity(features1, features2);
      
      // Only feature 'a' is common
      // a: 1 - |1-0.8| = 0.8
      // Average: 0.8 / 1 = 0.8
      expect(similarity).toBeCloseTo(0.8, 1);
    });
  });
  
  describe('pattern management', () => {
    it('should add a new pattern', () => {
      const newPattern = {
        name: 'Test Pattern',
        description: 'Test description',
        features: {
          wallDensity: 0.7,
          airlockCount: 1,
          hasHoneycombing: false,
          turretCoverage: 0.6
        },
        weight: 0.8
      };
      
      recognizer.addPattern('test', newPattern);
      expect(recognizer.knownPatterns.has('test')).toBe(true);
      
      const pattern = recognizer.getPattern('test');
      expect(pattern).toEqual(newPattern);
    });
    
    it('should remove a pattern', () => {
      recognizer.removePattern('honeycomb');
      expect(recognizer.knownPatterns.has('honeycomb')).toBe(false);
      expect(() => recognizer.getPattern('honeycomb')).toThrow();
    });
    
    it('should update a pattern', () => {
      const updatedPattern = {
        ...testPatterns.honeycomb,
        description: 'Updated description'
      };
      
      recognizer.updatePattern('honeycomb', updatedPattern);
      const pattern = recognizer.getPattern('honeycomb');
      
      expect(pattern.description).toBe('Updated description');
    });
  });
  
  describe('serialization', () => {
    it('should serialize to JSON', () => {
      const json = recognizer.toJSON();
      
      expect(json).toHaveProperty('config');
      expect(json).toHaveProperty('patterns');
      expect(Object.keys(json.patterns).length).toBe(2);
      expect(json.patterns.honeycomb).toBeDefined();
    });
    
    it('should deserialize from JSON', () => {
      const json = recognizer.toJSON();
      const newRecognizer = BasePatternRecognizer.fromJSON(json);
      
      expect(newRecognizer.config.minSimilarity).toBe(0.6);
      expect(newRecognizer.knownPatterns.size).toBe(2);
      expect(newRecognizer.getPattern('honeycomb')).toBeDefined();
    });
  });
  
  describe('pattern matching', () => {
    it('should find the best matching pattern', () => {
      const baseFeatures = recognizer.extractFeatures(testBase);
      const bestMatch = recognizer.findBestMatchingPattern(baseFeatures);
      
      expect(bestMatch).toBeDefined();
      expect(bestMatch).toHaveProperty('name');
      expect(bestMatch).toHaveProperty('similarity');
      expect(bestMatch.similarity).toBeGreaterThanOrEqual(recognizer.config.minSimilarity);
    });
    
    it('should return null when no patterns match', () => {
      recognizer = new BasePatternRecognizer({
        minSimilarity: 1.1, // Impossible threshold
        knownPatterns: testPatterns
      });
      
      const baseFeatures = recognizer.extractFeatures(testBase);
      const bestMatch = recognizer.findBestMatchingPattern(baseFeatures);
      
      expect(bestMatch).toBeNull();
    });
  });
  
  describe('pattern scoring', () => {
    it('should calculate pattern scores correctly', () => {
      const baseFeatures = recognizer.extractFeatures(testBase);
      const honeycombFeatures = testPatterns.honeycomb.features;
      
      const score = recognizer.calculatePatternScore(
        baseFeatures,
        honeycombFeatures,
        'honeycomb'
      );
      
      expect(score).toHaveProperty('similarity');
      expect(score).toHaveProperty('features');
      expect(score.features).toHaveProperty('wallDensity');
      expect(score.features).toHaveProperty('airlockCount');
      expect(score.features).toHaveProperty('hasHoneycombing');
      expect(score.features).toHaveProperty('turretCoverage');
      
      // Similarity should be between minSimilarity and 1.0
      expect(score.similarity).toBeGreaterThanOrEqual(recognizer.config.minSimilarity);
      expect(score.similarity).toBeLessThanOrEqual(1.0);
    });
    
    it('should apply pattern weights to similarity', () => {
      // Create a custom pattern with low weight
      const lowWeightPattern = {
        name: 'Low Weight',
        description: 'Pattern with low weight',
        features: {
          wallDensity: 0.9,
          airlockCount: 2,
          hasHoneycombing: true,
          turretCoverage: 0.8
        },
        weight: 0.1 // Very low weight
      };
      
      recognizer.addPattern('lowWeight', lowWeightPattern);
      
      const baseFeatures = recognizer.extractFeatures(testBase);
      const score = recognizer.calculatePatternScore(
        baseFeatures,
        lowWeightPattern.features,
        'lowWeight'
      );
      
      // The final score should be reduced by the pattern weight
      const baseSimilarity = recognizer.calculateSimilarity(
        baseFeatures,
        lowWeightPattern.features
      );
      
      expect(score.similarity).toBeLessThan(baseSimilarity);
      expect(score.similarity).toBeCloseTo(baseSimilarity * 0.1, 2);
    });
  });
});
