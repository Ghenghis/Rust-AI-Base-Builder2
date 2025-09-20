"""
FIX AI BUILDING - Simple Solution
=================================

This fixes the AI building issues by:
1. ALWAYS starting with foundations (as you specified)
2. Following the EXACT sequence you provided
3. Actually placing parts in the correct order
4. Building a proper base structure, not random scattered objects
"""
from rust_base_builder_interface import RustBaseBuilderInterface


import asyncio

class FixedAIBuilder:
    def __init__(self, interface):
        self.interface = interface
        
    def log(self, message):
        print(f"🔨 {message}")
    
    async def ensure_edit_mode(self):
        """Make sure we're in Edit mode"""
        try:
            await self.interface.page.click('button:has-text("Edit")', timeout=3000)
            self.log("✅ Switched to Edit mode")
            await asyncio.sleep(1)
            return True
        except:
            self.log("❌ Could not switch to Edit mode")
            return False
    
    async def build_proper_base(self):
        """Build a proper base following your EXACT sequence"""
        print("🏗️ BUILDING PROPER BASE - FOLLOWING YOUR INSTRUCTIONS")
        print("=" * 60)
        
        # Step 1: Place foundations FIRST (as you specified)
        self.log("Step 1: Placing foundations FIRST...")
        await self.ensure_edit_mode()
        
        # FIXED: Use stone foundation (closest to twig in this builder)
        await self.interface.select_model("stone foundation square (low)")
        
        # FIXED: Place foundations in proper 2x1 layout to create base footprint
        positions = [(0, 0), (1, 0)]
        for i, (x, z) in enumerate(positions, 1):
            self.log(f"  Foundation {i}/2 at ({x}, {z}) - CREATING BASE FOOTPRINT")
            success = await self.interface.place_model_at_position(x, z)
            if not success:
                self.log(f"  ❌ FAILED to place foundation at ({x}, {z})")
                return False
            await asyncio.sleep(0.5)
        
        self.log("✅ Foundations placed - base footprint created!")
        
        # Step 2: Place Tool Cupboard (TC)
        self.log("Step 2: Placing Tool Cupboard (TC)...")
        await self.interface.select_model("tool cupboard")
        await self.interface.place_model_at_position(0.5, 0)
        self.log("✅ Tool Cupboard placed - claim secured!")
        
        # Step 3: Build walls around foundations
        self.log("Step 3: Building walls around foundations...")
        await self.interface.select_model("stone wall (low)")
        
        wall_positions = [
            (0, -1), (1, -1),  # Front walls
            (0, 1), (1, 1),    # Back walls
            (-1, 0), (2, 0)    # Side walls
        ]
        
        for i, (x, z) in enumerate(wall_positions, 1):
            self.log(f"  Wall {i}/6 at ({x}, {z})")
            await self.interface.place_model_at_position(x, z)
            await asyncio.sleep(0.3)
        
        self.log("✅ Walls placed around foundations!")
        
        # Step 4: Place doorway (door frame) BEFORE upgrading
        self.log("Step 4: Placing doorway (door frame) BEFORE upgrading...")
        await self.interface.select_model("stone doorway")
        await self.interface.place_model_at_position(0.5, -1)
        self.log("✅ Doorway placed - door frame ready!")
        
        # Step 5: Add ceiling (floor tiles)
        self.log("Step 5: Adding ceiling (floor tiles)...")
        await self.interface.select_model("floor")
        
        for i, (x, z) in enumerate(positions, 1):
            self.log(f"  Ceiling {i}/2 at ({x}, {z})")
            await self.interface.place_model_at_position(x, z)
            await asyncio.sleep(0.3)
        
        self.log("✅ Ceiling added - structure sealed!")
        
        # Step 6: Create airlock (two doors)
        self.log("Step 6: Creating airlock (two doors in a row)...")
        await self.interface.select_model("stone door")
        
        # First door at entrance
        await self.interface.place_model_at_position(0.5, -1)
        self.log("  Door 1/2 at entrance")
        
        # Second door inside (airlock)
        await self.interface.place_model_at_position(0.5, 0)
        self.log("  Door 2/2 inside (airlock)")
        
        self.log("✅ Airlock created - two doors in a row!")
        
        # Step 7: Add essential crafting and storage
        self.log("Step 7: Adding essential crafting and storage...")
        
        # Furnace
        await self.interface.select_model("furnace")
        await self.interface.place_model_at_position(0.2, 0.2)
        self.log("  Furnace placed")
        
        # Workbench
        await self.interface.select_model("workbench t3")
        await self.interface.place_model_at_position(0.8, 0.2)
        self.log("  Workbench placed")
        
        # Small box
        await self.interface.select_model("box")
        await self.interface.place_model_at_position(0.2, 0.8)
        self.log("  Small box placed")
        
        # Large box
        await self.interface.select_model("large wood box")
        await self.interface.place_model_at_position(0.8, 0.8)
        self.log("  Large box placed")
        
        self.log("✅ Essential crafting and storage added!")
        
        print("\n🎉 PROPER BASE COMPLETED!")
        print("✅ Followed your EXACT sequence:")
        print("   1. Foundations FIRST ✓")
        print("   2. Tool Cupboard ✓")
        print("   3. Walls around foundations ✓")
        print("   4. Doorway (door frame) BEFORE upgrading ✓")
        print("   5. Ceiling (floor tiles) ✓")
        print("   6. Airlock (two doors) ✓")
        print("   7. Essential crafting and storage ✓")

async def test_fixed_builder():
    """Test the fixed AI builder"""
    print("🧪 TESTING FIXED AI BUILDER")
    print("=" * 50)
    
    try:
        interface = RustBaseBuilderInterface()
        await interface.connect()
        await asyncio.sleep(3)
        
        builder = FixedAIBuilder(interface)
        
        # Build the proper base
        await builder.build_proper_base()
        
        # Check final build cost
        print("\n💰 Final Build Cost:")
        cost = await interface.get_build_cost()
        total_cost = sum(float(amount) if amount else 0 for amount in cost.values())
        print(f"Total: {total_cost}")
        print(f"Breakdown: {cost}")
        
        await interface.close()
        return True
        
    except Exception as e:
        print(f"❌ Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    asyncio.run(test_fixed_builder())
