# Rust AI Base Builder 2

A powerful AI-driven base building system for Rust game servers, featuring machine learning capabilities, plugin management, and Docker containerization.

## 🚀 Features

- **AI-Powered Base Learning**: Machine learning system that analyzes and learns from base designs
- **Plugin Management**: Comprehensive collection of 50+ Rust server plugins
- **Base Templates**: Pre-configured base designs in JSON format
- **Docker Support**: Fully containerized application for easy deployment
- **RESTful API**: FastAPI backend with WebSocket support
- **Real-time Analysis**: Live base analysis and optimization suggestions

## 📁 Project Structure

```
Rust-AI-Base-Builder2/
├── Bases/                  # JSON base template files
├── RUST-Plugins/          # Rust server plugin files (.cs)
├── docker/                # Docker configuration files
├── src/                   # Frontend source code
├── models/                # Trained ML models
├── config/                # Configuration files
├── docs/                  # Documentation
├── scripts/               # Utility scripts
└── tests/                 # Test files
```

## 🛠 Technologies

- **Backend**: Python 3.11, FastAPI, Scikit-learn
- **Frontend**: React, TypeScript, Vite
- **Database**: SQLite/PostgreSQL
- **Containerization**: Docker, Docker Compose
- **Web Server**: Nginx
- **ML Libraries**: NumPy, Pandas, Scikit-learn

## 📋 Prerequisites

- Docker Desktop (recommended)
- Git
- Python 3.11+ (for local development)
- Node.js 18+ (for frontend development)

## 🚀 Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone https://github.com/Ghenghis/Rust-AI-Base-Builder2.git
   cd Rust-AI-Base-Builder2
   ```

2. **Start with Docker**
   ```bash
   # Windows
   docker-start.bat
   
   # Linux/Mac
   docker-compose up -d
   ```

3. **Access the application**
   - Backend API: http://localhost:8000
   - Frontend: http://localhost:3000
   - Main App: http://localhost

## 💻 Local Development

1. **Backend Setup**
   ```bash
   # Create virtual environment
   python -m venv venv
   
   # Activate virtual environment
   # Windows
   venv\Scripts\activate
   # Linux/Mac
   source venv/bin/activate
   
   # Install dependencies
   pip install -r requirements.txt
   
   # Run the server
   python production_ready_ai_server.py
   ```

2. **Frontend Setup**
   ```bash
   # Install dependencies
   npm install
   
   # Run development server
   npm run dev
   ```

## 🎮 Rust Plugins

The project includes 50+ Rust server plugins in the `RUST-Plugins/` directory:

- **AdminPanel.cs** - Server administration tools
- **BetterLoot.cs** - Enhanced loot system
- **RaidableBases.cs** - NPC base raiding system
- **ZoneManager.cs** - Zone management and protection
- And many more...

## 📊 Base Templates

Pre-configured base designs available in `Bases/` directory:

- `BunkerBase1.json` - Fortified bunker design
- `bestbase.json` - Optimized PvP base
- `Cozy PVE House Build.json` - PvE focused design
- And more templates...

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
PYTHON_ENV=production
LOG_LEVEL=INFO
API_PORT=8000
FRONTEND_PORT=3000
```

### Docker Configuration

Edit `docker-compose.yml` to customize:
- Port mappings
- Volume mounts
- Environment variables
- Resource limits

## 📝 API Documentation

Once running, access the interactive API documentation:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Key Endpoints

- `GET /api/bases` - List all base templates
- `POST /api/analyze` - Analyze a base design
- `GET /api/plugins` - List available plugins
- `POST /api/learn` - Train ML model on new base
- `WebSocket /ws` - Real-time updates

## 🧪 Testing

Run the test suite:

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=.

# Run specific test file
pytest tests/test_api.py
```

## 🚢 Deployment

### Docker Deployment

```bash
# Build production images
docker-compose build --no-cache

# Deploy with Docker Swarm
docker stack deploy -c docker-compose.yml rust-base-builder

# Scale services
docker-compose up -d --scale backend=3
```

### Kubernetes Deployment

Kubernetes manifests are available in `k8s/` directory (if applicable).

## 🔒 Security

- All API endpoints use authentication
- Environment variables for sensitive data
- Docker secrets for production
- Regular security updates

## 📈 Performance

- Optimized Docker images with multi-stage builds
- Nginx reverse proxy with caching
- Async Python backend with FastAPI
- Efficient ML model loading

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Ghenghis** - Initial work and maintenance

## 🙏 Acknowledgments

- Rust game development community
- FastAPI and Docker communities
- All plugin contributors

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Contact via Discord: [Your Discord]
- Email: admin@rustbasebuilder.local

## 🗺 Roadmap

- [ ] Advanced ML model training interface
- [ ] Real-time collaborative base editing
- [ ] Cloud save functionality
- [ ] Mobile app support
- [ ] Advanced analytics dashboard
- [ ] Plugin marketplace integration

---

**Note**: This project has been optimized from 5GB+ to under 500MB by removing redundant files and organizing the codebase efficiently.
