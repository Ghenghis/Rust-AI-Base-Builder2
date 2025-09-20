# ML Developer Guide - Rust Base Builder AI

## Overview
This guide covers the ML integration layer, API surfaces, event contracts, and best practices for the Rust Base Builder AI system.

## Architecture

### Core Components
- **MLIntegrationV2**: Main coordination layer
- **QLearningAgentV3**: Reinforcement learning agent
- **BasePatternRecognizer**: Pattern matching system
- **DefenseScorer**: Defense analysis engine
- **MLDataCollectorV2**: Event handling and telemetry

### Component Relationships
```
MLIntegrationV2
├── QLearningAgentV3 (action selection)
├── BasePatternRecognizer (pattern analysis)
├── DefenseScorer (defense scoring)
└── MLDataCollectorV2 (event handling)
```

## API Reference

### MLIntegrationV2 API

#### Constructor
```javascript
const ml = new MLIntegrationV2({
  agentOptions: { learningRate: 0.1 },
  patternOptions: { minSimilarity: 0.7 },
  defenseOptions: { weights: {...} },
  learningEnabled: true,
  metricsUpdateInterval: 60000
});
```

#### Core Methods

##### processState(gameState)
Analyzes game state and returns recommendations.

**Parameters:**
- `gameState` (Object): Current game state with baseLayout

**Returns:**
```javascript
{
  action: Object,           // Selected action
  patternAnalysis: Object,  // Pattern matching results
  defenseAnalysis: Object,  // Defense scoring results
  recommendations: Array,   // Prioritized recommendations
  metrics: Object          // Current metrics
}
```

##### learn(experience)
Updates the model with new experience.

**Parameters:**
```javascript
{
  state: Object,      // Previous state
  action: Object,     // Action taken
  reward: number,     // Reward received
  nextState: Object,  // Resulting state
  done: boolean       // Episode completion flag
}
```

**Returns:** `number` - Temporal difference error

### Event Contracts

#### MLDataCollectorV2 Events

##### 'stateProcessed'
Emitted when a game state is processed.
```javascript
collector.on('stateProcessed', (data) => {
  // data.state, data.analysis, data.timestamp
});
```

##### 'learningUpdate'
Emitted when learning occurs.
```javascript
collector.on('learningUpdate', (data) => {
  // data.reward, data.tdError, data.episode
});
```

##### 'performanceMetric'
Emitted for performance monitoring.
```javascript
collector.on('performanceMetric', (data) => {
  // data.method, data.duration, data.threshold
});
```

## Configuration

### Memory Optimization
Located in `src/ai/ml/config/memory-optimization.json`:
```json
{
  "maxExperienceBuffer": 5000,
  "batchProcessingSize": 16,
  "historyCleanupInterval": 30000,
  "memoryPressureThreshold": 0.8
}
```

### Performance Monitoring
Located in `src/ai/ml/config/performance-monitoring.json`:
```json
{
  "enableProfiling": true,
  "profileHotPaths": [
    "MLIntegrationV2.processState",
    "QLearningAgentV3.selectAction"
  ],
  "performanceThresholds": {
    "processState": 100,
    "selectAction": 50
  }
}
```

### Caching Configuration
Located in `src/ai/ml/config/caching-config.json`:
```json
{
  "enableCaching": true,
  "cacheStrategies": {
    "patternAnalysis": {
      "maxSize": 1000,
      "ttl": 300000,
      "strategy": "LRU"
    }
  }
}
```

## Best Practices

### Performance Optimization
1. **Batch Processing**: Process multiple states in batches
2. **Caching**: Cache expensive pattern analysis results
3. **Memory Management**: Regularly clean up experience buffers
4. **Profiling**: Monitor hot paths with performance thresholds

### Error Handling
1. **Circuit Breaker**: Automatic fallback on repeated failures
2. **Retry Logic**: Exponential backoff for transient errors
3. **Graceful Degradation**: Fallback to simpler algorithms
4. **Logging**: Comprehensive error logging with context

### Testing
1. **Unit Tests**: Test individual components in isolation
2. **Integration Tests**: Test component interactions
3. **Performance Tests**: Validate performance thresholds
4. **Coverage Gates**: Maintain 90% test coverage

## Development Workflow

### Local Development
```bash
# Run tests
cd src/ai/ml/__tests__
node run-tests.js

# Run with coverage
npx jest --config=jest.config.js --coverage

# Performance profiling
NODE_ENV=development npm run profile
```

### Docker Development
```bash
# Build test container
cd docker/ml-tests
docker-compose build

# Run tests in container
docker-compose up ml-tests

# View test reports
docker-compose exec ml-tests cat /app/test-reports/junit.xml
```

### CI/CD Integration
Tests run automatically on:
- Push to main/develop branches
- Pull requests affecting ML components
- Coverage gates enforce 90% threshold
- Performance regression detection

## Troubleshooting

### Common Issues

#### High Memory Usage
- Check experience buffer size
- Enable memory cleanup intervals
- Monitor garbage collection

#### Performance Degradation
- Profile hot paths
- Check cache hit rates
- Validate batch sizes

#### Test Failures
- Verify Node.js version compatibility
- Check Jest configuration
- Validate test data fixtures

### Debugging Tools
- Performance profiler in development mode
- Memory usage monitoring
- Event tracing with MLDataCollectorV2
- Circuit breaker status monitoring

## Migration Guide

### From V1 to V2
1. Update import statements to use V2 classes
2. Migrate configuration to new format
3. Update event handlers for new contracts
4. Run migration validation tests

### Configuration Migration
```javascript
// Old V1 format
const ml = new MLIntegration({ learning: true });

// New V2 format
const ml = new MLIntegrationV2({ 
  learningEnabled: true,
  metricsUpdateInterval: 60000 
});
```

## Support

### Documentation
- Technical Documentation: `docs/TECHNICAL_DOCUMENTATION.md`
- Architecture Guide: `docs/PHASE3_ARCHITECTURE_GUIDE.md`
- API Reference: This document

### Testing
- Test Suite: `src/ai/ml/__tests__/`
- Coverage Reports: Generated in `coverage/` directory
- Performance Benchmarks: Available in CI pipeline

### Monitoring
- Performance metrics logged every 5 minutes
- Error rates tracked with circuit breaker
- Memory usage monitored continuously
- Cache performance tracked per strategy
