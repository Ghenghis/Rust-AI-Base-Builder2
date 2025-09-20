#!/usr/bin/env python3
"""
Codebase cleanup script - Fixed version
Organizes files into proper directories and removes duplicates safely
"""

import os
import shutil
import json
from pathlib import Path
from typing import List, Dict, Set

class CodebaseOrganizer:
    """Organizes codebase files and removes duplicates safely"""
    
    def __init__(self, base_path: str = "."):
        self.base_path = Path(base_path)
        self.report = {
            'organized_files': [],
            'removed_duplicates': [],
            'errors': []
        }
    
    def organize_codebase(self) -> Dict:
        """Main method to organize the entire codebase"""
        print("Starting codebase organization...")
        
        self._create_directory_structure()
        self._organize_documentation()
        self._organize_scripts()
        self._organize_tests()
        self._remove_duplicates()
        
        self._save_report()
        return self.report
    
    def _create_directory_structure(self) -> None:
        """Create the target directory structure"""
        directories = [
            'docs',
            'scripts/setup',
            'scripts/utilities', 
            'scripts/maintenance',
            'tests',
            'archive/legacy-docs',
            'archive/legacy-scripts'
        ]
        
        for directory in directories:
            (self.base_path / directory).mkdir(parents=True, exist_ok=True)
    
    def _organize_documentation(self) -> None:
        """Organize documentation files"""
        doc_files = self._get_documentation_files()
        legacy_docs = self._get_legacy_documentation()
        
        self._move_files_to_directory(doc_files, 'docs')
        self._move_files_to_directory(legacy_docs, 'archive/legacy-docs')
    
    def _organize_scripts(self) -> None:
        """Organize script files into appropriate subdirectories"""
        setup_scripts = self._get_setup_scripts()
        utility_scripts = self._get_utility_scripts()
        maintenance_scripts = self._get_maintenance_scripts()
        
        self._move_files_to_directory(setup_scripts, 'scripts/setup')
        self._move_files_to_directory(utility_scripts, 'scripts/utilities')
        self._move_files_to_directory(maintenance_scripts, 'scripts/maintenance')
    
    def _organize_tests(self) -> None:
        """Organize test files"""
        test_files = self._get_test_files()
        self._move_files_to_directory(test_files, 'tests')
    
    def _remove_duplicates(self) -> None:
        """Remove duplicate files safely"""
        duplicates = self._identify_duplicates()
        
        for duplicate in duplicates:
            try:
                duplicate_path = self.base_path / duplicate
                if duplicate_path.exists():
                    duplicate_path.unlink()
                    self.report['removed_duplicates'].append(duplicate)
                    print(f"Removed duplicate: {duplicate}")
            except Exception as e:
                error_msg = f"Error removing {duplicate}: {e}"
                self.report['errors'].append(error_msg)
                print(f"ERROR: {error_msg}")
    
    def _get_documentation_files(self) -> Set[str]:
        """Get current documentation files to keep in docs/"""
        return {
            'AI-framework-rust-Base-Builder.md',
            'ML_DEVELOPER_GUIDE.md',
            'OPERATIONAL_RUNBOOK.md'
        }
    
    def _get_legacy_documentation(self) -> Set[str]:
        """Get legacy documentation files"""
        return {
            'AI_BASE_BUILDING_CAPABILITIES.md',
            'CODEBASE_STATUS_CRITICAL.md',
            'COMPLETION_STATUS.md',
            'PROJECT_100_PERCENT_COMPLETE.md',
            'DOCKER_PROJECT_COMPLETE.md'
        }
    
    def _get_setup_scripts(self) -> Set[str]:
        """Get setup-related scripts"""
        return {
            'COMPLETE_PROJECT_SETUP.bat',
            'COMPLETE_SETUP.bat',
            'START_COMPLETE.bat'
        }
    
    def _get_utility_scripts(self) -> Set[str]:
        """Get utility scripts"""
        return {
            'base_export_import.py',
            'build_wasm.py',
            'build-wasm.js'
        }
    
    def _get_maintenance_scripts(self) -> Set[str]:
        """Get maintenance scripts"""
        return {
            'EMERGENCY_FIX.bat',
            'FINAL_VALIDATION.bat',
            'FIX_ALL.bat'
        }
    
    def _get_test_files(self) -> Set[str]:
        """Get test files"""
        return {
            'test_ai_builder.py',
            'test_complete_system.py',
            'test_ml_models.py',
            'test_websocket.py'
        }
    
    def _identify_duplicates(self) -> Set[str]:
        """Identify duplicate files that can be safely removed"""
        return {
            'COMPLETE_100_PERCENT.py',  # Duplicate of script in archive
            'VALIDATION_COMPLETE.py',   # Duplicate validation script
            'old_main.py',             # Old version of main.py
            'backup_*.py'              # Any backup files
        }
    
    def _move_files_to_directory(self, files: Set[str], target_dir: str) -> None:
        """Move files to specified directory"""
        target_path = self.base_path / target_dir
        
        for filename in files:
            source_path = self.base_path / filename
            
            if source_path.exists():
                try:
                    destination = target_path / filename
                    shutil.move(str(source_path), str(destination))
                    
                    self.report['organized_files'].append({
                        'file': filename,
                        'moved_to': target_dir
                    })
                    print(f"Moved {filename} to {target_dir}/")
                    
                except Exception as e:
                    error_msg = f"Error moving {filename}: {e}"
                    self.report['errors'].append(error_msg)
                    print(f"ERROR: {error_msg}")
    
    def _save_report(self) -> None:
        """Save organization report"""
        report_path = self.base_path / 'cleanup_report.json'
        
        with open(report_path, 'w') as f:
            json.dump(self.report, f, indent=2)
        
        print(f"Cleanup report saved to: {report_path}")

def main():
    """Main function"""
    print("="*60)
    print("CODEBASE CLEANUP AND ORGANIZATION")
    print("="*60)
    print()
    
    try:
        organizer = CodebaseOrganizer()
        report = organizer.organize_codebase()
        
        print("\n" + "="*60)
        print("CLEANUP COMPLETED!")
        print("="*60)
        print(f"Files organized: {len(report['organized_files'])}")
        print(f"Duplicates removed: {len(report['removed_duplicates'])}")
        print(f"Errors: {len(report['errors'])}")
        
        return 0
        
    except Exception as e:
        print(f"ERROR: {e}")
        return 1

if __name__ == "__main__":
    exit(main())
