import MLDataCollectorV2 from '../training/MLDataCollectorV2.js';

describe('MLDataCollectorV2', () => {
  let collector;
  const mockStorage = {
    setItem: jest.fn(),
    getItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn()
  };

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create a new collector instance with mock storage
    collector = new MLDataCollectorV2({
      storage: mockStorage,
      maxBufferSize: 5,
      autoSave: false
    });
  });

  describe('initialization', () => {
    it('should initialize with default configuration', () => {
      const defaultCollector = new MLDataCollectorV2();
      expect(defaultCollector.config.maxBufferSize).toBe(1000);
      expect(defaultCollector.config.autoSave).toBe(true);
    });

    it('should override default configuration', () => {
      expect(collector.config.maxBufferSize).toBe(5);
      expect(collector.config.autoSave).toBe(false);
    });
  });

  describe('data collection', () => {
    it('should collect and buffer data samples', () => {
      const sample = { type: 'test', data: 'test data' };
      collector.collect('test', sample);
      
      expect(collector.dataBuffer).toHaveLength(1);
      expect(collector.dataBuffer[0].type).toBe('test');
      expect(collector.dataBuffer[0].data).toBe('test data');
    });

    it('should trigger auto-save when buffer is full', () => {
      // Enable auto-save for this test
      collector.config.autoSave = true;
      collector.saveCollectedData = jest.fn();
      
      // Fill the buffer
      for (let i = 0; i < 5; i++) {
        collector.collect('test', { value: i });
      }
      
      // Should have called saveCollectedData
      expect(collector.saveCollectedData).toHaveBeenCalled();
    });
  });

  describe('data saving', () => {
    it('should save data to storage', async () => {
      // Add test data
      collector.dataBuffer = [{ id: 1 }, { id: 2 }];
      
      // Mock storage response
      mockStorage.getItem.mockResolvedValue(JSON.stringify([{ id: 0 }]));
      
      await collector.saveCollectedData();
      
      // Should have called setItem with combined data
      expect(mockStorage.setItem).toHaveBeenCalledWith(
        'ml_training_data',
        JSON.stringify([{ id: 0 }, { id: 1 }, { id: 2 }])
      );
      
      // Should have cleared the buffer
      expect(collector.dataBuffer).toHaveLength(0);
    });

    it('should handle empty storage', async () => {
      // Mock empty storage
      mockStorage.getItem.mockResolvedValue(null);
      
      // Add test data
      collector.dataBuffer = [{ id: 1 }];
      
      await collector.saveCollectedData();
      
      // Should have called setItem with just the new data
      expect(mockStorage.setItem).toHaveBeenCalledWith(
        'ml_training_data',
        JSON.stringify([{ id: 1 }])
      );
    });
  });

  describe('data loading', () => {
    it('should load data from storage', async () => {
      const testData = [{ id: 1 }, { id: 2 }];
      mockStorage.getItem.mockResolvedValue(JSON.stringify(testData));
      
      const data = await collector.loadTrainingData();
      
      expect(data).toEqual(testData);
      expect(mockStorage.getItem).toHaveBeenCalledWith('ml_training_data');
    });

    it('should return empty array when no data exists', async () => {
      mockStorage.getItem.mockResolvedValue(null);
      
      const data = await collector.loadTrainingData();
      
      expect(data).toEqual([]);
    });
  });

  describe('event handling', () => {
    it('should register and trigger event listeners', () => {
      const callback = jest.fn();
      
      // Register event listener
      collector.on('testEvent', callback);
      
      // Trigger event
      collector.emit('testEvent', { data: 'test' });
      
      // Callback should have been called
      expect(callback).toHaveBeenCalledWith({ data: 'test' });
    });

    it('should handle multiple event listeners', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();
      
      collector.on('testEvent', callback1);
      collector.on('testEvent', callback2);
      
      collector.emit('testEvent', { data: 'test' });
      
      expect(callback1).toHaveBeenCalled();
      expect(callback2).toHaveBeenCalled();
    });
  });

  describe('data clearing', () => {
    it('should clear collected data', async () => {
      await collector.clearCollectedData();
      
      expect(mockStorage.removeItem).toHaveBeenCalledWith('ml_training_data');
      expect(collector.dataBuffer).toHaveLength(0);
    });
  });

  describe('error handling', () => {
    it('should handle storage errors gracefully', async () => {
      // Mock storage error
      mockStorage.setItem.mockRejectedValue(new Error('Storage error'));
      
      // Add test data
      collector.dataBuffer = [{ id: 1 }];
      
      // Should not throw
      await expect(collector.saveCollectedData()).resolves.not.toThrow();
    });
  });

  describe('metrics', () => {
    it('should track collection metrics', () => {
      // Collect some data
      collector.collect('test', { value: 1 });
      collector.collect('test', { value: 2 });
      
      const metrics = collector.getMetrics();
      
      expect(metrics.totalCollected).toBe(2);
      expect(metrics.lastCollectedAt).toBeDefined();
    });
  });

  describe('serialization', () => {
    it('should serialize and deserialize collector state', () => {
      // Add some data
      collector.collect('test', { id: 1 });
      
      // Serialize
      const state = collector.toJSON();
      
      // Create new collector from state
      const newCollector = MLDataCollectorV2.fromJSON(state);
      
      // Should have same data
      expect(newCollector.dataBuffer).toEqual(collector.dataBuffer);
      expect(newCollector.config).toEqual(collector.config);
    });
  });
});
