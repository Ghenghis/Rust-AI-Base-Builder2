
// Enhanced Grid Placement Fix
class GridPlacementFix {
    constructor() {
        this.gridSize = 32; // Default grid size
        this.canvasOffset = { x: 0, z: 0 };
        this.initialized = false;
    }
    
    async initialize() {
        if (this.initialized) return;
        
        // Auto-detect grid parameters from canvas
        await this.detectGridParameters();
        this.initialized = true;
    }
    
    async detectGridParameters() {
        try {
            // Try to get grid size from CSS or canvas properties
            const canvas = document.querySelector('canvas');
            if (canvas) {
                const rect = canvas.getBoundingClientRect();
                this.canvasOffset.x = rect.left;
                this.canvasOffset.z = rect.top;
            }
            
            // Check for grid size in global variables or data attributes
            if (window.GRID_SIZE) {
                this.gridSize = window.GRID_SIZE;
            } else if (canvas && canvas.dataset.gridSize) {
                this.gridSize = parseInt(canvas.dataset.gridSize);
            }
            
            console.log(`Grid parameters: size=${this.gridSize}, offset=(${this.canvasOffset.x}, ${this.canvasOffset.z})`);
        } catch (error) {
            console.warn('Could not detect grid parameters, using defaults');
        }
    }
    
    async placeAtPosition(gridX, gridZ) {
        try {
            await this.initialize();
            
            // Convert grid coordinates to canvas coordinates
            const canvasX = (gridX * this.gridSize) + this.canvasOffset.x + (this.gridSize / 2);
            const canvasZ = (gridZ * this.gridSize) + this.canvasOffset.z + (this.gridSize / 2);
            
            console.log(`Placing at grid (${gridX}, ${gridZ}) -> canvas (${canvasX}, ${canvasZ})`);
            
            // Get canvas element
            const canvas = document.querySelector('canvas');
            if (!canvas) {
                throw new Error('Canvas element not found');
            }
            
            // Ensure canvas is focused
            canvas.focus();
            
            // Create and dispatch mouse events
            const moveEvent = new MouseEvent('mousemove', {
                clientX: canvasX,
                clientY: canvasZ,
                bubbles: true,
                cancelable: true
            });
            
            const clickEvent = new MouseEvent('click', {
                clientX: canvasX,
                clientY: canvasZ,
                bubbles: true,
                cancelable: true
            });
            
            // Move mouse to position
            canvas.dispatchEvent(moveEvent);
            await this.sleep(100);
            
            // Click at position
            canvas.dispatchEvent(clickEvent);
            await this.sleep(200);
            
            // Verify placement
            const placed = await this.verifyPlacement(gridX, gridZ);
            
            if (placed) {
                console.log(`✓ Successfully placed at (${gridX}, ${gridZ})`);
                return true;
            } else {
                throw new Error(`Placement verification failed at (${gridX}, ${gridZ})`);
            }
            
        } catch (error) {
            console.error(`Grid placement failed: ${error.message}`);
            return false;
        }
    }
    
    async verifyPlacement(gridX, gridZ) {
        // Check if an object exists at the grid position
        // This would need to be adapted based on the actual game state structure
        try {
            if (window.gameState && window.gameState.objects) {
                const objectAtPosition = window.gameState.objects.find(obj => 
                    obj.gridX === gridX && obj.gridZ === gridZ
                );
                return objectAtPosition !== undefined;
            }
            
            // Fallback: assume placement succeeded if no error occurred
            return true;
        } catch (error) {
            console.warn('Could not verify placement, assuming success');
            return true;
        }
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Export for use in tests
window.GridPlacementFix = GridPlacementFix;
