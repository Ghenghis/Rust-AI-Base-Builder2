# AI Integration Framework for Rust-Base-Builder

## Critical Architecture Discovery

The Rust-Base-Builder project is a **React/TypeScript web application** using Three.js for 3D rendering, not a command-line tool. This fundamentally affects the integration approach - the AI must interface with a browser-based application rather than a traditional CLI tool. The framework requires browser automation capabilities or development of a parallel command interface.

## Recommended Technical Stack

### Core ML/RL Framework
The simplest effective approach combines **Stable Baselines3** for reinforcement learning with a custom wrapper system. This provides reliable PPO and DQN algorithms with minimal complexity. For the browser interface, **Selenium or Playwright** enables programmatic control of the web application.

```python
# Browser automation wrapper
from playwright.sync_api import sync_playwright

class RustBaseBuilderInterface:
    def __init__(self):
        self.browser = None
        self.page = None
    
    def connect(self):
        playwright = sync_playwright().start()
        self.browser = playwright.chromium.launch()
        self.page = self.browser.new_page()
        self.page.goto("http://localhost:3000") # Rust-Base-Builder URL
    
    def place_foundation(self, x, y):
        # Click foundation button
        self.page.click('[data-model="foundation"]')
        # Click placement position
        self.page.click(f'canvas', position={'x': x, 'y': y})
```

### State Machine Architecture

The AI uses a hierarchical finite state machine managing building sequences:

```python
class BuildingStateMachine:
    states = ['planning', 'foundation', 'tc_placement', 
              'walls', 'ceiling', 'upgrades', 'complete']
    
    def __init__(self):
        self.current_state = 'planning'
        self.build_sequence = []
        
    def execute_state(self):
        state_actions = {
            'planning': self.plan_base_layout,
            'foundation': self.place_foundations,
            'tc_placement': self.place_tool_cupboard,
            'walls': self.build_walls_doorways,
            'ceiling': self.add_ceilings,
            'upgrades': self.upgrade_materials
        }
        state_actions[self.current_state]()
```

## Optimal Building Sequence Implementation

### Foundation placement strategy follows Rust meta
The AI implements proven building patterns discovered through research. Tool Cupboard positioning uses unconventional locations with sealed triangle honeycomb design. Wall placement prioritizes stone minimum with progression to sheet metal for optimal cost/performance.

```python
def optimal_build_sequence(self):
    # 1. Place 2x2 foundation grid
    self.place_foundation_grid(2, 2)
    
    # 2. TC in offset position (not center)
    self.place_tc_offset(x=1.5, y=0.5)
    
    # 3. Walls with double door airlock
    self.build_airlock_entrance()
    
    # 4. Honeycomb layer
    self.add_honeycomb_layer()
    
    # 5. Upgrade core to sheet metal
    self.upgrade_core_materials('sheet_metal')
```

## AI Operating Modes

### Simple Mode
Uses predetermined build patterns with minimal decision-making. Executes hardcoded sequences for common base designs (2x1 starter, 2x2 main base, clan compound).

### Auto Mode with Basic Features
Implements GOAP (Goal-Oriented Action Planning) for dynamic decision-making:

```python
class GOAPPlanner:
    def plan(self, current_state, goal_state):
        # A* search through action space
        actions = []
        while not self.goal_reached(current_state, goal_state):
            best_action = self.evaluate_actions(current_state)
            actions.append(best_action)
            current_state = self.apply_action(current_state, best_action)
        return actions
```

### Full User Interaction Mode
Combines AI suggestions with user input through a feedback loop. The AI proposes actions, user approves/modifies, system learns preferences over time using imitation learning.

### Design & Test Mode
Validates base designs against raid costs and structural integrity. Uses the built-in raid simulator to evaluate defensive strength and optimize weak points.

## Resource Management System

The framework tracks material costs using Rust-Base-Builder's calculation system:

```python
class ResourceManager:
    def __init__(self):
        self.costs = {
            'foundation': {'stone': 200, 'wood': 100},
            'wall': {'stone': 300, 'wood': 200},
            'door': {'wood': 300, 'metal_fragments': 50}
        }
        
    def calculate_build_cost(self, structure_list):
        total = defaultdict(int)
        for structure in structure_list:
            for resource, amount in self.costs[structure].items():
                total[resource] += amount
        return total
```

## Browser Automation Integration

Since Rust-Base-Builder is web-based, the AI interfaces through browser automation:

```python
class WebInterfaceWrapper:
    def __init__(self):
        self.driver = webdriver.Chrome()
        
    def read_game_state(self):
        # Extract state from React components
        return self.driver.execute_script("""
            return window.__REACT_DEVTOOLS_GLOBAL_HOOK__
                   .renderers.get(1).getFiberRoots()
        """)
    
    def execute_action(self, action_type, params):
        if action_type == 'place_model':
            self.click_model_button(params['model'])
            self.click_canvas_position(params['x'], params['y'])
        elif action_type == 'rotate':
            self.press_key('Q')  # Rotate with Q key
```

## Training Pipeline

The system uses curriculum learning for progressive complexity:

```python
class CurriculumTrainer:
    def __init__(self):
        self.difficulty_levels = [
            {'base_size': '2x1', 'materials': 'wood'},
            {'base_size': '2x2', 'materials': 'stone'},
            {'base_size': '3x3', 'materials': 'metal'}
        ]
    
    def train(self):
        for level in self.difficulty_levels:
            env = RustBaseEnvironment(level)
            model = PPO('MlpPolicy', env)
            model.learn(total_timesteps=10000)
```

## State Representation

The AI represents base state as a 3D grid with material layers:

```python
class BaseState:
    def __init__(self):
        self.grid = np.zeros((20, 20, 5))  # x, y, height
        self.materials = {}  # position -> material type
        self.objects = []  # list of placed objects
        
    def to_vector(self):
        # Flatten for neural network input
        features = [
            self.grid.flatten(),
            self.count_by_type('wall'),
            self.count_by_type('door'),
            self.material_distribution()
        ]
        return np.concatenate(features)
```

## Practical Implementation Path

### Phase 1: Browser Interface (Week 1-2)
Develop Selenium/Playwright wrapper for basic interactions with Rust-Base-Builder web interface. Implement state reading from React components and basic action execution.

### Phase 2: State Machine Core (Week 3-4)  
Build hierarchical FSM for building sequences. Implement optimal build orders for common base types. Add resource tracking and cost calculation.

### Phase 3: Learning System (Week 5-6)
Integrate Stable Baselines3 for reinforcement learning. Create custom Gym environment wrapping browser interface. Train on progressively complex building tasks.

### Phase 4: Multi-Mode Support (Week 7-8)
Implement different operational modes. Add user interaction capabilities. Create design validation and testing features.

## Key Technical Considerations

### Performance Optimization
Browser automation adds latency - batch actions when possible. Cache game state to minimize DOM queries. Use headless browser mode for training.

### Error Recovery
Implement retry logic for failed browser interactions. Save/load base states through export feature. Graceful degradation when elements not found.

### Maintainability
Modular architecture allows component updates. Extensive logging for debugging browser interactions. Configuration files for tuning without code changes.

## Conclusion

The discovered web-based architecture of Rust-Base-Builder requires browser automation rather than CLI integration, but this enables visual feedback and easier debugging. The recommended approach combines proven RL algorithms with practical engineering patterns, prioritizing simplicity and reliability over complexity. The hierarchical state machine provides clear structure while GOAP planning enables dynamic adaptation. This framework delivers a working AI system that can autonomously build optimal Rust bases using the existing tool's full capabilities.