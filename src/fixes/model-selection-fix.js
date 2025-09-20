
// Enhanced Model Selection Fix
class ModelSelectionFix {
    constructor() {
        this.selectedModel = null;
        this.selectionTimeout = 5000;
    }
    
    async selectModel(modelName) {
        try {
            // Wait for UI to be fully loaded
            await this.waitForUIReady();
            
            // Clear any existing selections
            await this.clearSelections();
            
            // Find model button with multiple selectors
            const selectors = [
                `button[data-model="${modelName}"]`,
                `[data-testid="model-${modelName}"]`,
                `.model-button[data-name="${modelName}"]`,
                `button:contains("${modelName}")`
            ];
            
            let element = null;
            for (const selector of selectors) {
                element = document.querySelector(selector);
                if (element) break;
            }
            
            if (!element) {
                throw new Error(`Model button not found: ${modelName}`);
            }
            
            // Ensure element is visible and clickable
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            await this.sleep(200);
            
            // Click with retry logic
            let clicked = false;
            for (let i = 0; i < 3; i++) {
                try {
                    element.click();
                    clicked = true;
                    break;
                } catch (e) {
                    await this.sleep(100);
                }
            }
            
            if (!clicked) {
                throw new Error(`Failed to click model: ${modelName}`);
            }
            
            // Verify selection
            await this.sleep(300);
            const isSelected = await this.verifySelection(modelName);
            
            if (isSelected) {
                this.selectedModel = modelName;
                console.log(`✓ Model selected: ${modelName}`);
                return true;
            } else {
                throw new Error(`Model selection verification failed: ${modelName}`);
            }
            
        } catch (error) {
            console.error(`Model selection failed: ${error.message}`);
            return false;
        }
    }
    
    async waitForUIReady() {
        return new Promise((resolve) => {
            const checkReady = () => {
                if (document.readyState === 'complete' && 
                    document.querySelector('.model-selection-container')) {
                    resolve();
                } else {
                    setTimeout(checkReady, 100);
                }
            };
            checkReady();
        });
    }
    
    async clearSelections() {
        const selected = document.querySelectorAll('.model-button.selected');
        selected.forEach(btn => btn.classList.remove('selected'));
    }
    
    async verifySelection(modelName) {
        const element = document.querySelector(`button[data-model="${modelName}"].selected`) ||
                      document.querySelector(`[data-testid="model-${modelName}"].selected`);
        return element !== null;
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Export for use in tests
window.ModelSelectionFix = ModelSelectionFix;
