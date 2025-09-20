# Rust Base Builder - Technical Documentation

## Overview

The Rust Base Builder is an AI-powered framework for automatically constructing optimal Rust bases through browser automation. This documentation covers best practices, coding standards, and maintenance procedures.

## Architecture

### Core Components

1. **Frontend (React/TypeScript)**
   - 3D canvas rendering with Three.js
   - Redux state management
   - Component-based UI architecture

2. **AI Framework (Python)**
   - Browser automation with Playwright
   - Building sequence logic
   - Pattern recognition and optimization

3. **Docker Environment**
   - Containerized development environment
   - Optimized Vite configuration
   - Cross-platform compatibility

## Best Practices

### Code Quality Standards

#### Python Code Standards

```python
# Always use type hints
async def place_model_at_position(self, x: int, z: int, y: int = 0) -> bool:
    """
    Place model at specified grid position.
    
    Args:
        x: Grid X coordinate
        z: Grid Z coordinate (depth)
        y: Grid Y coordinate (height, default: 0)
        
    Returns:
        True if placement successful, False otherwise
    """
    pass

# Use proper error handling
try:
    result = await self.interface.place_model_at_position(x, z)
    if not result:
        logger.error(f"Failed to place model at ({x}, {z})")
        return False
except Exception as e:
    logger.error(f"Placement error: {e}")
    return False
```

#### TypeScript Code Standards

```typescript
// Use proper event handler types
import React, { MouseEvent } from 'react';

interface ButtonProps {
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}

// Implement error boundaries
class ErrorBoundary extends React.Component {
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Component error:', error, errorInfo);
  }
}
```

### Building Sequence Standards

The AI framework follows the correct Rust building sequence:

1. **Foundations First**
   - Always place foundations before any other structures
   - Use stone foundations for durability
   - Ensure proper grid alignment

2. **Tool Cupboard Placement**
   - Place TC at center of base for maximum coverage
   - Secure the building privilege area

3. **Walls and Doorways**
   - Build perimeter walls
   - Add doorways at strategic locations
   - Consider raid defense patterns

4. **Ceiling and Airlock**
   - Seal the structure with ceiling tiles
   - Create airlock system for security

5. **Essential Items**
   - Add crafting stations (workbench, furnace)
   - Place storage containers
   - Optimize internal layout

## Common Issues and Solutions

### Model Placement Issues

**Problem**: Models not placing on canvas despite successful selection

**Root Cause**: Coordinate system mismatch between framework and UI

**Solution**:
```python
# Correct coordinate mapping
canvas_x = self.CANVAS_CENTER_X + (x * self.GRID_UNIT_SIZE)
canvas_z = self.CANVAS_CENTER_Y + (z * self.GRID_UNIT_SIZE)

# Ensure edit mode is active
await self.page.click('button:has-text("Edit")', timeout=5000)
await asyncio.sleep(0.5)  # Wait for mode switch

# Place with proper coordinates
await self.page.click('canvas', position={'x': canvas_x, 'y': canvas_z})
```

### Event Handling Issues

**Problem**: UI elements not responding to clicks

**Solution**: Use the enhanced event handling system
```typescript
import { EnhancedEventHandler } from '../utils/EnhancedEventHandler';

const handleClick = EnhancedEventHandler.handleClick(
  async (event) => {
    // Your click logic here
  },
  { debounceMs: 300, preventDefault: true }
);
```

### Browser Automation Issues

**Problem**: Playwright timeouts and element not found errors

**Solution**: Implement robust retry logic
```python
async def robust_click(self, selector: str, max_retries: int = 3) -> bool:
    for attempt in range(max_retries):
        try:
            await self.page.click(selector, timeout=5000)
            return True
        except Exception as e:
            if attempt == max_retries - 1:
                logger.error(f"Failed to click {selector} after {max_retries} attempts: {e}")
                return False
            await asyncio.sleep(1)
    return False
```

## Maintenance Procedures

### Regular Code Quality Checks

Run the automated repair system regularly:
```bash
python automated_repair_system.py
```

### Testing Procedures

1. **Unit Tests**
   ```bash
   python -m pytest test_*.py -v
   ```

2. **Integration Tests**
   ```bash
   python test_phase3_comprehensive.py
   ```

3. **AI Building Tests**
   ```bash
   python correct_rust_framework.py
   ```

### Performance Optimization

1. **Docker Startup Optimization**
   - Use multi-stage builds
   - Implement dependency caching
   - Pre-bundle Vite dependencies

2. **AI Framework Optimization**
   - Implement placement timing optimization
   - Add coordinate caching
   - Use parallel processing for multiple structures

### Security Considerations

1. **Container Security**
   - Run containers with minimal privileges
   - Use read-only filesystems where possible
   - Regularly update base images

2. **API Security**
   - Implement rate limiting
   - Add input validation
   - Use secure communication protocols

## Development Workflow

### Local Development Setup

1. **Docker Environment**
   ```bash
   docker-compose up -d
   ```

2. **Install Dependencies**
   ```bash
   npm install
   pip install -r requirements.txt
   playwright install chromium
   ```

3. **Run Tests**
   ```bash
   npm run lint
   npm run type-check
   python automated_repair_system.py
   ```

### Code Review Checklist

- [ ] All functions have proper type hints
- [ ] Error handling is implemented
- [ ] Tests are written and passing
- [ ] Documentation is updated
- [ ] Code follows style guidelines
- [ ] Performance impact is considered

### Deployment Checklist

- [ ] All tests pass
- [ ] Docker builds successfully
- [ ] Environment variables are configured
- [ ] Monitoring is set up
- [ ] Backup procedures are in place

## Troubleshooting Guide

### Common Error Messages

1. **"Model selection failed"**
   - Check model names match UI exactly
   - Verify page is fully loaded
   - Ensure object list is visible

2. **"Canvas placement failed"**
   - Verify edit mode is active
   - Check canvas coordinates
   - Ensure canvas is ready for interaction

3. **"Browser connection failed"**
   - Install Playwright browsers
   - Check port availability
   - Verify Docker container is running

### Debug Commands

```bash
# Check Docker status
docker-compose ps

# View application logs
docker-compose logs -f

# Run enhanced debugging
python enhanced_debugging_system.py

# Check browser automation
python rust_base_builder_interface.py
```

## Performance Metrics

### Target Performance Goals

- Docker startup: < 10 seconds
- AI building completion: < 60 seconds
- UI response time: < 200ms
- Memory usage: < 2GB

### Monitoring

Track these metrics regularly:
- Build success rate
- Average build time
- Error frequency
- Resource utilization

## Future Enhancements

### Planned Features

1. **Advanced AI Patterns**
   - Machine learning optimization
   - Adaptive building strategies
   - Community pattern sharing

2. **Enhanced UI**
   - Real-time build preview
   - Interactive tutorials
   - Performance analytics

3. **Production Features**
   - Multi-user support
   - Cloud deployment
   - API endpoints

### Technical Debt

1. **Code Refactoring**
   - Consolidate duplicate code
   - Improve error handling
   - Enhance type safety

2. **Performance Optimization**
   - Reduce bundle size
   - Optimize rendering
   - Implement caching

## Contributing Guidelines

### Code Submission Process

1. Create feature branch
2. Implement changes with tests
3. Run quality checks
4. Submit pull request
5. Code review and approval

### Coding Standards

- Follow existing patterns
- Write comprehensive tests
- Document all public APIs
- Use meaningful commit messages

---

*This documentation is maintained by the Rust Base Builder development team. Last updated: January 15, 2025*
