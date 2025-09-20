#!/usr/bin/env python3
"""
File Monitor - Watches for changes in base files
"""

import asyncio
import logging
from pathlib import Path
from typing import Callable, Optional, Set
from datetime import datetime
import hashlib

logger = logging.getLogger(__name__)

class BaseFileMonitor:
    """Monitors base files for changes and triggers learning"""
    
    def __init__(self, bases_path: str, callback: Callable):
        self.bases_path = Path(bases_path)
        self.callback = callback
        self.running = False
        self.processed_files: Set[str] = set()
        self.file_hashes: dict = {}
        self.monitor_task: Optional[asyncio.Task] = None
        
    def start(self):
        """Start monitoring files"""
        self.running = True
        logger.info(f"📁 Starting file monitor for {self.bases_path}")
        
        # Initial scan
        self._initial_scan()
        
        # Start async monitoring
        try:
            loop = asyncio.get_event_loop()
            self.monitor_task = loop.create_task(self._monitor_loop())
        except RuntimeError:
            # If no event loop is running, we'll do synchronous monitoring
            logger.info("No event loop available - using synchronous mode")
    
    def stop(self):
        """Stop monitoring files"""
        self.running = False
        if self.monitor_task:
            self.monitor_task.cancel()
        logger.info("📁 File monitor stopped")
    
    def _initial_scan(self):
        """Perform initial scan of existing files"""
        if not self.bases_path.exists():
            logger.warning(f"Bases path does not exist: {self.bases_path}")
            self.bases_path.mkdir(parents=True, exist_ok=True)
            return
        
        json_files = list(self.bases_path.glob("*.json"))
        logger.info(f"Found {len(json_files)} JSON files in initial scan")
        
        for file_path in json_files:
            file_hash = self._get_file_hash(file_path)
            if file_hash:
                self.file_hashes[str(file_path)] = file_hash
                self.processed_files.add(str(file_path))
    
    def _get_file_hash(self, file_path: Path) -> Optional[str]:
        """Get hash of file contents"""
        try:
            with open(file_path, 'rb') as f:
                return hashlib.sha256(f.read()).hexdigest()
        except Exception as e:
            logger.error(f"Failed to hash file {file_path}: {e}")
            return None
    
    async def _monitor_loop(self):
        """Main monitoring loop"""
        while self.running:
            try:
                await self._check_for_changes()
                await asyncio.sleep(5)  # Check every 5 seconds
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Monitor loop error: {e}")
                await asyncio.sleep(5)
    
    async def _check_for_changes(self):
        """Check for new or modified files"""
        if not self.bases_path.exists():
            return
        
        current_files = set(str(p) for p in self.bases_path.glob("*.json"))
        
        # Check for new files
        new_files = current_files - self.processed_files
        for file_path in new_files:
            logger.info(f"📄 New file detected: {Path(file_path).name}")
            await self._process_file(file_path)
        
        # Check for modified files
        for file_path in current_files & self.processed_files:
            current_hash = self._get_file_hash(Path(file_path))
            if current_hash and current_hash != self.file_hashes.get(file_path):
                logger.info(f"📝 Modified file detected: {Path(file_path).name}")
                await self._process_file(file_path)
    
    async def _process_file(self, file_path: str):
        """Process a new or modified file"""
        try:
            # Update tracking
            file_hash = self._get_file_hash(Path(file_path))
            if file_hash:
                self.file_hashes[file_path] = file_hash
                self.processed_files.add(file_path)
            
            # Call the callback
            if asyncio.iscoroutinefunction(self.callback):
                await self.callback(file_path)
            else:
                self.callback(file_path)
                
        except Exception as e:
            logger.error(f"Failed to process file {file_path}: {e}")
    
    def get_stats(self) -> dict:
        """Get monitoring statistics"""
        return {
            "monitored_path": str(self.bases_path),
            "files_tracked": len(self.processed_files),
            "running": self.running,
            "last_check": datetime.now().isoformat()
        }
