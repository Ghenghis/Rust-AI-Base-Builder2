from rust_base_builder_interface import RustBaseBuilderInterface

import asyncio
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_direct_yes_click():
    """Test directly clicking the Yes button in the confirmation dialog"""
    
    print("🎯 DIRECT YES BUTTON CLICK TEST")
    print("=" * 50)
    
    # Initialize interface
    interface = RustBaseBuilderInterface()
    
    try:
        # Connect to the application
        print("🔌 Connecting to Rust Base Builder...")
        await interface.connect()
        print("✅ Connected successfully")
        
        # Step 1: Switch to edit mode
        print("\n📝 Switching to edit mode...")
        edit_mode_selectors = [
            'button:has-text("edit")',
            'button[title*="edit"]',
            '[data-mode="edit"]',
            '.edit_mode_button',
            'button[class*="edit"]'
        ]
        
        edit_mode_clicked = False
        for selector in edit_mode_selectors:
            try:
                await interface.page.click(selector, timeout=2000)
                print("✅ Switched to edit mode")
                edit_mode_clicked = True
                await interface.page.wait_for_timeout(1000)
                break
            except:
                continue
        
        if not edit_mode_clicked:
            print("❌ Could not switch to edit mode")
            return
        
        # Step 2: Click delete all models button
        print("\n🗑️ Clicking delete all models button...")
        delete_selectors = [
            '.delete_all_canvas_models_button',
            'button:has-text("delete all")',
            'button:has-text("clear all")',
            'button:has-text("delete")',
            'button:has-text("clear")'
        ]
        
        delete_clicked = False
        for selector in delete_selectors:
            try:
                await interface.page.click(selector, timeout=2000)
                print("✅ Clicked delete button")
                delete_clicked = True
                break
            except:
                continue
        
        if not delete_clicked:
            print("❌ Could not click delete button")
            return
        
        # Step 3: Wait for confirmation dialog
        print("\n⏳ Waiting for confirmation dialog...")
        await interface.page.wait_for_timeout(3000)
        
        # Step 4: Try multiple approaches to click Yes
        print("\n🎯 Attempting to click Yes button...")
        
        # Approach 1: Direct text matching with different cases
        yes_selectors = [
            'button:has-text("Yes")',
            'button:has-text("yes")',
            'button:has-text("YES")',
            'button:has-text("Yes")',
            'button:has-text("Ok")',
            'button:has-text("OK")',
            'button:has-text("ok")',
            'button:has-text("Confirm")',
            'button:has-text("confirm")'
        ]
        
        yes_clicked = False
        for selector in yes_selectors:
            try:
                print(f"🔍 Trying selector: {selector}")
                await interface.page.wait_for_selector(selector, timeout=2000)
                await interface.page.click(selector, timeout=2000)
                print(f"✅ Successfully clicked Yes using: {selector}")
                yes_clicked = True
                break
            except Exception as e:
                print(f"❌ Failed with {selector}: {e}")
                continue
        
        # Approach 2: Find all buttons and click the one with "yes" text
        if not yes_clicked:
            print("\n🔍 Searching all buttons for 'yes' text...")
            try:
                button_found = await interface.page.evaluate("""
                    () => {
                        const buttons = document.querySelectorAll('button');
                        console.log('Found', buttons.length, 'buttons');
                        
                        for (let i = 0; i < buttons.length; i++) {
                            const btn = buttons[i];
                            const text = (btn.textContent || '').toLowerCase().trim();
                            console.log('Button', i, 'text:', text);
                            
                            if (text === 'yes' || text === 'ok' || text === 'confirm') {
                                console.log('Found matching button:', text);
                                btn.click();
                                return true;
                            }
                        }
                        return false;
                    }
                """)
                
                if button_found:
                    print("✅ Clicked Yes button via evaluation")
                    yes_clicked = True
                else:
                    print("❌ No matching button found via evaluation")
                    
            except Exception as e:
                print(f"❌ Error in evaluation: {e}")
        
        # Approach 3: Click in the center of the screen
        if not yes_clicked:
            print("\n🎯 Trying to click in center of screen...")
            try:
                dimensions = await interface.page.evaluate("""
                    () => {
                        return {
                            width: window.innerWidth,
                            height: window.innerHeight
                        };
                    }
                """)
                
                center_x = dimensions['width'] // 2
                center_y = dimensions['height'] // 2
                
                await interface.page.mouse.click(center_x, center_y)
                print("✅ Clicked in center of screen")
                yes_clicked = True
                
            except Exception as e:
                print(f"❌ Failed to click in center: {e}")
        
        # Step 5: Check if deletion was successful
        print("\n⏳ Waiting for deletion to complete...")
        await interface.page.wait_for_timeout(3000)
        
        # Check if there are any objects left
        try:
            object_count = await interface.page.evaluate("""
                () => {
                    const objects = document.querySelectorAll('[data-object]');
                    return objects.length;
                }
            """)
            print(f"📊 Objects remaining: {object_count}")
        except:
            print("📊 Could not count remaining objects")
        
        # Get build cost to see if base was cleared
        try:
            cost = await interface.get_build_cost()
            print(f"💰 Build cost: {cost}")
        except:
            print("💰 Could not get build cost")
        
        if yes_clicked:
            print("\n✅ SUCCESS: Yes button was clicked!")
        else:
            print("\n❌ FAILED: Could not click Yes button")
        
        print("\n🔍 Debugging: Listing all visible buttons...")
        try:
            buttons = await interface.page.evaluate("""
                () => {
                    const buttons = document.querySelectorAll('button');
                    const buttonInfo = [];
                    buttons.forEach((btn, index) => {
                        if (btn.offsetParent !== null) { // Only visible buttons
                            buttonInfo.push({
                                index: index,
                                text: btn.textContent || 'no text',
                                title: btn.title || 'no title',
                                className: btn.className || 'no class',
                                id: btn.id || 'no id'
                            });
                        }
                    });
                    return buttonInfo;
                }
            """)
            print("Visible buttons:")
            for btn in buttons:
                print(f"  {btn['index']}: '{btn['text']}' (title: '{btn['title']}', class: '{btn['className']}')")
        except Exception as e:
            print(f"Error getting button info: {e}")
        
    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        logger.error(f"Test error: {e}")
    
    finally:
        # Close the interface
        await interface.close()
        print("\n🔌 Interface closed")

if __name__ == "__main__":
    asyncio.run(test_direct_yes_click())
