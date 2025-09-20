import QLearningAgentV3 from '../reinforcement-learning/QLearningAgentV3.js';

describe('QLearningAgentV3', () => {
  let agent;
  const config = {
    learningRate: 0.1,
    discountFactor: 0.95,
    explorationRate: 0.1,
    minExploration: 0.01,
    explorationDecay: 0.995,
    batchSize: 32
  };

  beforeEach(() => {
    agent = new QLearningAgentV3(config);
  });

  describe('initialization', () => {
    it('should initialize with default configuration', () => {
      const defaultAgent = new QLearningAgentV3();
      expect(defaultAgent.config.learningRate).toBe(0.1);
      expect(defaultAgent.config.discountFactor).toBe(0.95);
      expect(defaultAgent.config.explorationRate).toBe(1.0);
      expect(defaultAgent.config.minExploration).toBe(0.01);
      expect(defaultAgent.config.explorationDecay).toBe(0.995);
    });

    it('should override default configuration', () => {
      expect(agent.config.learningRate).toBe(0.1);
      expect(agent.config.explorationRate).toBe(0.1);
    });
  });

  describe('state management', () => {
    it('should convert state to features', () => {
      const state = { x: 10, y: 20, hasWeapon: true };
      const features = agent.stateToFeatures(state);
      
      expect(features).toBeDefined();
      expect(features.x).toBe(10);
      expect(features.y).toBe(20);
      expect(features.hasWeapon).toBe(true);
    });

    it('should handle complex state objects', () => {
      const state = {
        position: { x: 5, y: 0, z: 5 },
        inventory: { wood: 100, stone: 50 },
        nearbyEnemies: 2
      };
      
      const features = agent.stateToFeatures(state);
      
      expect(features.position_x).toBe(5);
      expect(features.inventory_wood).toBe(100);
      expect(features.nearbyEnemies).toBe(2);
    });
  });

  describe('action selection', () => {
    it('should select random action during exploration', () => {
      agent.config.explorationRate = 1.0; // Always explore
      const state = { x: 0, y: 0 };
      
      const actions = [];
      for (let i = 0; i < 10; i++) {
        actions.push(agent.selectAction(state));
      }
      
      // Should have some variation in actions
      const uniqueActions = new Set(actions);
      expect(uniqueActions.size).toBeGreaterThan(1);
    });

    it('should select best action during exploitation', () => {
      agent.config.explorationRate = 0; // Never explore
      const state = { x: 0, y: 0 };
      
      // Pre-train the agent to prefer action 'right'
      for (let i = 0; i < 100; i++) {
        const nextState = { x: 1, y: 0 };
        agent.updateQValue(state, 'right', 1, nextState, false);
        agent.updateQValue(state, 'left', -1, nextState, false);
      }
      
      const action = agent.selectAction(state);
      expect(action).toBe('right');
    });
  });

  describe('Q-learning updates', () => {
    it('should update Q-values correctly', () => {
      const state = { x: 0, y: 0 };
      const action = 'up';
      const reward = 1;
      const nextState = { x: 0, y: 1 };
      
      const initialQValue = agent.getQValue(state, action);
      const tdError = agent.updateQValue(state, action, reward, nextState, false);
      const newQValue = agent.getQValue(state, action);
      
      expect(tdError).not.toBe(0);
      expect(newQValue).not.toBe(initialQValue);
      expect(newQValue).toBeGreaterThan(initialQValue);
    });

    it('should handle terminal states', () => {
      const state = { x: 0, y: 0 };
      const action = 'up';
      const reward = 10;
      
      const tdError = agent.updateQValue(state, action, reward, null, true);
      const qValue = agent.getQValue(state, action);
      
      expect(tdError).toBeCloseTo(9.9, 1); // 10 - 0.1 (learning rate)
      expect(qValue).toBeCloseTo(1.0, 1); // 0 + 0.1 * (10 - 0)
    });
  });

  describe('experience replay', () => {
    it('should store and sample experiences', () => {
      const experience = {
        state: { x: 0, y: 0 },
        action: 'up',
        reward: 1,
        nextState: { x: 0, y: 1 },
        done: false
      };
      
      agent.storeExperience(experience);
      const sample = agent.sampleExperience(1);
      
      expect(sample).toHaveLength(1);
      expect(sample[0].action).toBe('up');
      expect(sample[0].reward).toBe(1);
    });

    it('should train on experience batches', () => {
      // Add multiple experiences
      for (let i = 0; i < 10; i++) {
        agent.storeExperience({
          state: { x: i, y: 0 },
          action: i % 2 === 0 ? 'right' : 'left',
          reward: i % 2 === 0 ? 1 : -1,
          nextState: { x: i + 1, y: 0 },
          done: false
        });
      }
      
      const initialLoss = agent.trainOnBatch(5);
      const finalLoss = agent.trainOnBatch(5);
      
      expect(initialLoss).toBeDefined();
      expect(finalLoss).toBeDefined();
      // Loss should generally decrease, but we can't guarantee it
    });
  });

  describe('serialization', () => {
    it('should serialize and deserialize the agent', () => {
      // Train the agent a bit
      for (let i = 0; i < 10; i++) {
        const state = { x: i % 3, y: 0 };
        const action = i % 2 === 0 ? 'up' : 'down';
        agent.updateQValue(state, action, 1, { x: i % 3, y: 1 }, false);
      }
      
      const json = agent.toJSON();
      expect(json.qTable).toBeDefined();
      expect(json.config).toBeDefined();
      
      const newAgent = QLearningAgentV3.fromJSON(json);
      expect(newAgent.getQValue({ x: 0, y: 0 }, 'up')).toBe(
        agent.getQValue({ x: 0, y: 0 }, 'up')
      );
    });
  });
});
