
// Enhanced Building Sequence Fix
class BuildingSequenceFix {
    constructor() {
        this.buildQueue = [];
        this.isBuilding = false;
        this.buildDelay = 500; // ms between placements
    }
    
    async buildSequence(sequence) {
        if (this.isBuilding) {
            console.warn('Building sequence already in progress');
            return false;
        }
        
        this.isBuilding = true;
        this.buildQueue = [...sequence];
        
        try {
            console.log(`Starting build sequence: ${sequence.length} items`);
            
            for (let i = 0; i < sequence.length; i++) {
                const item = sequence[i];
                console.log(`Building item ${i + 1}/${sequence.length}: ${item.type} at (${item.x}, ${item.z})`);
                
                // Select the model
                const modelSelected = await this.selectModel(item.type);
                if (!modelSelected) {
                    throw new Error(`Failed to select model: ${item.type}`);
                }
                
                // Wait for model to be ready
                await this.sleep(200);
                
                // Place at position
                const placed = await this.placeAtPosition(item.x, item.z);
                if (!placed) {
                    throw new Error(`Failed to place ${item.type} at (${item.x}, ${item.z})`);
                }
                
                // Wait before next placement
                await this.sleep(this.buildDelay);
            }
            
            console.log('✓ Build sequence completed successfully');
            return true;
            
        } catch (error) {
            console.error(`Build sequence failed: ${error.message}`);
            return false;
        } finally {
            this.isBuilding = false;
            this.buildQueue = [];
        }
    }
    
    async selectModel(modelType) {
        if (window.ModelSelectionFix) {
            const selector = new window.ModelSelectionFix();
            return await selector.selectModel(modelType);
        } else {
            console.error('ModelSelectionFix not available');
            return false;
        }
    }
    
    async placeAtPosition(x, z) {
        if (window.GridPlacementFix) {
            const placer = new window.GridPlacementFix();
            return await placer.placeAtPosition(x, z);
        } else {
            console.error('GridPlacementFix not available');
            return false;
        }
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Export for use in tests
window.BuildingSequenceFix = BuildingSequenceFix;
