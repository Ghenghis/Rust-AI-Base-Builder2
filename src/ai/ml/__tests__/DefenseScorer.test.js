import DefenseScorer from '../defense/DefenseScorer.js';

describe('DefenseScorer', () => {
  let scorer;
  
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
      { x: 1, y: 0, z: 0, health: 500, type: 'wood' },
      { x: 0, y: 0, z: 1, health: 500, type: 'wood' }
    ],
    turrets: [
      { x: 0, y: 1, z: 0, health: 1000, type: 'auto', range: 20 },
      { x: 2, y: 1, z: 2, health: 1000, type: 'auto', range: 20 }
    ],
    traps: [
      { x: 1, y: 0, z: 1, type: 'landmine', damage: 100 }
    ],
    storage: [
      { x: 1, y: 0, z: 1, type: 'storage', health: 500, items: [{ type: 'stone', count: 1000 }] }
    ],
    tc: { x: 1, y: 0, z: 1, health: 1000 } // Tool Cupboard
  };
  
  beforeEach(() => {
    scorer = new DefenseScorer({
      weights: {
        wallStrength: 0.2,
        airlockQuality: 0.15,
        honeycombing: 0.15,
        turretCoverage: 0.2,
        trapEffectiveness: 0.1,
        chokePoints: 0.1,
        lootProtection: 0.1,
        tcProtection: 0.1
      },
      thresholds: {
        minWallHealth: 500,
        minTurretHealth: 500,
        minDoorHealth: 200,
        maxRaidCost: 10000
      }
    });
  });
  
  describe('initialization', () => {
    it('should initialize with default weights if none provided', () => {
      const defaultScorer = new DefenseScorer();
      expect(defaultScorer.weights.wallStrength).toBe(0.15);
      expect(defaultScorer.weights.turretCoverage).toBe(0.2);
    });
    
    it('should override default weights with provided values', () => {
      expect(scorer.weights.wallStrength).toBe(0.2);
      expect(scorer.weights.lootProtection).toBe(0.1);
    });
  });
  
  describe('base scoring', () => {
    it('should calculate overall defense score', () => {
      const score = scorer.scoreBaseDefense(testBase);
      
      expect(score).toHaveProperty('overallScore');
      expect(score).toHaveProperty('scores');
      expect(score).toHaveProperty('vulnerabilities');
      
      // Overall score should be between 0 and 100
      expect(score.overallScore).toBeGreaterThanOrEqual(0);
      expect(score.overallScore).toBeLessThanOrEqual(100);
      
      // Should have all score components
      expect(score.scores.wallStrength).toBeDefined();
      expect(score.scores.airlockQuality).toBeDefined();
      expect(score.scores.honeycombing).toBeDefined();
      expect(score.scores.turretCoverage).toBeDefined();
      expect(score.scores.trapEffectiveness).toBeDefined();
      expect(score.scores.chokePoints).toBeDefined();
      expect(score.scores.lootProtection).toBeDefined();
      expect(score.scores.tcProtection).toBeDefined();
    });
    
    it('should identify vulnerabilities', () => {
      const weakBase = {
        walls: [{ x: 0, y: 0, z: 0, health: 100, type: 'wood' }],
        doors: [],
        turrets: [],
        traps: [],
        storage: [],
        tc: { x: 0, y: 0, z: 0, health: 100 }
      };
      
      const score = scorer.scoreBaseDefense(weakBase);
      
      // Should have identified vulnerabilities
      expect(score.vulnerabilities.length).toBeGreaterThan(0);
      
      // Check for specific vulnerability types
      const vulnerabilityTypes = score.vulnerabilities.map(v => v.type);
      expect(vulnerabilityTypes).toContain('WALL_STRENGTH');
      expect(vulnerabilityTypes).toContain('TURRET_COVERAGE');
    });
  });
  
  describe('raid cost estimation', () => {
    it('should estimate raid cost for different materials', () => {
      const wallCost = scorer.estimateRaidCost('wall', 'stone');
      const doorCost = scorer.estimateRaidCost('door', 'metal');
      
      expect(wallCost).toBeGreaterThan(0);
      expect(doorCost).toBeGreaterThan(0);
      expect(doorCost).toBeGreaterThan(wallCost); // Metal should be stronger than stone
    });
    
    it('should return default cost for unknown types', () => {
      const unknownCost = scorer.estimateRaidCost('unknown', 'unknown');
      expect(unknownCost).toBeGreaterThan(0);
    });
  });
  
  describe('wall strength analysis', () => {
    it('should calculate wall strength score', () => {
      const walls = [
        { health: 1000, type: 'stone' },
        { health: 500, type: 'wood' },
        { health: 200, type: 'wood' } // Weak wall
      ];
      
      const score = scorer.analyzeWallStrength(walls);
      
      expect(score).toHaveProperty('score');
      expect(score).toHaveProperty('weakestPoints');
      
      // Should have identified weak walls
      expect(score.weakestPoints.length).toBe(1);
      expect(score.weakestPoints[0].health).toBe(200);
    });
  });
  
  describe('turret coverage analysis', () => {
    it('should calculate turret coverage', () => {
      const turrets = [
        { x: 0, y: 0, z: 0, range: 20, health: 1000 },
        { x: 10, y: 0, z: 10, range: 20, health: 1000 }
      ];
      
      const baseArea = { minX: 0, maxX: 20, minZ: 0, maxZ: 20 };
      const coverage = scorer.analyzeTurretCoverage(turrets, baseArea);
      
      expect(coverage).toHaveProperty('coverageScore');
      expect(coverage).toHaveProperty('coverageMap');
      
      // Should have good coverage with two turrets
      expect(coverage.coverageScore).toBeGreaterThan(70);
    });
  });
  
  describe('airlock analysis', () => {
    it('should evaluate airlock quality', () => {
      const doors = [
        { x: 1, y: 0, z: 0, type: 'metal' },
        { x: 2, y: 0, z: 0, type: 'metal' }
      ];
      
      const walls = [
        { x: 1, y: 0, z: 0, type: 'stone' },
        { x: 2, y: 0, z: 0, type: 'stone' },
        { x: 1, y: 0, z: 1, type: 'stone' },
        { x: 2, y: 0, z: 1, type: 'stone' }
      ];
      
      const quality = scorer.evaluateAirlockQuality(doors, walls);
      
      expect(quality).toHaveProperty('score');
      expect(quality).toHaveProperty('airlocks');
      
      // Should have found at least one airlock
      expect(quality.airlocks.length).toBeGreaterThan(0);
    });
  });
  
  describe('trap effectiveness', () => {
    it('should evaluate trap placement', () => {
      const traps = [
        { x: 1, y: 0, z: 1, type: 'landmine', damage: 100 },
        { x: 2, y: 0, z: 2, type: 'beartrap', damage: 50 }
      ];
      
      const doors = [{ x: 1, y: 0, z: 0 }];
      const effectiveness = scorer.evaluateTrapEffectiveness(traps, doors);
      
      expect(effectiveness).toHaveProperty('score');
      expect(effectiveness).toHaveProperty('effectiveTraps');
      expect(effectiveness).toHaveProperty('ineffectiveTraps');
      
      // Should have at least one effective trap near the door
      expect(effectiveness.effectiveTraps.length).toBeGreaterThan(0);
    });
  });
  
  describe('choke point analysis', () => {
    it('should identify choke points', () => {
      const walls = [
        // Create a corridor
        { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 2 },
        { x: 2, y: 0, z: 0 }, { x: 2, y: 0, z: 1 }, { x: 2, y: 0, z: 2 },
        // Narrow passage
        { x: 0, y: 0, z: 3 }, { x: 2, y: 0, z: 3 },
        { x: 0, y: 0, z: 4 }, { x: 1, y: 0, z: 4 }, { x: 2, y: 0, z: 4 }
      ];
      
      const chokePoints = scorer.identifyChokePoints(walls);
      
      // Should find the narrow passage as a choke point
      expect(chokePoints.length).toBe(1);
      expect(chokePoints[0].x).toBe(1);
      expect(chokePoints[0].z).toBe(3);
    });
  });
  
  describe('loot protection', () => {
    it('should evaluate loot protection', () => {
      const storage = [
        { x: 1, y: 0, z: 1, type: 'storage', health: 500 },
        { x: 2, y: 0, z: 2, type: 'box', health: 200 }
      ];
      
      const walls = [
        { x: 1, y: 0, z: 1, type: 'stone' },
        { x: 2, y: 0, z: 2, type: 'wood' }
      ];
      
      const protection = scorer.evaluateLootProtection(storage, walls);
      
      expect(protection).toHaveProperty('score');
      expect(protection).toHaveProperty('protectedItems');
      expect(protection).toHaveProperty('unprotectedItems');
      
      // First storage should be better protected (stone vs wood)
      expect(protection.protectedItems.length).toBe(1);
      expect(protection.protectedItems[0].x).toBe(1);
    });
  });
  
  describe('tool cupboard protection', () => {
    it('should evaluate TC protection', () => {
      const tc = { x: 1, y: 0, z: 1, health: 1000 };
      const walls = [
        { x: 1, y: 0, z: 1, type: 'stone' },
        { x: 1, y: 0, z: 0, type: 'stone' },
        { x: 0, y: 0, z: 1, type: 'stone' },
        { x: 2, y: 0, z: 1, type: 'stone' },
        { x: 1, y: 0, z: 2, type: 'stone' }
      ];
      
      const protection = scorer.evaluateTCProtection(tc, walls);
      
      expect(protection).toHaveProperty('score');
      expect(protection).toHaveProperty('protectionLevel');
      
      // TC should be well protected
      expect(protection.protectionLevel).toBe('HIGH');
    });
  });
  
  describe('serialization', () => {
    it('should serialize and deserialize scorer state', () => {
      // Score a base first to populate internal state
      scorer.scoreBaseDefense(testBase);
      
      // Serialize
      const state = scorer.toJSON();
      
      // Create new scorer from state
      const newScorer = DefenseScorer.fromJSON(state);
      
      // Should have same configuration
      expect(newScorer.weights).toEqual(scorer.weights);
      expect(newScorer.thresholds).toEqual(scorer.thresholds);
    });
  });
});
