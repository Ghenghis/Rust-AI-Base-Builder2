#!/usr/bin/env python3
"""
Final cleanup script for remaining root directory files
Organizes files safely without breaking dependencies
"""

import os
import shutil
import json
from pathlib import Path
from typing import List, Dict, Set

class FileOrganizer:
    """Organizes project files into proper directory structure"""
    
    def __init__(self, base_path: str = "."):
        self.base_path = Path(base_path)
        self.report = {
            'moved_files': [],
            'kept_files': [],
            'errors': []
        }
    
    def organize_all_files(self) -> Dict:
        """Main method to organize all remaining files"""
        print("Starting final cleanup and organization...")
        
        keep_in_root = self._get_files_to_keep_in_root()
        move_to_scripts = self._get_files_for_scripts()
        move_to_tests = self._get_files_for_tests()
        move_to_ai = self._get_files_for_ai()
        move_to_legacy = self._get_files_for_legacy()
        
        self._ensure_target_directories()
        
        # Process each category
        self._move_files_to_scripts(move_to_scripts)
        self._move_files_to_tests(move_to_tests)
        self._move_files_to_ai(move_to_ai)
        self._move_files_to_legacy(move_to_legacy)
        
        self._save_report()
        return self.report
    
    def _get_files_to_keep_in_root(self) -> Set[str]:
        """Get list of files that must stay in root directory"""
        return {
            # Core entry points
            'main.py', 'train_ml_models.py', 'complete_websocket_server.py',
            'working_ai_builder.py', 'rust_base_builder_interface.py',
            'ml_api_server.py', 'ml_framework.py',
            
            # Configuration files
            'package.json', 'package-lock.json', 'tsconfig.json',
            'tsconfig.node.json', 'vite.config.mjs', '.eslintrc.cjs',
            'requirements.txt', 'requirements_fixed.txt',
            
            # Docker files
            'Dockerfile', 'docker-compose.yml', 'docker-compose.prod.yml',
            'docker-compose.high-performance.yml', '.dockerignore',
            
            # Documentation
            'README.md', 'QUICK_START_GUIDE.md', 'DOCKER_GUIDE.md',
            'WASM-README.md', 'PROJECT_COMPLETION_TODO.md',
            
            # Data files
            'index.html', 'learned_patterns.json', 'STATUS_REPORT.json',
            'STATUS_REPORT_UPDATED.json', 'test_results.json', 'cleanup_report.json',
            
            # Git files
            '.gitignore'
        }
    
    def _get_files_for_scripts(self) -> Set[str]:
        """Get files that should be moved to scripts directory"""
        return {
            'build_wasm.py', 'base_export_import.py', 'build-wasm.js'
        }
    
    def _get_files_for_tests(self) -> Set[str]:
        """Get files that should be moved to tests directory"""
        return {
            'test_ai_builder.py', 'test_complete_system.py', 'test_ml_models.py',
            'test_websocket.py', 'test_different_base_types.py'
        }
    
    def _get_files_for_ai(self) -> Set[str]:
        """Get files that should be moved to src/ai directory"""
        return {
            'ai_builder.py', 'ai_optimization.py', 'ai_rust_builder.py',
            'plugin_pattern_learning.py', 'enhanced_debugging_system.py'
        }
    
    def _get_files_for_legacy(self) -> Set[str]:
        """Get files that should be moved to archive/legacy-scripts"""
        return {
            'COMPLETE_100_PERCENT.py', 'COMPLETE_ALL_PHASES.py',
            'COMPLETE_FIX_AND_TEST.py', 'VALIDATION_COMPLETE.py'
        }
    
    def _ensure_target_directories(self) -> None:
        """Create target directories if they don't exist"""
        directories = [
            'scripts/utilities',
            'tests',
            'src/ai',
            'archive/legacy-scripts'
        ]
        
        for directory in directories:
            (self.base_path / directory).mkdir(parents=True, exist_ok=True)
    
    def _move_files_to_scripts(self, files_to_move: Set[str]) -> None:
        """Move files to scripts/utilities directory"""
        target_dir = self.base_path / 'scripts' / 'utilities'
        self._move_files_to_directory(files_to_move, target_dir, 'scripts/utilities')
    
    def _move_files_to_tests(self, files_to_move: Set[str]) -> None:
        """Move files to tests directory"""
        target_dir = self.base_path / 'tests'
        self._move_files_to_directory(files_to_move, target_dir, 'tests')
    
    def _move_files_to_ai(self, files_to_move: Set[str]) -> None:
        """Move files to src/ai directory"""
        target_dir = self.base_path / 'src' / 'ai'
        self._move_files_to_directory(files_to_move, target_dir, 'src/ai')
    
    def _move_files_to_legacy(self, files_to_move: Set[str]) -> None:
        """Move files to archive/legacy-scripts directory"""
        target_dir = self.base_path / 'archive' / 'legacy-scripts'
        self._move_files_to_directory(files_to_move, target_dir, 'archive/legacy-scripts')
    
    def _move_files_to_directory(self, files_to_move: Set[str], target_dir: Path, target_name: str) -> None:
        """Move specified files to target directory"""
        for filename in files_to_move:
            source_path = self.base_path / filename
            
            if source_path.exists():
                try:
                    target_path = target_dir / filename
                    shutil.move(str(source_path), str(target_path))
                    
                    self.report['moved_files'].append({
                        'file': filename,
                        'from': str(source_path),
                        'to': str(target_path),
                        'category': target_name
                    })
                    print(f"Moved {filename} to {target_name}/")
                    
                except Exception as e:
                    error_msg = f"Error moving {filename}: {e}"
                    self.report['errors'].append(error_msg)
                    print(f"ERROR: {error_msg}")
    
    def _save_report(self) -> None:
        """Save organization report to file"""
        report_path = self.base_path / 'final_cleanup_report.json'
        
        with open(report_path, 'w') as f:
            json.dump(self.report, f, indent=2)
        
        print(f"Organization report saved to: {report_path}")

def main():
    """Main function to run file organization"""
    print("="*60)
    print("FINAL PROJECT CLEANUP AND ORGANIZATION")
    print("="*60)
    print()
    
    try:
        organizer = FileOrganizer()
        report = organizer.organize_all_files()
        
        print("\n" + "="*60)
        print("CLEANUP COMPLETED!")
        print("="*60)
        print(f"Files moved: {len(report['moved_files'])}")
        print(f"Errors encountered: {len(report['errors'])}")
        
        if report['errors']:
            print("\nErrors:")
            for error in report['errors']:
                print(f"  - {error}")
        
        print("\nProject structure is now organized and ready!")
        return 0
        
    except Exception as e:
        print(f"ERROR: Cleanup failed: {e}")
        return 1

if __name__ == "__main__":
    exit(main())
