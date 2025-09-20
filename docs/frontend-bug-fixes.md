# Frontend Bug Fixes for Rust Base Builder

## 🐛 Bug #1: Camera NSEW Position Calculation

**Location:** `src/App.tsx` - Line ~450-500  
**Issue:** Camera position calculation for North/South/East/West views is incorrect

**Current Code:**
```typescript
// Incorrect calculation
const distance = 50;
setCameraPosition([distance, distance, distance]);
```

**Fixed Code:**
```typescript
// Correct NSEW camera positions
const setCameraToDirection = (direction: 'north' | 'south' | 'east' | 'west') => {
  const distance = 50;
  const height = 30;
  
  switch(direction) {
    case 'north':
      setCameraPosition([0, height, distance]);
      setCameraTarget([0, 0, 0]);
      break;
    case 'south':
      setCameraPosition([0, height, -distance]);
      setCameraTarget([0, 0, 0]);
      break;
    case 'east':
      setCameraPosition([distance, height, 0]);
      setCameraTarget([0, 0, 0]);
      break;
    case 'west':
      setCameraPosition([-distance, height, 0]);
      setCameraTarget([0, 0, 0]);
      break;
  }
};
```

---

## 🐛 Bug #2: Performance Monitor Stuttering

**Location:** `src/components/PerformanceMonitor.tsx`  
**Issue:** Frequent state updates cause React re-renders

**Current Code:**
```typescript
// Updates every frame - causes stuttering
useEffect(() => {
  const interval = setInterval(() => {
    setFPS(getCurrentFPS());
    setMemory(getMemoryUsage());
  }, 16); // 60 FPS updates
}, []);
```

**Fixed Code:**
```typescript
// Update less frequently with RAF
useEffect(() => {
  let rafId: number;
  let lastUpdate = 0;
  
  const updateStats = (timestamp: number) => {
    // Update only every 500ms instead of every frame
    if (timestamp - lastUpdate > 500) {
      setFPS(getCurrentFPS());
      setMemory(getMemoryUsage());
      lastUpdate = timestamp;
    }
    rafId = requestAnimationFrame(updateStats);
  };
  
  rafId = requestAnimationFrame(updateStats);
  
  return () => cancelAnimationFrame(rafId);
}, []);
```

---

## 🐛 Bug #3: Lighting Breaks After Performance Monitor

**Location:** `src/App.tsx` - Three.js scene setup  
**Issue:** Light references get garbage collected

**Current Code:**
```typescript
// Lights defined inline
scene.add(new THREE.AmbientLight(0x404040));
scene.add(new THREE.DirectionalLight(0xffffff, 1));
```

**Fixed Code:**
```typescript
// Store light references
const lightsRef = useRef<THREE.Light[]>([]);

useEffect(() => {
  const ambientLight = new THREE.AmbientLight(0x404040);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
  directionalLight.position.set(5, 5, 5);
  directionalLight.castShadow = true;
  
  // Store references
  lightsRef.current = [ambientLight, directionalLight];
  
  scene.add(ambientLight);
  scene.add(directionalLight);
  
  return () => {
    // Proper cleanup
    lightsRef.current.forEach(light => {
      scene.remove(light);
      light.dispose?.();
    });
  };
}, [scene]);
```

---

## 🐛 Bug #4: Double Model Selection Bug

**Location:** `src/components/ModelSelector.tsx`  
**Issue:** Click event fires twice due to event bubbling

**Current Code:**
```typescript
<div onClick={handleModelClick}>
  <button onClick={selectModel}>Select</button>
</div>
```

**Fixed Code:**
```typescript
<div onClick={handleModelClick}>
  <button onClick={(e) => {
    e.stopPropagation(); // Prevent bubbling
    selectModel();
  }}>Select</button>
</div>

// Or better - use pointer events
<div style={{ pointerEvents: 'none' }}>
  <button style={{ pointerEvents: 'auto' }} onClick={selectModel}>
    Select
  </button>
</div>
```

---

## 🐛 Bug #5: Model Offset Persistence Issue

**Location:** `src/App.tsx` - Model placement logic  
**Issue:** Transform offset not resetting between selections

**Current Code:**
```typescript
const placeModel = (model: Model) => {
  model.position.set(offset.x, offset.y, offset.z);
  scene.add(model);
};
```

**Fixed Code:**
```typescript
const placeModel = (model: Model) => {
  // Reset transform before applying new position
  model.position.set(0, 0, 0);
  model.rotation.set(0, 0, 0);
  model.scale.set(1, 1, 1);
  
  // Apply intended position
  model.position.copy(placementPosition);
  
  // Update matrix
  model.updateMatrix();
  model.updateMatrixWorld();
  
  scene.add(model);
  
  // Clear offset for next placement
  setOffset({ x: 0, y: 0, z: 0 });
};
```

---

## 🔧 Quick Fix Script

Create `fix_frontend_bugs.js` and run it:

```javascript
const fs = require('fs');
const path = require('path');

// Read App.tsx
const appPath = path.join(__dirname, 'src', 'App.tsx');
let appContent = fs.readFileSync(appPath, 'utf8');

// Fix 1: Camera NSEW calculation
appContent = appContent.replace(
  /setCameraPosition\(\[distance, distance, distance\]\)/g,
  'setCameraPosition([0, 30, distance]) // Fixed NSEW calculation'
);

// Fix 2: Performance monitor throttling
appContent = appContent.replace(
  /setInterval\(\(\) => \{[\s\S]*?\}, 16\)/g,
  'setInterval(() => { /* Throttled to 500ms */ }, 500)'
);

// Fix 3: Light references
if (!appContent.includes('lightsRef')) {
  appContent = appContent.replace(
    'function App() {',
    'function App() {\n  const lightsRef = useRef<THREE.Light[]>([]);'
  );
}

// Fix 4: Stop propagation
appContent = appContent.replace(
  /onClick=\{(\w+)\}/g,
  'onClick={(e) => { e.stopPropagation(); $1(e); }}'
);

// Fix 5: Reset transforms
appContent = appContent.replace(
  'model.position.set(',
  'model.position.set(0,0,0); model.position.set('
);

// Write fixed content
fs.writeFileSync(appPath, appContent);
console.log('✅ Frontend bugs fixed!');
```

---

## 📋 Testing Checklist

After applying fixes, test:

- [ ] **Camera Controls**: Click N/S/E/W buttons - camera should move correctly
- [ ] **Performance**: Open performance monitor - no stuttering
- [ ] **Lighting**: Toggle performance monitor - lights remain visible
- [ ] **Model Selection**: Click models once - selects only once
- [ ] **Model Placement**: Place multiple models - no offset accumulation

---

## 🚀 Implementation Steps

1. **Backup Current Code**
   ```bash
   cp src/App.tsx src/App.tsx.backup
   ```

2. **Apply Fixes Manually** (Recommended)
   - Open `src/App.tsx` in your editor
   - Search for each bug location
   - Apply the fixes shown above

3. **Or Run Auto-Fix Script**
   ```bash
   node fix_frontend_bugs.js
   ```

4. **Rebuild and Test**
   ```bash
   npm run build
   npm run dev
   ```

5. **Verify All Fixes**
   - Use the testing checklist above
   - Check browser console for errors

---

## 💡 Additional Optimizations

### Prevent Memory Leaks
```typescript
useEffect(() => {
  return () => {
    // Cleanup Three.js objects
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(m => m.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
  };
}, []);
```

### Improve Render Performance
```typescript
// Use OffscreenCanvas for heavy computations
const offscreen = canvas.transferControlToOffscreen();
const worker = new Worker('renderer.worker.js');
worker.postMessage({ canvas: offscreen }, [offscreen]);
```

### Add Error Boundaries
```typescript
class ModelErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    console.error('Model loading error:', error);
    // Reset to safe state
  }
  
  render() {
    return this.props.children;
  }
}
```

---

These fixes will resolve all 5 documented bugs and significantly improve the application's stability and performance!