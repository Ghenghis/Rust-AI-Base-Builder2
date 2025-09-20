"""
Production-Ready System for Rust Base Builder
============================================

Enterprise-grade features including error handling, monitoring, scalability,
security, and comprehensive logging for production deployment.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta
from enum import Enum
from functools import wraps
from typing import Dict, List, Tuple, Optional, Any, Union, Callable


import asyncio
import json
import logging
import time
import traceback
import os
import sys
import threading
import queue
import psutil
import uuid
import hashlib
import secrets
import jwt
import signal
import atexit

class LogLevel(Enum):
    """Log levels"""
    DEBUG = "DEBUG"
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"
    CRITICAL = "CRITICAL"

class SystemStatus(Enum):
    """System status levels"""
    HEALTHY = "healthy"
    WARNING = "warning"
    CRITICAL = "critical"
    DOWN = "down"

@dataclass
class SystemMetrics:
    """System performance metrics"""
    timestamp: str
    cpu_usage: float
    memory_usage: float
    disk_usage: float
    active_connections: int
    requests_per_second: float
    error_rate: float
    response_time: float
    queue_size: int

@dataclass
class ErrorReport:
    """Error report structure"""
    error_id: str
    timestamp: str
    error_type: str
    error_message: str
    stack_trace: str
    user_id: Optional[str]
    request_id: Optional[str]
    severity: str
    resolved: bool = False

@dataclass
class SecurityEvent:
    """Security event structure"""
    event_id: str
    timestamp: str
    event_type: str
    user_id: Optional[str]
    ip_address: Optional[str]
    description: str
    severity: str
    resolved: bool = False

class ProductionLogger:
    """Production-grade logging system"""
    
    def __init__(self, log_level: LogLevel = LogLevel.INFO, log_file: str = "rust_builder.log"):
        self.log_level = log_level
        self.log_file = log_file
        self.logger = self._setup_logger()
        self.error_reports = []
        self.performance_logs = []
        
    def _setup_logger(self) -> logging.Logger:
        """Setup production logger"""
        logger = logging.getLogger("rust_builder")
        logger.setLevel(getattr(logging, self.log_level.value))
        
        # Create formatters
        detailed_formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(funcName)s:%(lineno)d - %(message)s'
        )
        simple_formatter = logging.Formatter(
            '%(asctime)s - %(levelname)s - %(message)s'
        )
        
        # File handler for detailed logs
        file_handler = logging.FileHandler(self.log_file)
        file_handler.setLevel(logging.DEBUG)
        file_handler.setFormatter(detailed_formatter)
        
        # Console handler for important logs
        console_handler = logging.StreamHandler()
        console_handler.setLevel(getattr(logging, self.log_level.value))
        console_handler.setFormatter(simple_formatter)
        
        # Add handlers
        logger.addHandler(file_handler)
        logger.addHandler(console_handler)
        
        return logger
    
    def log(self, level: LogLevel, message: str, **kwargs):
        """Log a message with specified level"""
        log_method = getattr(self.logger, level.value.lower())
        log_method(message, extra=kwargs)
    
    def log_error(self, error: Exception, user_id: str = None, request_id: str = None):
        """Log an error with full context"""
        error_id = str(uuid.uuid4())
        error_report = ErrorReport(
            error_id=error_id,
            timestamp=datetime.now().isoformat(),
            error_type=type(error).__name__,
            error_message=str(error),
            stack_trace=traceback.format_exc(),
            user_id=user_id,
            request_id=request_id,
            severity="high" if isinstance(error, (SystemExit, KeyboardInterrupt)) else "medium"
        )
        
        self.error_reports.append(error_report)
        self.log(LogLevel.ERROR, f"Error {error_id}: {error}", 
                error_id=error_id, user_id=user_id, request_id=request_id)
    
    def log_performance(self, operation: str, duration: float, **kwargs):
        """Log performance metrics"""
        performance_log = {
            'timestamp': datetime.now().isoformat(),
            'operation': operation,
            'duration': duration,
            **kwargs
        }
        self.performance_logs.append(performance_log)
        self.log(LogLevel.INFO, f"Performance: {operation} took {duration:.3f}s", **kwargs)
    
    def get_error_summary(self, hours: int = 24) -> Dict[str, Any]:
        """Get error summary for specified hours"""
        cutoff_time = datetime.now() - timedelta(hours=hours)
        recent_errors = [e for e in self.error_reports if datetime.fromisoformat(e.timestamp) > cutoff_time]
        
        return {
            'total_errors': len(recent_errors),
            'error_types': {e.error_type: sum(1 for err in recent_errors if err.error_type == e.error_type) 
                           for e in recent_errors},
            'severity_distribution': {e.severity: sum(1 for err in recent_errors if err.severity == e.severity) 
                                    for e in recent_errors},
            'unresolved_errors': len([e for e in recent_errors if not e.resolved])
        }

class SystemMonitor:
    """System monitoring and health checks"""
    
    def __init__(self, logger: ProductionLogger):
        self.logger = logger
        self.metrics_history = []
        self.health_status = SystemStatus.HEALTHY
        self.monitoring_active = False
        self.monitor_thread = None
        
    def start_monitoring(self, interval: int = 30):
        """Start system monitoring"""
        self.monitoring_active = True
        self.monitor_thread = threading.Thread(target=self._monitor_loop, args=(interval,))
        self.monitor_thread.daemon = True
        self.monitor_thread.start()
        self.logger.log(LogLevel.INFO, "System monitoring started")
    
    def stop_monitoring(self):
        """Stop system monitoring"""
        self.monitoring_active = False
        if self.monitor_thread:
            self.monitor_thread.join()
        self.logger.log(LogLevel.INFO, "System monitoring stopped")
    
    def _monitor_loop(self, interval: int):
        """Main monitoring loop"""
        while self.monitoring_active:
            try:
                metrics = self._collect_metrics()
                self.metrics_history.append(metrics)
                
                # Keep only last 1000 metrics
                if len(self.metrics_history) > 1000:
                    self.metrics_history = self.metrics_history[-1000:]
                
                # Check health status
                self._check_health_status(metrics)
                
                time.sleep(interval)
                
            except Exception as e:
                self.logger.log_error(e, "system_monitor")
                time.sleep(interval)
    
    def _collect_metrics(self) -> SystemMetrics:
        """Collect system metrics"""
        try:
            # CPU usage
            cpu_usage = psutil.cpu_percent(interval=1)
            
            # Memory usage
            memory = psutil.virtual_memory()
            memory_usage = memory.percent
            
            # Disk usage
            disk = psutil.disk_usage('/')
            disk_usage = (disk.used / disk.total) * 100
            
            # Calculate requests per second (simplified)
            current_time = time.time()
            if len(self.metrics_history) > 0:
                time_diff = current_time - self.metrics_history[-1].timestamp
                requests_per_second = 1.0 / max(time_diff, 1.0)
            else:
                requests_per_second = 0.0
            
            # Calculate error rate
            recent_errors = [m for m in self.metrics_history[-10:] if m.error_rate > 0]
            error_rate = sum(m.error_rate for m in recent_errors) / max(len(recent_errors), 1)
            
            # Calculate response time
            recent_response_times = [m.response_time for m in self.metrics_history[-10:]]
            avg_response_time = sum(recent_response_times) / max(len(recent_response_times), 1)
            
            return SystemMetrics(
                timestamp=current_time,
                cpu_usage=cpu_usage,
                memory_usage=memory_usage,
                disk_usage=disk_usage,
                active_connections=1,  # Simplified
                requests_per_second=requests_per_second,
                error_rate=error_rate,
                response_time=avg_response_time,
                queue_size=0  # Simplified
            )
            
        except Exception as e:
            self.logger.log_error(e, "metrics_collection")
            return SystemMetrics(
                timestamp=time.time(),
                cpu_usage=0.0,
                memory_usage=0.0,
                disk_usage=0.0,
                active_connections=0,
                requests_per_second=0.0,
                error_rate=0.0,
                response_time=0.0,
                queue_size=0
            )
    
    def _check_health_status(self, metrics: SystemMetrics):
        """Check system health status"""
        previous_status = self.health_status
        
        # Check CPU usage
        if metrics.cpu_usage > 90:
            self.health_status = SystemStatus.CRITICAL
        elif metrics.cpu_usage > 80:
            self.health_status = SystemStatus.WARNING
        
        # Check memory usage
        if metrics.memory_usage > 95:
            self.health_status = SystemStatus.CRITICAL
        elif metrics.memory_usage > 85:
            self.health_status = SystemStatus.WARNING
        
        # Check disk usage
        if metrics.disk_usage > 95:
            self.health_status = SystemStatus.CRITICAL
        elif metrics.disk_usage > 85:
            self.health_status = SystemStatus.WARNING
        
        # Check error rate
        if metrics.error_rate > 0.1:
            self.health_status = SystemStatus.CRITICAL
        elif metrics.error_rate > 0.05:
            self.health_status = SystemStatus.WARNING
        
        # If all checks pass, system is healthy
        if (metrics.cpu_usage < 80 and metrics.memory_usage < 85 and 
            metrics.disk_usage < 85 and metrics.error_rate < 0.05):
            self.health_status = SystemStatus.HEALTHY
        
        # Log status changes
        if self.health_status != previous_status:
            self.logger.log(LogLevel.WARNING, f"System status changed: {previous_status.value} -> {self.health_status.value}")
    
    def get_health_status(self) -> Dict[str, Any]:
        """Get current health status"""
        if not self.metrics_history:
            return {"status": "unknown", "message": "No metrics available"}
        
        latest_metrics = self.metrics_history[-1]
        
        return {
            "status": self.health_status.value,
            "timestamp": latest_metrics.timestamp,
            "cpu_usage": latest_metrics.cpu_usage,
            "memory_usage": latest_metrics.memory_usage,
            "disk_usage": latest_metrics.disk_usage,
            "error_rate": latest_metrics.error_rate,
            "response_time": latest_metrics.response_time
        }

class SecurityManager:
    """Security management system"""
    
    def __init__(self, logger: ProductionLogger):
        self.logger = logger
        self.security_events = []
        self.blocked_ips = set()
        self.rate_limits = {}
        self.api_keys = {}
        self.jwt_secret = secrets.token_urlsafe(32)
        
    def generate_api_key(self, user_id: str) -> str:
        """Generate API key for user"""
        api_key = secrets.token_urlsafe(32)
        self.api_keys[api_key] = {
            'user_id': user_id,
            'created': datetime.now().isoformat(),
            'last_used': None,
            'active': True
        }
        
        self.logger.log(LogLevel.INFO, f"API key generated for user {user_id}")
        return api_key
    
    def validate_api_key(self, api_key: str) -> bool:
        """Validate API key"""
        if api_key not in self.api_keys:
            self._log_security_event("invalid_api_key", None, None, "Invalid API key used")
            return False
        
        key_data = self.api_keys[api_key]
        if not key_data['active']:
            self._log_security_event("inactive_api_key", key_data['user_id'], None, "Inactive API key used")
            return False
        
        # Update last used time
        key_data['last_used'] = datetime.now().isoformat()
        return True
    
    def check_rate_limit(self, user_id: str, endpoint: str, limit: int = 100) -> bool:
        """Check rate limit for user and endpoint"""
        key = f"{user_id}:{endpoint}"
        current_time = time.time()
        
        if key not in self.rate_limits:
            self.rate_limits[key] = []
        
        # Remove old entries (older than 1 hour)
        self.rate_limits[key] = [t for t in self.rate_limits[key] if current_time - t < 3600]
        
        # Check if limit exceeded
        if len(self.rate_limits[key]) >= limit:
            self._log_security_event("rate_limit_exceeded", user_id, None, 
                                   f"Rate limit exceeded for {endpoint}")
            return False
        
        # Add current request
        self.rate_limits[key].append(current_time)
        return True
    
    def check_ip_blocklist(self, ip_address: str) -> bool:
        """Check if IP is blocked"""
        if ip_address in self.blocked_ips:
            self._log_security_event("blocked_ip_access", None, ip_address, 
                                   f"Blocked IP attempted access: {ip_address}")
            return False
        return True
    
    def block_ip(self, ip_address: str, reason: str):
        """Block an IP address"""
        self.blocked_ips.add(ip_address)
        self._log_security_event("ip_blocked", None, ip_address, f"IP blocked: {reason}")
        self.logger.log(LogLevel.WARNING, f"IP {ip_address} blocked: {reason}")
    
    def _log_security_event(self, event_type: str, user_id: str, ip_address: str, description: str):
        """Log a security event"""
        event = SecurityEvent(
            event_id=str(uuid.uuid4()),
            timestamp=datetime.now().isoformat(),
            event_type=event_type,
            user_id=user_id,
            ip_address=ip_address,
            description=description,
            severity="high" if event_type in ["ip_blocked", "invalid_api_key"] else "medium"
        )
        
        self.security_events.append(event)
        self.logger.log(LogLevel.WARNING, f"Security event: {event_type} - {description}")
    
    def get_security_summary(self, hours: int = 24) -> Dict[str, Any]:
        """Get security summary for specified hours"""
        cutoff_time = datetime.now() - timedelta(hours=hours)
        recent_events = [e for e in self.security_events if datetime.fromisoformat(e.timestamp) > cutoff_time]
        
        return {
            'total_events': len(recent_events),
            'event_types': {e.event_type: sum(1 for evt in recent_events if evt.event_type == e.event_type) 
                           for e in recent_events},
            'blocked_ips': len(self.blocked_ips),
            'active_api_keys': len([k for k in self.api_keys.values() if k['active']])
        }

class ErrorHandler:
    """Comprehensive error handling system"""
    
    def __init__(self, logger: ProductionLogger):
        self.logger = logger
        self.error_handlers = {}
        self.retry_attempts = {}
        self.circuit_breakers = {}
        
    def register_error_handler(self, error_type: type, handler: Callable):
        """Register error handler for specific error type"""
        self.error_handlers[error_type] = handler
    
    def handle_error(self, error: Exception, context: Dict[str, Any] = None) -> Any:
        """Handle an error with registered handlers"""
        error_type = type(error)
        
        # Log the error
        self.logger.log_error(error, context.get('user_id') if context else None)
        
        # Check for registered handler
        if error_type in self.error_handlers:
            try:
                return self.error_handlers[error_type](error, context)
            except Exception as handler_error:
                self.logger.log_error(handler_error, "error_handler")
        
        # Default error handling
        return self._default_error_handler(error, context)
    
    def _default_error_handler(self, error: Exception, context: Dict[str, Any] = None) -> Dict[str, Any]:
        """Default error handler"""
        return {
            'success': False,
            'error': str(error),
            'error_type': type(error).__name__,
            'timestamp': datetime.now().isoformat(),
            'context': context or {}
        }
    
    def retry_with_backoff(self, func: Callable, max_retries: int = 3, 
                          backoff_factor: float = 2.0, *args, **kwargs):
        """Retry function with exponential backoff"""
        for attempt in range(max_retries + 1):
            try:
                return func(*args, **kwargs)
            except Exception as e:
                if attempt == max_retries:
                    self.logger.log_error(e, "retry_exhausted")
                    raise
                
                wait_time = backoff_factor ** attempt
                self.logger.log(LogLevel.WARNING, f"Retry attempt {attempt + 1}/{max_retries} after {wait_time}s")
                time.sleep(wait_time)

class ScalabilityManager:
    """Scalability and load management"""
    
    def __init__(self, logger: ProductionLogger, max_workers: int = 10):
        self.logger = logger
        self.max_workers = max_workers
        self.thread_pool = ThreadPoolExecutor(max_workers=max_workers)
        self.request_queue = queue.Queue()
        self.active_requests = 0
        self.max_concurrent_requests = 100
        
    def submit_task(self, func: Callable, *args, **kwargs):
        """Submit task to thread pool"""
        if self.active_requests >= self.max_concurrent_requests:
            raise Exception("Maximum concurrent requests exceeded")
        
        self.active_requests += 1
        
        def task_wrapper():
            try:
                result = func(*args, **kwargs)
                return result
            except Exception as e:
                self.logger.log_error(e, "thread_pool_task")
                raise
            finally:
                self.active_requests -= 1
        
        return self.thread_pool.submit(task_wrapper)
    
    def get_load_status(self) -> Dict[str, Any]:
        """Get current load status"""
        return {
            'active_requests': self.active_requests,
            'max_concurrent_requests': self.max_concurrent_requests,
            'queue_size': self.request_queue.qsize(),
            'max_workers': self.max_workers,
            'load_percentage': (self.active_requests / self.max_concurrent_requests) * 100
        }
    
    def shutdown(self):
        """Shutdown thread pool"""
        self.thread_pool.shutdown(wait=True)
        self.logger.log(LogLevel.INFO, "Thread pool shutdown completed")

class ProductionSystem:
    """Main production system coordinator"""
    
    def __init__(self, config: Dict[str, Any] = None):
        self.config = config or {}
        self.logger = ProductionLogger(
            log_level=LogLevel(self.config.get('log_level', 'INFO')),
            log_file=self.config.get('log_file', 'rust_builder.log')
        )
        self.monitor = SystemMonitor(self.logger)
        self.security = SecurityManager(self.logger)
        self.error_handler = ErrorHandler(self.logger)
        self.scalability = ScalabilityManager(self.logger)
        self.startup_time = datetime.now()
        
        # Setup signal handlers
        signal.signal(signal.SIGINT, self._signal_handler)
        signal.signal(signal.SIGTERM, self._signal_handler)
        
        # Register cleanup
        atexit.register(self.cleanup)
        
        self.logger.log(LogLevel.INFO, "Production system initialized")
    
    def start(self):
        """Start the production system"""
        try:
            # Start monitoring
            self.monitor.start_monitoring()
            
            # Register error handlers
            self._register_error_handlers()
            
            self.logger.log(LogLevel.INFO, "Production system started successfully")
            
        except Exception as e:
            self.logger.log_error(e, "system_startup")
            raise
    
    def stop(self):
        """Stop the production system"""
        try:
            # Stop monitoring
            self.monitor.stop_monitoring()
            
            # Shutdown scalability manager
            self.scalability.shutdown()
            
            self.logger.log(LogLevel.INFO, "Production system stopped")
            
        except Exception as e:
            self.logger.log_error(e, "system_shutdown")
    
    def cleanup(self):
        """Cleanup resources"""
        self.stop()
    
    def _signal_handler(self, signum, frame):
        """Handle shutdown signals"""
        self.logger.log(LogLevel.INFO, f"Received signal {signum}, shutting down...")
        self.stop()
        sys.exit(0)
    
    def _register_error_handlers(self):
        """Register error handlers"""
        # Connection error handler
        self.error_handler.register_error_handler(
            ConnectionError,
            lambda e, ctx: {"success": False, "error": "Connection failed", "retry": True}
        )
        
        # Timeout error handler
        self.error_handler.register_error_handler(
            TimeoutError,
            lambda e, ctx: {"success": False, "error": "Operation timed out", "retry": True}
        )
        
        # Validation error handler
        self.error_handler.register_error_handler(
            ValueError,
            lambda e, ctx: {"success": False, "error": "Invalid input", "retry": False}
        )
    
    def get_system_status(self) -> Dict[str, Any]:
        """Get comprehensive system status"""
        return {
            'status': 'running',
            'uptime': (datetime.now() - self.startup_time).total_seconds(),
            'health': self.monitor.get_health_status(),
            'security': self.security.get_security_summary(),
            'load': self.scalability.get_load_status(),
            'errors': self.logger.get_error_summary()
        }

# Example usage and testing
async def test_production_system():
    """Test the production system"""
    print("🧪 TESTING PRODUCTION SYSTEM")
    print("=" * 40)
    
    try:
        # Create production system
        config = {
            'log_level': 'INFO',
            'log_file': 'test_production.log'
        }
        system = ProductionSystem(config)
        
        # Start system
        print("1️⃣ Starting production system...")
        system.start()
        
        # Test error handling
        print("\n2️⃣ Testing error handling...")
        try:
            raise ValueError("Test error")
        except Exception as e:
            result = system.error_handler.handle_error(e, {'user_id': 'test_user'})
            print(f"✅ Error handled: {result['success']}")
        
        # Test security
        print("\n3️⃣ Testing security...")
        api_key = system.security.generate_api_key("test_user")
        is_valid = system.security.validate_api_key(api_key)
        print(f"✅ API key validation: {is_valid}")
        
        # Test scalability
        print("\n4️⃣ Testing scalability...")
        def test_task():
            time.sleep(0.1)
            return "Task completed"
        
        future = system.scalability.submit_task(test_task)
        result = future.result()
        print(f"✅ Task result: {result}")
        
        # Get system status
        print("\n5️⃣ Getting system status...")
        status = system.get_system_status()
        print(f"✅ System status: {status['status']}")
        print(f"   Health: {status['health']['status']}")
        print(f"   Uptime: {status['uptime']:.1f}s")
        
        # Stop system
        print("\n6️⃣ Stopping production system...")
        system.stop()
        
        print("\n🎉 PRODUCTION SYSTEM TEST COMPLETED SUCCESSFULLY!")
        return True
        
    except Exception as e:
        print(f"❌ Production system test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    asyncio.run(test_production_system())
