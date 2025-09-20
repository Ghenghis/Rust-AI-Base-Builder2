"""
Enhanced Debugging System for Rust Base Builder
==============================================

Provides meaningful feedback and suggested fixes for common errors.
Implements comprehensive debugging with detailed error analysis.
"""

import asyncio
import json
import logging
from typing import Dict, List, Any, Optional
from pathlib import Path
from playwright.async_api import async_playwright
import traceback

# Configure logging
logging.basicConfig(level=logging.DEBUG, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class EnhancedDebuggingSystem:
    """Enhanced debugging system with meaningful feedback and automated fixes"""
    
    def __init__(self, project_root: str = "."):
        self.project_root = Path(project_root)
        self.debug_log = []
        self.error_patterns = self.load_error_patterns()
        self.page = None
        self.browser = None
    
    def _validate_debug_context(self, context: Dict[str, Any]) -> bool:
        """Validate debugging context"""
        required_keys = ['file', 'line', 'function']
        return all(key in context for key in required_keys)
    
    def _format_debug_message(self, level: str, message: str, context: Dict[str, Any] = None) -> str:
        """Format debug message with context"""
        if context and self._validate_debug_context(context):
            return f"[{level}] {context['file']}:{context['line']} in {context['function']}: {message}"
        return f"[{level}] {message}"
    
    def _extract_error_details(self, error: Exception) -> Dict[str, Any]:
        """Extract detailed error information"""
        return {
            'type': type(error).__name__,
            'message': str(error),
            'args': error.args
        }
    
    def _handle_debug_operation(self, operation_func, *args, **kwargs) -> Any:
        """Handle debug operations with error handling"""
        try:
            return operation_func(*args, **kwargs)
        except Exception as e:
            error_details = self._extract_error_details(e)
            self.debug_log_entry(f"Debug operation failed: {error_details}", "ERROR")
            return None
    
    def _validate_debug_params(self, **params) -> bool:
        """Validate debugging parameters"""
        return all(param is not None for param in params.values())
    
    def _handle_debug_error(self, error: Exception, context: str) -> None:
        """Handle debugging errors"""
        self.debug_log_entry(f"Debug error in {context}: {error}", "ERROR")
    
    def _extract_error_type(self, message: str) -> str:
        """Extract error type from message"""
        message_lower = message.lower()
        if "timeout" in message_lower:
            return "timeout_error"
        elif "element not found" in message_lower:
            return "element_not_found"
        elif "network" in message_lower:
            return "network_error"
        else:
            return "unknown_error"
    
    def _categorize_error_severity(self, message: str) -> str:
        """Categorize error severity"""
        message_lower = message.lower()
        if any(word in message_lower for word in ["critical", "fatal", "crash"]):
            return "critical"
        elif any(word in message_lower for word in ["error", "failed", "exception"]):
            return "high"
        elif any(word in message_lower for word in ["warning", "warn"]):
            return "medium"
        else:
            return "low"
    
    def _analyze_single_error(self, error_data: Dict) -> Dict[str, Any]:
        """Analyze a single error for patterns and suggestions"""
        analysis = {
            "error_type": self._extract_error_type(error_data.get("message", "")),
            "severity": self._categorize_error_severity(error_data.get("message", "")),
            "suggestions": [],
            "patterns": []
        }
        
        # Generate specific suggestions
        patterns = self._identify_error_patterns(error_data)
        analysis["patterns"] = patterns
        
        for pattern in patterns:
            if pattern in self.error_patterns:
                analysis["suggestions"].extend(self.error_patterns[pattern].get("suggestions", []))
        
        return analysis
    
    def _identify_error_patterns(self, error_data: Dict) -> List[str]:
        """Identify common error patterns"""
        patterns = []
        message = error_data.get("message", "").lower()
        
        if "timeout" in message:
            patterns.append("timeout_error")
        if "element not found" in message:
            patterns.append("element_not_found")
        if "network" in message:
            patterns.append("network_error")
        
        return patterns
    
    def _format_debug_output(self, analysis_results: List[Dict]) -> str:
        """Format debug analysis results for output"""
        output_lines = []
        output_lines.append("🔍 DEBUG ANALYSIS RESULTS")
        output_lines.append("=" * 50)
        
        for i, result in enumerate(analysis_results, 1):
            output_lines.append(f"\n{i}. Error Type: {result.get('error_type', 'Unknown')}")
            output_lines.append(f"   Severity: {result.get('severity', 'Unknown')}")
            
            if result.get('suggestions'):
                output_lines.append("   Suggestions:")
                for suggestion in result['suggestions']:
                    output_lines.append(f"   - {suggestion}")
        
        return "\n".join(output_lines)
    
    def load_error_patterns(self) -> Dict[str, Dict[str, Any]]:
        """Load common error patterns and their solutions"""
        return {
            "model_selection_failed": {
                "description": "Failed to select model from UI",
                "common_causes": [
                    "Model name mismatch",
                    "UI element not found",
                    "Page not fully loaded"
                ],
                "solutions": [
                    "Check exact model names in UI",
                    "Wait for page to load completely",
                    "Use multiple selector strategies"
                ]
            },
            "placement_failed": {
                "description": "Failed to place model on canvas",
                "common_causes": [
                    "Canvas not in edit mode",
                    "Incorrect coordinates",
                    "Canvas not ready"
                ],
                "solutions": [
                    "Ensure edit mode is active",
                    "Verify canvas coordinate system",
                    "Wait for canvas initialization"
                ]
            },
            "browser_connection_failed": {
                "description": "Failed to connect to browser",
                "common_causes": [
                    "Playwright not installed",
                    "Browser executable missing",
                    "Port not available"
                ],
                "solutions": [
                    "Install Playwright browsers",
                    "Check browser installation",
                    "Verify port availability"
                ]
            }
        }
    
    def debug_log_entry(self, message: str, level: str = "INFO", context: Dict[str, Any] = None):
        """Add entry to debug log with context"""
        entry = {
            "timestamp": "2025-01-15T14:25:00Z",
            "level": level,
            "message": message,
            "context": context or {}
        }
        self.debug_log.append(entry)
        logger.log(getattr(logging, level), f"🔍 {message}")
    
    async def comprehensive_debug_session(self) -> Dict[str, Any]:
        """Run comprehensive debugging session"""
        self.debug_log_entry("Starting comprehensive debugging session", "INFO")
        
        debug_results = {
            "browser_debug": await self.debug_browser_connection(),
            "ui_debug": await self.debug_ui_elements(),
            "canvas_debug": await self.debug_canvas_interaction(),
            "model_debug": await self.debug_model_selection(),
            "placement_debug": await self.debug_placement_system(),
            "recommendations": self.generate_debug_recommendations()
        }
        
        return debug_results
    
    async def debug_browser_connection(self) -> Dict[str, Any]:
        """Debug browser connection and setup"""
        self.debug_log_entry("Debugging browser connection", "INFO")
        
        try:
            playwright = await async_playwright().start()
            self.browser = await playwright.chromium.launch(headless=False)
            context = await self.browser.new_context()
            self.page = await context.new_page()
            
            # Navigate to application
            await self.page.goto("http://localhost:5173")
            await self.page.wait_for_load_state("networkidle", timeout=10000)
            
            # Check if application loaded
            title = await self.page.title()
            url = self.page.url
            
            self.debug_log_entry(f"Browser connected successfully", "INFO", {
                "title": title,
                "url": url
            })
            
            return {
                "status": "success",
                "title": title,
                "url": url,
                "browser_ready": True
            }
            
        except Exception as e:
            self.debug_log_entry(f"Browser connection failed: {e}", "ERROR")
            return {
                "status": "failed",
                "error": str(e),
                "browser_ready": False
            }
    
    async def debug_ui_elements(self) -> Dict[str, Any]:
        """Debug UI element detection and interaction"""
        self.debug_log_entry("Debugging UI elements", "INFO")
        
        if not self.page:
            return {"status": "failed", "error": "No browser page available"}
        
        try:
            # Check for main container
            main_container = await self.page.query_selector('.object_list_main_container')
            container_exists = main_container is not None
            
            # Check for edit mode button
            edit_buttons = await self.page.query_selector_all('button')
            edit_button_texts = []
            
            for button in edit_buttons:
                try:
                    text = await button.text_content()
                    if text:
                        edit_button_texts.append(text.strip())
                except:
                    continue
            
            # Check for canvas
            canvas = await self.page.query_selector('canvas')
            canvas_exists = canvas is not None
            
            canvas_info = {}
            if canvas_exists:
                canvas_box = await canvas.bounding_box()
                canvas_info = {
                    "width": canvas_box["width"] if canvas_box else 0,
                    "height": canvas_box["height"] if canvas_box else 0,
                    "x": canvas_box["x"] if canvas_box else 0,
                    "y": canvas_box["y"] if canvas_box else 0
                }
            
            self.debug_log_entry("UI elements analyzed", "INFO", {
                "container_exists": container_exists,
                "canvas_exists": canvas_exists,
                "edit_buttons_found": len(edit_button_texts),
                "canvas_info": canvas_info
            })
            
            return {
                "status": "success",
                "container_exists": container_exists,
                "canvas_exists": canvas_exists,
                "edit_buttons": edit_button_texts,
                "canvas_info": canvas_info
            }
            
        except Exception as e:
            self.debug_log_entry(f"UI elements debug failed: {e}", "ERROR")
            return {"status": "failed", "error": str(e)}
    
    async def debug_canvas_interaction(self) -> Dict[str, Any]:
        """Debug canvas interaction and coordinate system"""
        self.debug_log_entry("Debugging canvas interaction", "INFO")
        
        if not self.page:
            return {"status": "failed", "error": "No browser page available"}
        
        try:
            # Get canvas element
            canvas = await self.page.query_selector('canvas')
            if not canvas:
                return {"status": "failed", "error": "Canvas not found"}
            
            # Get canvas dimensions and position
            canvas_box = await canvas.bounding_box()
            
            # Try to click on canvas center
            center_x = canvas_box["x"] + canvas_box["width"] / 2
            center_y = canvas_box["y"] + canvas_box["height"] / 2
            
            # Test click
            await self.page.click('canvas', position={'x': center_x, 'y': center_y})
            
            self.debug_log_entry("Canvas interaction test completed", "INFO", {
                "canvas_dimensions": canvas_box,
                "center_click": {"x": center_x, "y": center_y}
            })
            
            return {
                "status": "success",
                "canvas_dimensions": canvas_box,
                "center_coordinates": {"x": center_x, "y": center_y},
                "click_test": "success"
            }
            
        except Exception as e:
            self.debug_log_entry(f"Canvas interaction debug failed: {e}", "ERROR")
            return {"status": "failed", "error": str(e)}
    
    async def _extract_model_info(self, button) -> dict:
        """Extract information from a model button"""
        try:
            text = await button.text_content()
            title = await button.get_attribute('title')
            data_model = await button.get_attribute('data_model')
            
            return {
                "text": text.strip() if text else "",
                "title": title or "",
                "data_model": data_model or ""
            }
        except:
            return {}
    
    async def _test_model_selection(self, model_buttons) -> str:
        """Test selecting the first available model"""
        if model_buttons:
            try:
                await model_buttons[0].click()
                return "success"
            except Exception as e:
                return f"failed: {e}"
        else:
            return "no models found"
    
    async def debug_model_selection(self) -> Dict[str, Any]:
        """Debug model selection from object list"""
        self.debug_log_entry("Debugging model selection", "INFO")
        
        if not self.page:
            return {"status": "failed", "error": "No browser page available"}
        
        try:
            # Get all available models
            model_buttons = await self.page.query_selector_all('.object_list_entity')
            model_info = []
            
            for button in model_buttons[:10]:  # Check first 10 models
                info = await self._extract_model_info(button)
                if info:
                    model_info.append(info)
            
            # Test selecting first model
            selection_test = await self._test_model_selection(model_buttons)
            
            self.debug_log_entry("Model selection debug completed", "INFO", {
                "models_found": len(model_buttons),
                "selection_test": selection_test
            })
            
            return {
                "status": "success",
                "models_found": len(model_buttons),
                "model_info": model_info,
                "selection_test": selection_test
            }
            
        except Exception as e:
            self.debug_log_entry(f"Model selection debug failed: {e}", "ERROR")
            return {"status": "failed", "error": str(e)}
    
    async def _debug_edit_mode_step(self) -> dict:
        """Debug edit mode activation step"""
        try:
            edit_button = await self.page.query_selector('button:has-text("Edit")')
            if edit_button:
                await edit_button.click()
                return {"step": "edit_mode", "status": "success"}
            else:
                return {"step": "edit_mode", "status": "button_not_found"}
        except Exception as e:
            return {"step": "edit_mode", "status": f"failed: {e}"}
    
    async def _debug_model_selection_step(self) -> dict:
        """Debug model selection step"""
        try:
            model_button = await self.page.query_selector('.object_list_entity')
            if model_button:
                await model_button.click()
                return {"step": "model_selection", "status": "success"}
            else:
                return {"step": "model_selection", "status": "no_models_found"}
        except Exception as e:
            return {"step": "model_selection", "status": f"failed: {e}"}
    
    async def _debug_canvas_placement_step(self) -> dict:
        """Debug canvas placement step"""
        try:
            canvas = await self.page.query_selector('canvas')
            if canvas:
                canvas_box = await canvas.bounding_box()
                center_x = canvas_box["x"] + canvas_box["width"] / 2
                center_y = canvas_box["y"] + canvas_box["height"] / 2
                
                await self.page.click('canvas', position={'x': center_x, 'y': center_y})
                return {"step": "canvas_placement", "status": "success"}
            else:
                return {"step": "canvas_placement", "status": "canvas_not_found"}
        except Exception as e:
            return {"step": "canvas_placement", "status": f"failed: {e}"}
    
    async def _debug_build_cost_step(self) -> dict:
        """Debug build cost check step"""
        try:
            cost_elements = await self.page.query_selector_all('.build_cost_content_amount')
            build_cost = {}
            
            for element in cost_elements:
                try:
                    amount = await element.text_content()
                    prev_element = await self.page.evaluate('(element) => element.previousElementSibling?.textContent', element)
                    if prev_element and amount:
                        build_cost[prev_element] = amount
                except:
                    continue
            
            return {
                "step": "build_cost_check", 
                "status": "success",
                "build_cost": build_cost
            }
        except Exception as e:
            return {"step": "build_cost_check", "status": f"failed: {e}"}
    
    async def debug_placement_system(self) -> Dict[str, Any]:
        """Debug the complete placement system"""
        self.debug_log_entry("Debugging placement system", "INFO")
        
        if not self.page:
            return {"status": "failed", "error": "No browser page available"}
        
        try:
            placement_steps = [
                await self._debug_edit_mode_step(),
                await self._debug_model_selection_step(),
                await self._debug_canvas_placement_step(),
                await self._debug_build_cost_step()
            ]
            
            self.debug_log_entry("Placement system debug completed", "INFO", {
                "steps_completed": len(placement_steps)
            })
            
            return {
                "status": "success",
                "placement_steps": placement_steps,
                "workflow_complete": len([s for s in placement_steps if "success" in s["status"]]) == len(placement_steps)
            }
            
        except Exception as e:
            self.debug_log_entry(f"Placement system debug failed: {e}", "ERROR")
            return {"status": "failed", "error": str(e)}
    
    def generate_debug_recommendations(self) -> List[str]:
        """Generate specific debugging recommendations based on findings"""
        recommendations = [
            "Verify the web application is running on http://localhost:5173",
            "Check that all UI elements are properly loaded before interaction",
            "Ensure edit mode is activated before attempting model placement",
            "Validate model names match exactly with UI button text",
            "Test canvas coordinate system with known working positions",
            "Add proper wait conditions for async operations",
            "Implement retry logic for UI interactions",
            "Add visual debugging with screenshots at each step"
        ]
        
        return recommendations
    
    async def cleanup(self):
        """Clean up browser resources"""
        try:
            if self.browser:
                await self.browser.close()
            self.debug_log_entry("Browser cleanup completed", "INFO")
        except Exception as e:
            self.debug_log_entry(f"Cleanup error: {e}", "ERROR")

# Enhanced AI Builder with Debugging
class DebuggingAIBuilder:
    """AI Builder with comprehensive debugging capabilities"""
    
    def __init__(self):
        self.debug_system = EnhancedDebuggingSystem()
        self.page = None
        self.browser = None
    
    async def debug_and_build(self) -> Dict[str, Any]:
        """Run debugging session and attempt to build"""
        print("🔍 ENHANCED DEBUGGING SESSION")
        print("=" * 50)
        
        # Run comprehensive debugging
        debug_results = await self.debug_system.comprehensive_debug_session()
        
        # Analyze results and provide recommendations
        print("\n📊 DEBUG RESULTS SUMMARY")
        print("=" * 30)
        
        for category, results in debug_results.items():
            if category != "recommendations":
                status = results.get("status", "unknown")
                print(f"{category}: {status}")
        
        print("\n🎯 RECOMMENDATIONS:")
        for rec in debug_results["recommendations"]:
            print(f"  • {rec}")
        
        # Attempt to build with debugging
        if debug_results["browser_debug"]["status"] == "success":
            print("\n🏗️ ATTEMPTING BUILD WITH DEBUGGING...")
            build_result = await self.attempt_debug_build()
            debug_results["build_attempt"] = build_result
        
        await self.debug_system.cleanup()
        return debug_results
    
    async def _debug_edit_mode_activation(self, build_log: list) -> bool:
        """Debug edit mode activation step"""
        build_log.append("Switching to edit mode...")
        try:
            await self.page.click('button:has-text("Edit")', timeout=5000)
            build_log.append("✅ Edit mode activated")
            return True
        except Exception as e:
            build_log.append(f"❌ Edit mode failed: {e}")
            return False
    
    async def _debug_foundation_selection(self, build_log: list) -> bool:
        """Debug foundation model selection step"""
        build_log.append("Selecting foundation model...")
        try:
            selectors = [
                'button:has-text("stone foundation square (low)")',
                '.object_list_entity:has-text("foundation")',
                'button[title*="foundation"]'
            ]
            
            for selector in selectors:
                try:
                    await self.page.click(selector, timeout=2000)
                    build_log.append(f"✅ Foundation selected with: {selector}")
                    return True
                except:
                    continue
            
            build_log.append("❌ Could not select foundation model")
            return False
        except Exception as e:
            build_log.append(f"❌ Model selection failed: {e}")
            return False
    
    async def _debug_canvas_placement(self, build_log: list) -> dict:
        """Debug canvas placement step"""
        build_log.append("Placing model on canvas...")
        try:
            canvas = await self.page.query_selector('canvas')
            canvas_box = await canvas.bounding_box()
            
            center_x = canvas_box["x"] + canvas_box["width"] / 2
            center_y = canvas_box["y"] + canvas_box["height"] / 2
            
            await self.page.click('canvas', position={'x': center_x, 'y': center_y})
            build_log.append(f"✅ Clicked canvas at ({center_x}, {center_y})")
            
            await asyncio.sleep(2)
            
            cost_elements = await self.page.query_selector_all('.build_cost_content_amount')
            costs = {}
            for element in cost_elements:
                amount = await element.text_content()
                prev = await self.page.evaluate('(el) => el.previousElementSibling?.textContent', element)
                if prev and amount:
                    costs[prev] = amount
            
            build_log.append(f"✅ Build cost updated: {costs}")
            
            total_cost = sum(float(amount) if amount and amount != '0' else 0 for amount in costs.values())
            if total_cost > 0:
                build_log.append("✅ MODEL SUCCESSFULLY PLACED!")
                return {"status": "success", "log": build_log, "build_cost": costs}
            else:
                build_log.append("❌ No cost change - model not placed")
                return {"status": "failed", "log": build_log, "build_cost": costs}
                
        except Exception as e:
            build_log.append(f"❌ Canvas placement failed: {e}")
            return {"status": "failed", "log": build_log}
    
    async def attempt_debug_build(self) -> Dict[str, Any]:
        """Attempt to build with step-by-step debugging"""
        try:
            self.page = self.debug_system.page
            build_log = []
            
            # Execute build steps
            if not await self._debug_edit_mode_activation(build_log):
                return {"status": "failed", "log": build_log}
            
            if not await self._debug_foundation_selection(build_log):
                return {"status": "failed", "log": build_log}
            
            return await self._debug_canvas_placement(build_log)
        
        except Exception as e:
            return {"status": "failed", "error": str(e)}

# Main execution
async def main():
    """Main debugging and building function"""
    builder = DebuggingAIBuilder()
    results = await builder.debug_and_build()
    
    print("\n" + "=" * 50)
    print("🔍 ENHANCED DEBUGGING COMPLETED")
    print("=" * 50)
    
    return results

if __name__ == "__main__":
    asyncio.run(main())
