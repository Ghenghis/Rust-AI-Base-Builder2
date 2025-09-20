"""
Rust Base Builder Interface - Real Grid System
Fixed coordinate mapping for actual placement
"""

from playwright.async_api import async_playwright
import asyncio
import logging
import json
from typing import Optional, Dict, Any, Tuple

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class RustBaseBuilderInterface:
    """Interface for Rust Base Builder with real grid coordinates"""
    
    # Real grid configuration
    GRID_SIZE = 50  # Pixels per grid cell
    CANVAS_WIDTH = 800
    CANVAS_HEIGHT = 600
    CANVAS_CENTER_X = 400
    CANVAS_CENTER_Y = 300
    
    def __init__(self):
        self.page = None
        self.browser = None
        self.context = None
        self.playwright = None
        self.current_state = {}
        
    async def connect(self, url: str = "http://localhost:5173", headless: bool = False) -> bool:
        """Connect to Rust Base Builder application"""
        try:
            logger.info("Starting browser connection...")
            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(headless=headless)
            self.context = await self.browser.new_context()
            self.page = await self.context.new_page()
            
            logger.info(f"Navigating to {url}")
            await self.page.goto(url)
            await self.page.wait_for_load_state("networkidle")
            
            # Wait for app to initialize
            await self.page.wait_for_selector('.object_list_main_container', timeout=10000)
            
            logger.info("✅ Connected successfully")
            return True
            
        except Exception as e:
            logger.error(f"Connection failed: {e}")
            return False
    
    async def ensure_edit_mode(self) -> bool:
        """Ensure edit mode is active"""
        try:
            # Check if already in edit mode
            edit_button = await self.page.query_selector('button:has-text("Edit")')
            if edit_button:
                await edit_button.click()
                await asyncio.sleep(1)
                logger.info("✅ Edit mode activated")
                return True
            
            # Try JavaScript activation
            result = await self.page.evaluate("""
                () => {
                    const buttons = Array.from(document.querySelectorAll('button'));
                    const editBtn = buttons.find(b => b.textContent?.toLowerCase().includes('edit'));
                    if (editBtn) {
                        editBtn.click();
                        return true;
                    }
                    return false;
                }
            """)
            
            if result:
                await asyncio.sleep(1)
                logger.info("✅ Edit mode activated via JavaScript")
                return True
                
            return False
            
        except Exception as e:
            logger.error(f"Edit mode activation failed: {e}")
            return False
    
    def grid_to_canvas(self, grid_x: int, grid_z: int) -> Tuple[int, int]:
        """Convert grid coordinates to canvas pixels"""
        canvas_x = self.CANVAS_CENTER_X + (grid_x * self.GRID_SIZE)
        canvas_y = self.CANVAS_CENTER_Y + (grid_z * self.GRID_SIZE)
        return canvas_x, canvas_y
    
    def canvas_to_grid(self, canvas_x: int, canvas_y: int) -> Tuple[int, int]:
        """Convert canvas pixels to grid coordinates"""
        grid_x = round((canvas_x - self.CANVAS_CENTER_X) / self.GRID_SIZE)
        grid_z = round((canvas_y - self.CANVAS_CENTER_Y) / self.GRID_SIZE)
        return grid_x, grid_z
    
    async def select_model(self, model_name: str) -> bool:
        """Select a model from the object list"""
        try:
            logger.info(f"Selecting model: {model_name}")
            
            # Wait for object list to be ready
            await self.page.wait_for_selector('.object_list_entity', timeout=5000)
            
            # Try multiple selection methods
            selectors = [
                f'button:has-text("{model_name}")',
                f'.object_list_entity:has-text("{model_name}")',
                f'[title*="{model_name}"]',
                f'button[data-model*="{model_name.lower()}"]'
            ]
            
            for selector in selectors:
                try:
                    element = await self.page.query_selector(selector)
                    if element:
                        await element.click()
                        await asyncio.sleep(0.5)
                        logger.info(f"✅ Model selected: {model_name}")
                        return True
                except:
                    continue
            
            # Fallback: JavaScript selection
            result = await self.page.evaluate(f"""
                (modelName) => {{
                    const elements = document.querySelectorAll('.object_list_entity, button');
                    for (const el of elements) {{
                        if (el.textContent && el.textContent.toLowerCase().includes(modelName.toLowerCase())) {{
                            el.click();
                            return true;
                        }}
                    }}
                    return false;
                }}
            """, model_name)
            
            if result:
                await asyncio.sleep(0.5)
                logger.info(f"✅ Model selected via JavaScript: {model_name}")
                return True
            
            logger.error(f"Could not select model: {model_name}")
            return False
            
        except Exception as e:
            logger.error(f"Model selection failed: {e}")
            return False
    
    async def place_at_grid_position(self, grid_x: int, grid_z: int) -> bool:
        """Place selected model at grid position"""
        try:
            canvas_x, canvas_y = self.grid_to_canvas(grid_x, grid_z)
            logger.info(f"Placing at grid ({grid_x}, {grid_z}) -> canvas ({canvas_x}, {canvas_y})")
            
            # Find canvas element
            canvas = await self.page.query_selector('canvas')
            if not canvas:
                logger.error("Canvas not found")
                return False
            
            # Get canvas bounding box
            box = await canvas.bounding_box()
            if not box:
                logger.error("Could not get canvas bounds")
                return False
            
            # Calculate absolute click position
            click_x = box['x'] + (canvas_x - (box['width'] / 2 - self.CANVAS_CENTER_X))
            click_y = box['y'] + (canvas_y - (box['height'] / 2 - self.CANVAS_CENTER_Y))
            
            # Click to place
            await self.page.mouse.click(click_x, click_y)
            await asyncio.sleep(1)
            
            logger.info(f"✅ Clicked at ({click_x:.0f}, {click_y:.0f})")
            return True
            
        except Exception as e:
            logger.error(f"Placement failed: {e}")
            return False
    
    async def place_foundation(self, x: int, z: int) -> bool:
        """Place a foundation at specified grid position"""
        foundation_names = [
            "stone foundation square (low)",
            "stone foundation",
            "foundation square",
            "foundation"
        ]
        
        for foundation in foundation_names:
            if await self.select_model(foundation):
                if await self.place_at_grid_position(x, z):
                    logger.info(f"✅ Foundation placed at ({x}, {z})")
                    return True
        
        logger.error(f"Could not place foundation at ({x}, {z})")
        return False
    
    async def place_wall(self, x: int, z: int, height: str = "low") -> bool:
        """Place a wall at specified grid position"""
        wall_names = [
            f"stone wall ({height})",
            f"stone wall",
            f"wall ({height})",
            "wall"
        ]
        
        for wall in wall_names:
            if await self.select_model(wall):
                if await self.place_at_grid_position(x, z):
                    logger.info(f"✅ Wall placed at ({x}, {z})")
                    return True
        
        logger.error(f"Could not place wall at ({x}, {z})")
        return False
    
    async def place_door(self, x: int, z: int) -> bool:
        """Place a door at specified grid position"""
        door_names = ["stone door", "door", "single door"]
        
        for door in door_names:
            if await self.select_model(door):
                if await self.place_at_grid_position(x, z):
                    logger.info(f"✅ Door placed at ({x}, {z})")
                    return True
        
        logger.error(f"Could not place door at ({x}, {z})")
        return False
    
    async def get_build_cost(self) -> Dict[str, int]:
        """Get current build cost"""
        try:
            cost = await self.page.evaluate("""
                () => {
                    const costElements = document.querySelectorAll('.build_cost_content_amount');
                    const costs = {};
                    costElements.forEach(el => {
                        const label = el.previousElementSibling?.textContent || 'unknown';
                        const value = parseInt(el.textContent) || 0;
                        if (label && label !== 'unknown') {
                            costs[label.toLowerCase()] = value;
                        }
                    });
                    return costs;
                }
            """)
            
            logger.info(f"Build cost: {cost}")
            return cost
            
        except Exception as e:
            logger.error(f"Could not get build cost: {e}")
            return {}
    
    async def get_current_state(self) -> Dict[str, Any]:
        """Get current application state"""
        try:
            state = await self.page.evaluate("""
                () => {
                    return {
                        url: window.location.href,
                        title: document.title,
                        hasCanvas: !!document.querySelector('canvas'),
                        hasObjectList: !!document.querySelector('.object_list_main_container'),
                        editModeActive: !!document.querySelector('button.active:has-text("Edit")')
                    };
                }
            """)
            
            self.current_state = state
            return state
            
        except Exception as e:
            logger.error(f"Could not get state: {e}")
            return {}
    
    async def build_simple_base(self) -> bool:
        """Build a simple 2x2 base"""
        try:
            logger.info("Building simple 2x2 base...")
            
            # Ensure edit mode
            if not await self.ensure_edit_mode():
                logger.error("Could not activate edit mode")
                return False
            
            # Place foundations (2x2 grid)
            foundations = [
                (0, 0), (1, 0),
                (0, 1), (1, 1)
            ]
            
            for x, z in foundations:
                if not await self.place_foundation(x, z):
                    logger.warning(f"Failed to place foundation at ({x}, {z})")
            
            # Place walls around perimeter
            walls = [
                (-1, 0), (-1, 1),  # Left
                (2, 0), (2, 1),    # Right
                (0, -1), (1, -1),  # Front
                (0, 2), (1, 2)     # Back
            ]
            
            for x, z in walls:
                if not await self.place_wall(x, z):
                    logger.warning(f"Failed to place wall at ({x}, {z})")
            
            # Place door
            await self.place_door(0, -1)
            
            # Get final cost
            cost = await self.get_build_cost()
            logger.info(f"✅ Base built! Cost: {cost}")
            
            return True
            
        except Exception as e:
            logger.error(f"Base building failed: {e}")
            return False
    
    async def close(self):
        """Close browser connection"""
        try:
            if self.browser:
                await self.browser.close()
            if self.playwright:
                await self.playwright.stop()
            logger.info("✅ Browser closed")
        except Exception as e:
            logger.error(f"Close error: {e}")

# Test functions
async def test_interface():
    """Test the interface"""
    interface = RustBaseBuilderInterface()
    
    try:
        # Connect
        if not await interface.connect(headless=False):
            logger.error("Could not connect")
            return False
        
        # Build base
        success = await interface.build_simple_base()
        
        # Close
        await interface.close()
        
        return success
        
    except Exception as e:
        logger.error(f"Test failed: {e}")
        await interface.close()
        return False

if __name__ == "__main__":
    result = asyncio.run(test_interface())
    print(f"\nTest result: {'✅ SUCCESS' if result else '❌ FAILED'}")
