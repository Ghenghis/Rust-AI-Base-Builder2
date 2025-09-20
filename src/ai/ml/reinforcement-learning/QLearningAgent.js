/**
 * Q-Learning Agent for Rust Base Building Decision Optimization
 * Version 3: Improved with reduced nesting, better argument handling, and enhanced type safety
 */

// Configuration constants with type information
const DEFAULT_CONFIG = Object.freeze({
    learningRate: 0.1,
    discountFactor: 0.95,
    explorationRate: 1.0,
    explorationDecay: 0.995,
    minExploration: 0.01,
    stateSize: 64,      // 8x8 grid representation
    actionSize: 100,    // Maximum number of possible actions
    gridSize: 8,        // 8x8 grid
    batchSize: 32,      // Batch size for experience replay
    memorySize: 10000,  // Maximum experience replay memory size
    targetUpdateFreq: 100,
    learningStarts: 1000,
    trainFreq: 4,
    saveFreq: 1000,
    loadModel: false,
    modelPath: './models/q_agent'
});

// Action types as frozen object for immutability
const ActionType = Object.freeze({
    PLACE: 'place',
    FINISH: 'finish',
    SKIP: 'skip'
});

// Type definitions for better code documentation
/**
 * @typedef {Object} Action
 * @property {string} type - Type of action (place, finish, skip)
 * @property {string} [building] - Building type for place actions
 * @property {number} [x] - X coordinate for place actions
 * @property {number} [z] - Z coordinate for place actions
 * @property {number} id - Unique action identifier
 */

/**
 * @typedef {Object} Experience
 * @property {number[]} state - State features
 * @property {number} action - Action index
 * @property {number} reward - Reward received
 * @property {number[]} nextState - Next state features
 * @property {boolean} done - Whether episode is done
 */

/**
 * @typedef {Object} GameState
 * @property {Array<Array<string|null>>} grid - 2D grid of building types
 * @property {Object} [player] - Player information
 * @property {Object} [time] - Game time information
 */

/**
 * Q-Learning Agent with improved structure, type safety, and error handling
 */
export class QLearningAgentV3 {
    /**
     * Create a new Q-Learning agent
     * @param {Partial<typeof DEFAULT_CONFIG>} options - Configuration options
     */
    constructor(options = {}) {
        this.config = { ...DEFAULT_CONFIG, ...options };
        this.initializeState();
        this.initializeActionSpace();
        this.initializeBuildingTypes();
        this.initializeMemory();
        this.initializeNetworks();
        this.loadModelIfRequested();
    }

    //#region Initialization
    initializeState() {
        this.qTable = new Map();
        this.episodeCount = 0;
        this.totalReward = 0;
        this.rewardHistory = [];
        this.lossHistory = [];
        this.currentEpisode = this.createNewEpisode();
        this.stepCount = 0;
    }

    initializeActionSpace() {
        this.actions = [];
        this.initializePlacementActions();
        this.initializeSpecialActions();
        this.actions = this.actions.slice(0, this.config.actionSize);
    }

    initializePlacementActions() {
        for (let buildingIndex = 0; buildingIndex < this.buildingTypes.length; buildingIndex++) {
            for (let x = 0; x < this.config.gridSize; x++) {
                for (let z = 0; z < this.config.gridSize; z++) {
                    this.actions.push(this.createPlacementAction(buildingIndex, x, z));
                }
            }
        }
    }

    initializeSpecialActions() {
        this.actions.push(this.createAction(ActionType.FINISH));
        this.actions.push(this.createAction(ActionType.SKIP));
    }

    initializeBuildingTypes() {
        this.buildingTypes = [
            'foundation', 'wall', 'door', 'window', 'roof', 'stairs',
            'furnace', 'workbench', 'storage', 'bed', 'turret', 'trap', 'gate'
        ];
    }

    initializeNetworks() {
        this.targetQTable = new Map();
        this.updateTargetNetwork();
    }

    async loadModelIfRequested() {
        if (this.config.loadModel) {
            try {
                await this.loadModel();
            } catch (error) {
                console.error('Failed to load model:', error);
            }
        }
    }
    //#endregion

    //#region Action Management
    /**
     * Create a placement action
     * @param {number} buildingIndex - Index of building type
     * @param {number} x - X coordinate
     * @param {number} z - Z coordinate
     * @returns {Action} New placement action
     */
    createPlacementAction(buildingIndex, x, z) {
        return {
            type: ActionType.PLACE,
            building: this.buildingTypes[buildingIndex],
            x,
            z,
            id: this.actions.length
        };
    }

    /**
     * Create a special action (finish/skip)
     * @param {string} type - Action type (finish/skip)
     * @returns {Action} New special action
     */
    createAction(type) {
        return { type, id: this.actions.length };
    }
    //#endregion

    //#region State Management
    /**
     * Create a new episode
     * @param {GameState} [initialState] - Initial game state
     * @returns {Object} New episode object
     */
    createNewEpisode(initialState = null) {
        return {
            states: initialState ? [this.stateToFeatures(initialState)] : [],
            actions: [],
            rewards: [],
            done: false
        };
    }

    /**
     * Start a new episode
     * @param {GameState} initialState - Initial game state
     * @returns {number} Selected action index
     */
    startEpisode(initialState) {
        this.currentEpisode = this.createNewEpisode(initialState);
        this.episodeCount++;
        return this.selectAction(initialState);
    }

    endEpisode() {
        if (!this.currentEpisode.done) {
            this.currentEpisode.done = true;
            this.updateExplorationRate();
        }
    }
    //#endregion

    //#region Q-Learning Core
    /**
     * Select an action using epsilon-greedy policy
     * @param {GameState} state - Current game state
     * @param {number[]} [validActionIndices] - Optional valid action indices
     * @returns {number} Selected action index
     */
    selectAction(state, validActionIndices = null) {
        const features = this.stateToFeatures(state);
        this.lastState = features;
        
        const action = Math.random() < this.config.explorationRate
            ? this.getRandomAction(validActionIndices)
            : this.getBestAction(features, validActionIndices);
            
        this.lastAction = action;
        return action;
    }

    /**
     * Update Q-values based on experience
     * @param {Object} experience - Experience configuration
     * @param {GameState} experience.state - Current state
     * @param {number} experience.action - Action index
     * @param {number} experience.reward - Reward received
     * @param {GameState} experience.nextState - Next state
     * @param {boolean} [experience.done=false] - Whether episode is done
     * @returns {number} Training loss
     */
    updateQValue(experience) {
        const { state, action, reward, nextState, done = false } = experience;
        
        this.remember({
            state: this.lastState,
            action: this.lastAction,
            reward,
            nextState: this.stateToFeatures(nextState),
            done
        });
        
        if (this.shouldTrain()) {
            return this.trainOnBatch();
        }
        
        this.stepCount++;
        return 0;
    }

    shouldTrain() {
        return this.stepCount > this.config.learningStarts && 
               this.stepCount % this.config.trainFreq === 0;
    }

    /**
     * Calculate target Q-value using target network
     * @param {number} reward - Immediate reward
     * @param {number[]} nextState - Next state features
     * @param {boolean} done - Whether episode is done
     * @returns {number} Target Q-value
     */
    calculateTargetQ(reward, nextState, done) {
        return done ? reward : reward + this.config.discountFactor * this.getMaxQValue(nextState);
    }
    //#endregion

    //#region Q-Table Operations
    /**
     * Get Q-value for state-action pair
     * @param {number[]} state - State features
     * @param {number} action - Action index
     * @returns {number} Q-value
     */
    getQValue(state, action) {
        const stateKey = this.featuresToStateKey(state);
        this.ensureStateInQTable(stateKey);
        return this.qTable.get(stateKey)[action];
    }

    /**
     * Set Q-value for state-action pair
     * @param {number[]} state - State features
     * @param {number} action - Action index
     * @param {number} value - New Q-value
     */
    setQValue(state, action, value) {
        const stateKey = this.featuresToStateKey(state);
        this.ensureStateInQTable(stateKey);
        this.qTable.get(stateKey)[action] = value;
    }

    ensureStateInQTable(stateKey) {
        if (!this.qTable.has(stateKey)) {
            this.qTable.set(stateKey, new Array(this.config.actionSize).fill(0));
        }
    }

    /**
     * Get maximum Q-value for a state
     * @param {number[]} features - State features
     * @returns {number} Maximum Q-value
     */
    getMaxQValue(features) {
        const stateKey = this.featuresToStateKey(features);
        this.ensureStateInQTable(stateKey);
        return Math.max(...this.qTable.get(stateKey));
    }
    //#endregion

    //#region Experience Replay
    /**
     * Store experience in replay memory
     * @param {Experience} experience - Experience to remember
     */
    remember(experience) {
        this.replayMemory.push(experience);
        if (this.replayMemory.length > this.config.memorySize) {
            this.replayMemory.shift();
        }
    }
    
    /**
     * Sample a batch of experiences from replay memory
     * @returns {Experience[]} Batch of experiences
     */
    sampleBatch() {
        return Array.from(
            { length: Math.min(this.config.batchSize, this.replayMemory.length) },
            () => this.replayMemory[Math.floor(Math.random() * this.replayMemory.length)]
        );
    }
    
    /**
     * Train on a batch of experiences
     * @returns {number} Average training loss
     */
    trainOnBatch() {
        if (this.replayMemory.length < this.config.batchSize) {
            return 0;
        }
        
        const batch = this.sampleBatch();
        let totalLoss = 0;
        
        for (const { state, action, reward, nextState, done } of batch) {
            const currentQ = this.getQValue(state, action);
            const targetQ = this.calculateTargetQ(reward, nextState, done);
            const newQ = currentQ + this.config.learningRate * (targetQ - currentQ);
            
            this.setQValue(state, action, newQ);
            totalLoss += Math.abs(targetQ - currentQ);
        }
        
        this.updateNetworksIfNeeded();
        this.saveModelIfNeeded();
        
        this.stepCount++;
        return totalLoss / batch.length;
    }
    
    updateNetworksIfNeeded() {
        if (this.stepCount % this.config.targetUpdateFreq === 0) {
            this.updateTargetNetwork();
        }
    }
    
    saveModelIfNeeded() {
        if (this.stepCount % this.config.saveFreq === 0) {
            this.saveModel().catch(console.error);
        }
    }
    
    /**
     * Update target network with current Q-network weights
     */
    updateTargetNetwork() {
        this.targetQTable = new Map(JSON.parse(JSON.stringify(Array.from(this.qTable.entries()))));
    }
    
    initializeMemory() {
        this.replayMemory = [];
    }
    //#endregion
    
    //#region Helper Methods
    /**
     * Get a random action
     * @param {number[]} [validActionIndices] - Optional valid action indices
     * @returns {number} Random action index
     */
    getRandomAction(validActionIndices = null) {
        const availableActions = validActionIndices || 
            Array.from({ length: this.config.actionSize }, (_, i) => i);
        return availableActions[Math.floor(Math.random() * availableActions.length)];
    }

    /**
     * Get best action for given state features
     * @param {number[]} features - State features
     * @param {number[]} [validActionIndices] - Optional valid action indices
     * @returns {number} Best action index
     */
    getBestAction(features, validActionIndices = null) {
        const availableActions = validActionIndices || 
            Array.from({ length: this.config.actionSize }, (_, i) => i);
            
        return availableActions.reduce((best, action) => {
            const qValue = this.getQValue(features, action);
            return qValue > best.value ? { action, value: qValue } : best;
        }, { action: availableActions[0], value: -Infinity }).action;
    }

    /**
     * Update exploration rate based on decay
     */
    updateExplorationRate() {
        this.config.explorationRate = Math.max(
            this.config.minExploration,
            this.config.explorationRate * this.config.explorationDecay
        );
    }

    /**
     * Convert game state to feature vector
     * @param {GameState} gameState - Game state to convert
     * @returns {number[]} Feature vector
     */
    stateToFeatures(gameState) {
        const features = new Array(this.config.stateSize).fill(0);
        
        if (!gameState?.grid) return features;
        
        // Add grid features
        for (let z = 0; z < this.config.gridSize; z++) {
            for (let x = 0; x < this.config.gridSize; x++) {
                const index = z * this.config.gridSize + x;
                if (index < this.config.stateSize) {
                    features[index] = this.encodeCellValue(gameState.grid[z]?.[x]);
                }
            }
        }
        
        // Add additional state features if available
        this.addPlayerFeatures(features, gameState);
        this.addTimeFeatures(features, gameState);
        
        return features;
    }
    
    addPlayerFeatures(features, gameState) {
        if (!gameState.player) return;
        
        features.push(gameState.player.health / 100 || 0);
        
        if (gameState.player.position) {
            features.push(gameState.player.position.x / this.config.gridSize || 0);
            features.push(gameState.player.position.z / this.config.gridSize || 0);
        }
    }
    
    addTimeFeatures(features, gameState) {
        if (gameState.time?.hour != null) {
            features.push(gameState.time.hour / 24);
        }
    }

    /**
     * Encode cell value to numerical feature
     * @param {string|null} cellValue - Cell value to encode
     * @returns {number} Encoded value (0-1)
     */
    encodeCellValue(cellValue) {
        if (!cellValue) return 0;
        const buildingIndex = this.buildingTypes.indexOf(cellValue);
        return buildingIndex !== -1 ? (buildingIndex + 1) / this.buildingTypes.length : 0;
    }

    /**
     * Convert feature vector to state key for Q-table lookup
     * @param {number[]} features - Feature vector
     * @returns {string} State key
     */
    featuresToStateKey(features) {
        return features.map(f => Math.floor(f * 10)).join(',');
    }
    //#endregion

    //#region Model Persistence
    /**
     * Save model to storage
     * @returns {Promise<boolean>} Whether save was successful
     */
    async saveModel() {
        try {
            const modelData = this.toJSON();
            
            if (typeof window !== 'undefined') {
                // Browser environment
                localStorage.setItem('qLearningModel', JSON.stringify(modelData));
                return true;
            }
            
            // Node.js environment
            const fs = await import('fs').catch(() => null);
            if (!fs) return false;
            
            await fs.promises.mkdir(this.config.modelPath, { recursive: true });
            await fs.promises.writeFile(
                `${this.config.modelPath}/model.json`,
                JSON.stringify(modelData, null, 2)
            );
            
            return true;
        } catch (error) {
            console.error('Failed to save model:', error);
            return false;
        }
    }
    
    /**
     * Load model from storage
     * @returns {Promise<boolean>} Whether load was successful
     */
    async loadModel() {
        try {
            const modelData = await this.loadModelData();
            if (!modelData) return false;
            
            this.applyModelData(modelData);
            return true;
        } catch (error) {
            console.error('Failed to load model:', error);
            return false;
        }
    }
    
    async loadModelData() {
        if (typeof window !== 'undefined') {
            const savedModel = localStorage.getItem('qLearningModel');
            return savedModel ? JSON.parse(savedModel) : null;
        }
        
        const fs = await import('fs').catch(() => null);
        if (!fs) return null;
        
        const modelPath = `${this.config.modelPath}/model.json`;
        if (!fs.existsSync(modelPath)) return null;
        
        const fileContent = await fs.promises.readFile(modelPath, 'utf-8');
        return JSON.parse(fileContent);
    }
    
    applyModelData(modelData) {
        this.config = { ...this.config, ...modelData.config };
        this.qTable = new Map(modelData.qTable);
        this.episodeCount = modelData.episodeCount || 0;
        this.totalReward = modelData.totalReward || 0;
        this.rewardHistory = modelData.rewardHistory || [];
        this.lossHistory = modelData.lossHistory || [];
        this.updateTargetNetwork();
    }
    //#endregion

    //#region Serialization
    /**
     * Convert agent to JSON-serializable object
     * @returns {Object} Serialized agent
     */
    toJSON() {
        return {
            config: this.config,
            qTable: Array.from(this.qTable.entries()),
            episodeCount: this.episodeCount,
            totalReward: this.totalReward,
            rewardHistory: this.rewardHistory,
            lossHistory: this.lossHistory
        };
    }

    /**
     * Load agent from JSON-serialized object
     * @param {Object} json - Serialized agent
     * @returns {QLearningAgentV3} New agent instance
     */
    static fromJSON(json) {
        const agent = new QLearningAgentV3(json.config);
        agent.qTable = new Map(json.qTable);
        agent.episodeCount = json.episodeCount || 0;
        agent.totalReward = json.totalReward || 0;
        agent.rewardHistory = json.rewardHistory || [];
        agent.lossHistory = json.lossHistory || [];
        agent.updateTargetNetwork();
        return agent;
    }
    //#endregion
}

export default QLearningAgentV3;
