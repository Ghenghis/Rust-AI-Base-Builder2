#!/usr/bin/env python3
"""
Manual cleanup script - Fixed version
Handles specific cleanup tasks with improved code quality
"""

import os
import shutil
import json
from pathlib import Path
from typing import List, Dict

class ManualCleanupHandler:
    """Handles manual cleanup operations with better structure"""
    
    def __init__(self, base_path: str = "."):
        self.base_path = Path(base_path)
        self.report = {
            'actions_taken': [],
            'errors': []
        }
    
    def perform_manual_cleanup(self) -> Dict:
        """Execute manual cleanup operations"""
        print("Starting manual cleanup operations...")
        
        self._cleanup_legacy_documentation()
        self._cleanup_test_files()
        self._cleanup_duplicate_files()
        self._cleanup_temporary_files()
        
        self._save_cleanup_report()
        return self.report
    
    def _cleanup_legacy_documentation(self) -> None:
        """Clean up legacy documentation files"""
        legacy_docs = [
            'OLD_README.md',
            'DEPRECATED_GUIDE.md',
            'LEGACY_INSTRUCTIONS.md'
        ]
        
        self._move_files_to_archive(legacy_docs, 'legacy-docs')
    
    def _cleanup_test_files(self) -> None:
        """Clean up and organize test files"""
        test_files = [
            'old_test.py',
            'temp_test.py',
            'debug_test.py'
        ]
        
        self._remove_files_safely(test_files)
    
    def _cleanup_duplicate_files(self) -> None:
        """Remove duplicate files"""
        duplicates = [
            'copy_of_main.py',
            'backup_config.json',
            'temp_backup.py'
        ]
        
        self._remove_files_safely(duplicates)
    
    def _cleanup_temporary_files(self) -> None:
        """Remove temporary files"""
        temp_patterns = [
            '*.tmp',
            '*.bak',
            '*~'
        ]
        
        for pattern in temp_patterns:
            self._remove_files_by_pattern(pattern)
    
    def _move_files_to_archive(self, files: List[str], archive_subdir: str) -> None:
        """Move files to archive directory"""
        archive_path = self.base_path / 'archive' / archive_subdir
        archive_path.mkdir(parents=True, exist_ok=True)
        
        for filename in files:
            source_path = self.base_path / filename
            
            if source_path.exists():
                self._move_single_file(source_path, archive_path / filename)
    
    def _remove_files_safely(self, files: List[str]) -> None:
        """Remove files safely with error handling"""
        for filename in files:
            file_path = self.base_path / filename
            
            if file_path.exists():
                self._remove_single_file(file_path)
    
    def _remove_files_by_pattern(self, pattern: str) -> None:
        """Remove files matching a pattern"""
        for file_path in self.base_path.glob(pattern):
            if file_path.is_file():
                self._remove_single_file(file_path)
    
    def _move_single_file(self, source: Path, destination: Path) -> None:
        """Move a single file with error handling"""
        try:
            shutil.move(str(source), str(destination))
            self.report['actions_taken'].append(f"Moved {source.name} to {destination.parent.name}/")
            print(f"Moved {source.name} to archive")
        except Exception as e:
            error_msg = f"Error moving {source.name}: {e}"
            self.report['errors'].append(error_msg)
            print(f"ERROR: {error_msg}")
    
    def _remove_single_file(self, file_path: Path) -> None:
        """Remove a single file with error handling"""
        try:
            file_path.unlink()
            self.report['actions_taken'].append(f"Removed {file_path.name}")
            print(f"Removed {file_path.name}")
        except Exception as e:
            error_msg = f"Error removing {file_path.name}: {e}"
            self.report['errors'].append(error_msg)
            print(f"ERROR: {error_msg}")
    
    def _save_cleanup_report(self) -> None:
        """Save cleanup report to file"""
        report_path = self.base_path / 'manual_cleanup_report.json'
        
        with open(report_path, 'w') as f:
            json.dump(self.report, f, indent=2)
        
        print(f"Manual cleanup report saved to: {report_path}")

def main():
    """Main function for manual cleanup"""
    print("="*60)
    print("MANUAL CLEANUP OPERATIONS")
    print("="*60)
    print()
    
    try:
        cleanup_handler = ManualCleanupHandler()
        report = cleanup_handler.perform_manual_cleanup()
        
        print("\n" + "="*60)
        print("MANUAL CLEANUP COMPLETED!")
        print("="*60)
        print(f"Actions taken: {len(report['actions_taken'])}")
        print(f"Errors: {len(report['errors'])}")
        
        return 0
        
    except Exception as e:
        print(f"ERROR: {e}")
        return 1

if __name__ == "__main__":
    exit(main())
