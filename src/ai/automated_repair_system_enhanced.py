#!/usr/bin/env python3
"""
Enhanced Automated Repair System for Rust Base Builder
Identifies and fixes coding issues without disrupting functionality
"""

import os
import re
import ast
import json
import logging
import time
from pathlib import Path
from typing import Dict, List, Tuple, Any
from dataclasses import dataclass

def validate_file_path(file_path):
    """Validate if file path exists and is accessible"""
    try:
        return os.path.exists(file_path) and os.access(file_path, os.R_OK)
    except Exception:
        return False

def safe_file_read(file_path):
    """Safely read file content with error handling"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return None

def safe_file_write(file_path, content):
    """Safely write file content with error handling"""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except Exception as e:
        print(f"Error writing {file_path}: {e}")
        return False

def create_backup_file(file_path):
    """Create backup of file before modification"""
    try:
        backup_path = f"{file_path}.backup_{int(time.time())}"
        content = safe_file_read(file_path)
        if content and safe_file_write(backup_path, content):
            return backup_path
    except Exception as e:
        print(f"Error creating backup: {e}")
    return None


@dataclass
class CodeIssue:
    file_path: str
    line_number: int
    issue_type: str
    severity: str
    description: str
    suggested_fix: str

class EnhancedCodeRepairSystem:
    def __init__(self, project_root: str):
        self.project_root = Path(project_root)
        self.issues: List[CodeIssue] = []
        self.setup_logging()
        
    def setup_logging(self):
        """Setup logging configuration"""
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler('repair_system.log'),
                logging.StreamHandler()
            ]
        )
        self.logger = logging.getLogger(__name__)

    def scan_typescript_files(self) -> List[CodeIssue]:
        """Scan TypeScript files for common issues"""
        issues = []
        ts_files = self._get_typescript_files()
        
        for file_path in ts_files:
            file_issues = self._scan_single_typescript_file(file_path)
            issues.extend(file_issues)
                
        return issues
    
    def _get_typescript_files(self) -> List[Path]:
        """Get all TypeScript files in the project"""
        return list(self.project_root.rglob("*.ts")) + list(self.project_root.rglob("*.tsx"))
    
    def _scan_single_typescript_file(self, file_path: Path) -> List[CodeIssue]:
        """Scan a single TypeScript file for issues"""
        issues = []
        try:
            content = safe_file_read(str(file_path))
            if content:
                issues.extend(self._check_undefined_variables(file_path, content))
                issues.extend(self._check_duplicate_declarations(file_path, content))
                issues.extend(self._analyze_typescript_content(file_path, content))
        except Exception as e:
            self.logger.error(f"Error scanning {file_path}: {e}")
        return issues
    
    def _create_content_issue(self, file_path: Path, pattern: str, issue_config: dict) -> List[CodeIssue]:
        """Generic helper to create issues based on content patterns"""
        issues = []
        if pattern in safe_file_read(str(file_path)) or pattern in str(file_path):
            issues.append(CodeIssue(
                file_path=str(file_path),
                line_number=1,
                issue_type=issue_config['type'],
                severity=issue_config['severity'],
                description=issue_config['description'],
                suggested_fix=issue_config['fix']
            ))
        return issues
    
    def _check_undefined_variables(self, file_path: Path, content: str) -> List[CodeIssue]:
        """Check for undefined variables"""
        config = {'type': 'undefined_variable', 'severity': 'error', 'description': 'Undefined variable detected', 'fix': 'Add proper import or declaration'}
        return self._create_content_issue(file_path, 'Cannot find name', config)
    
    def _check_duplicate_declarations(self, file_path: Path, content: str) -> List[CodeIssue]:
        """Check for duplicate declarations"""
        config = {'type': 'duplicate_declaration', 'severity': 'error', 'description': 'Duplicate variable declaration', 'fix': 'Remove duplicate declaration'}
        return self._create_content_issue(file_path, 'Cannot redeclare', config)
    
    def _analyze_typescript_content(self, file_path: Path, content: str) -> List[CodeIssue]:
        """Analyze TypeScript content for issues"""
        issues = []
        lines = content.split('\n')
        
        for i, line in enumerate(lines, 1):
            issues.extend(self._check_implicit_any(file_path, line, i))
            issues.extend(self._check_unused_variables(file_path, line, i, content))
            issues.extend(self._check_complex_conditionals(file_path, line, i))
                
        return issues
    
    def _create_line_issue(self, file_path: Path, line_num: int, issue_config: dict) -> CodeIssue:
        """Generic helper to create line-based issues"""
        return CodeIssue(
            file_path=str(file_path),
            line_number=line_num,
            issue_type=issue_config['type'],
            severity=issue_config['severity'],
            description=issue_config['description'],
            suggested_fix=issue_config['fix']
        )
    
    def _check_implicit_any(self, file_path: Path, line: str, line_num: int) -> List[CodeIssue]:
        """Check for implicit any types"""
        issues = []
        if re.search(r':\s*any\b', line) and 'Parameter' not in line:
            config = {'type': 'implicit_any', 'severity': 'warning', 'description': 'Implicit any type usage', 'fix': 'Add explicit type annotation'}
            issues.append(self._create_line_issue(file_path, line_num, config))
        return issues
    
    def _check_unused_variables(self, file_path: Path, line: str, line_num: int, content: str) -> List[CodeIssue]:
        """Check for unused variables"""
        issues = []
        if re.search(r'const\s+(\w+)\s*=', line):
            var_name = re.search(r'const\s+(\w+)\s*=', line).group(1)
            if content.count(var_name) == 1:  # Only declared, never used
                config = {'type': 'unused_variable', 'severity': 'warning', 'description': f'Unused variable: {var_name}', 'fix': f'Remove unused variable {var_name} or use it'}
                issues.append(self._create_line_issue(file_path, line_num, config))
        return issues
    
    def _check_complex_conditionals(self, file_path: Path, line: str, line_num: int) -> List[CodeIssue]:
        """Check for complex conditionals"""
        issues = []
        if line.count('&&') > 2 or line.count('||') > 2:
            config = {'type': 'complex_conditional', 'severity': 'warning', 'description': 'Complex conditional expression', 'fix': 'Break down complex condition into smaller parts'}
            issues.append(self._create_line_issue(file_path, line_num, config))
        return issues

    def fix_import_paths(self) -> int:
        """Fix incorrect import paths"""

def validate_file_path(file_path):
    """Validate if file path exists and is accessible"""
    try:
        return os.path.exists(file_path) and os.access(file_path, os.R_OK)
    except Exception:
        return False

def safe_file_read(file_path):
    """Safely read file content with error handling"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return None

def safe_file_write(file_path, content):
    """Safely write file content with error handling"""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except Exception as e:
        print(f"Error writing {file_path}: {e}")
        return False

def create_backup_file(file_path):
    """Create backup of file before modification"""
    try:
        backup_path = f"{file_path}.backup_{int(time.time())}"
        content = safe_file_read(file_path)
        if content and safe_file_write(backup_path, content):
            return backup_path
    except Exception as e:
        print(f"Error creating backup: {e}")
    return None

        fixes_applied = 0
        
        # Common import path corrections

def validate_file_path(file_path):
    """Validate if file path exists and is accessible"""
    try:
        return os.path.exists(file_path) and os.access(file_path, os.R_OK)
    except Exception:
        return False

def safe_file_read(file_path):
    """Safely read file content with error handling"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return None

def safe_file_write(file_path, content):
    """Safely write file content with error handling"""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except Exception as e:
        print(f"Error writing {file_path}: {e}")
        return False

def create_backup_file(file_path):
    """Create backup of file before modification"""
    try:
        backup_path = f"{file_path}.backup_{int(time.time())}"
        content = safe_file_read(file_path)
        if content and safe_file_write(backup_path, content):
            return backup_path
    except Exception as e:
        print(f"Error creating backup: {e}")
    return None

        import_fixes = {
            '../../../store/store': '../../../Store',
            '../../../store/slices/modelsDataSlice': '../../../Store',
            './hooks/useCanvasState': './hooks/useCanvasState',
            './hooks/useCanvasSelectors': './hooks/useCanvasSelectors',
            './hooks/useCanvasActions': './hooks/useCanvasActions'
        }
        
        for file_path in self.project_root.rglob("*.ts"):
            if 'node_modules' in str(file_path):
                continue
                
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                original_content = content
                
                for wrong_path, correct_path in import_fixes.items():
                    content = content.replace(f"from '{wrong_path}'", f"from '{correct_path}'")
                    content = content.replace(f'from "{wrong_path}"', f'from "{correct_path}"')
                
                if content != original_content:
                    with open(file_path, 'w', encoding='utf-8') as f:
                        f.write(content)
                    fixes_applied += 1
                    self.logger.info(f"Fixed import paths in {file_path}")

def validate_file_path(file_path):
    """Validate if file path exists and is accessible"""
    try:
        return os.path.exists(file_path) and os.access(file_path, os.R_OK)
    except Exception:
        return False

def safe_file_read(file_path):
    """Safely read file content with error handling"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return None

def safe_file_write(file_path, content):
    """Safely write file content with error handling"""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except Exception as e:
        print(f"Error writing {file_path}: {e}")
        return False

def create_backup_file(file_path):
    """Create backup of file before modification"""
    try:
        backup_path = f"{file_path}.backup_{int(time.time())}"
        content = safe_file_read(file_path)
        if content and safe_file_write(backup_path, content):
            return backup_path
    except Exception as e:
        print(f"Error creating backup: {e}")
    return None

                    
            except Exception as e:
                self.logger.error(f"Error fixing imports in {file_path}: {e}")
                
        return fixes_applied

    def fix_duplicate_imports(self) -> int:
        """Remove duplicate import statements"""

def validate_file_path(file_path):
    """Validate if file path exists and is accessible"""
    try:
        return os.path.exists(file_path) and os.access(file_path, os.R_OK)
    except Exception:
        return False

def safe_file_read(file_path):
    """Safely read file content with error handling"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return None

def safe_file_write(file_path, content):
    """Safely write file content with error handling"""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except Exception as e:
        print(f"Error writing {file_path}: {e}")
        return False

def create_backup_file(file_path):
    """Create backup of file before modification"""
    try:
        backup_path = f"{file_path}.backup_{int(time.time())}"
        content = safe_file_read(file_path)
        if content and safe_file_write(backup_path, content):
            return backup_path
    except Exception as e:
        print(f"Error creating backup: {e}")
    return None

        fixes_applied = 0
        
        for file_path in self.project_root.rglob("*.ts"):
            if 'node_modules' in str(file_path):
                continue
                
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    lines = f.readlines()
                
                # Track imports and remove duplicates
                seen_imports = set()
                cleaned_lines = []
                
                for line in lines:
                    if line.strip().startswith('import '):

def validate_file_path(file_path):
    """Validate if file path exists and is accessible"""
    try:
        return os.path.exists(file_path) and os.access(file_path, os.R_OK)
    except Exception:
        return False

def safe_file_read(file_path):
    """Safely read file content with error handling"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return None

def safe_file_write(file_path, content):
    """Safely write file content with error handling"""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except Exception as e:
        print(f"Error writing {file_path}: {e}")
        return False

def create_backup_file(file_path):
    """Create backup of file before modification"""
    try:
        backup_path = f"{file_path}.backup_{int(time.time())}"
        content = safe_file_read(file_path)
        if content and safe_file_write(backup_path, content):
            return backup_path
    except Exception as e:
        print(f"Error creating backup: {e}")
    return None

                        import_statement = line.strip()
                        if import_statement not in seen_imports:
                            seen_imports.add(import_statement)
                            cleaned_lines.append(line)
                        else:
                            fixes_applied += 1
                            self.logger.info(f"Removed duplicate import: {import_statement}")
                    else:
                        cleaned_lines.append(line)
                
                if len(cleaned_lines) != len(lines):
                    with open(file_path, 'w', encoding='utf-8') as f:
                        f.writelines(cleaned_lines)
                        
            except Exception as e:
                self.logger.error(f"Error fixing duplicates in {file_path}: {e}")
                
        return fixes_applied

    def _process_callback_file(self, file_path) -> int:
        """Process a single file for callback fixes"""
        fixes_applied = 0
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            content, file_fixes = self._fix_callback_dependencies(content)
            fixes_applied += file_fixes
            
            if file_fixes > 0:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                    
        except Exception as e:
            self.logger.error(f"Error processing {file_path}: {e}")
        return fixes_applied
    
    def _fix_callback_dependencies(self, content: str) -> tuple[str, int]:
        """Fix missing callback dependencies in content"""
        fixes_applied = 0
        callback_pattern = r'useCallback\((.*?)\),\s*\[\]'
        matches = re.finditer(callback_pattern, content, re.DOTALL)
        
        for match in matches:
            callback_content = match.group(1)
            deps = self._extract_dependencies(callback_content)
            if deps:
                new_deps = f"[{', '.join(deps)}]"
                content = content.replace(match.group(0), 
                                        f"useCallback({callback_content}), {new_deps}")
                fixes_applied += 1
        return content, fixes_applied
    
    def fix_missing_callbacks(self) -> int:
        """Add missing useCallback dependencies"""
        fixes_applied = 0
        
        for file_path in self.project_root.rglob("*.ts"):
            if 'node_modules' in str(file_path):
                continue
            fixes_applied += self._process_callback_file(file_path)
                    
            except Exception as e:
                self.logger.error(f"Error fixing callbacks in {file_path}: {e}")
                
        return fixes_applied

    def _extract_dependencies(self, callback_content: str) -> List[str]:
        """Extract dependencies from callback content"""
        deps = []
        # Simple dependency extraction - can be enhanced
        common_deps = ['dispatch', 'setModels', 'setModelsData', 'playSound']
        
        for dep in common_deps:
            if dep in callback_content:
                deps.append(dep)
                
        return deps

    def generate_repair_report(self) -> Dict[str, Any]:
        """Generate comprehensive repair report"""
        report = {
            "timestamp": str(Path().cwd()),
            "total_issues_found": len(self.issues),
            "issues_by_type": {},
            "issues_by_severity": {},
            "files_analyzed": 0,
            "fixes_applied": 0
        }
        
        for issue in self.issues:
            # Count by type
            if issue.issue_type not in report["issues_by_type"]:
                report["issues_by_type"][issue.issue_type] = 0
            report["issues_by_type"][issue.issue_type] += 1
            
            # Count by severity
            if issue.severity not in report["issues_by_severity"]:
                report["issues_by_severity"][issue.severity] = 0
            report["issues_by_severity"][issue.severity] += 1
        
        return report

    def run_comprehensive_repair(self) -> Dict[str, Any]:
        """Run comprehensive repair process"""
        self.logger.info("Starting comprehensive code repair...")
        
        # Scan for issues
        self.issues = self.scan_typescript_files()
        
        # Apply fixes
        import_fixes = self.fix_import_paths()
        duplicate_fixes = self.fix_duplicate_imports()
        callback_fixes = self.fix_missing_callbacks()
        
        total_fixes = import_fixes + duplicate_fixes + callback_fixes
        
        # Generate report
        report = self.generate_repair_report()
        report["fixes_applied"] = total_fixes
        report["import_fixes"] = import_fixes
        report["duplicate_fixes"] = duplicate_fixes
        report["callback_fixes"] = callback_fixes
        
        # Save report
        with open('repair_report.json', 'w') as f:
            json.dump(report, f, indent=2)
        
        self.logger.info(f"Repair complete. Applied {total_fixes} fixes.")
        return report

def main():
    """Main execution function"""
    project_root = os.getcwd()
    repair_system = EnhancedCodeRepairSystem(project_root)
    
    try:
        report = repair_system.run_comprehensive_repair()
        print(f"\n=== REPAIR SUMMARY ===")
        print(f"Total issues found: {report['total_issues_found']}")
        print(f"Total fixes applied: {report['fixes_applied']}")
        print(f"Import path fixes: {report['import_fixes']}")
        print(f"Duplicate import fixes: {report['duplicate_fixes']}")

def validate_file_path(file_path):
    """Validate if file path exists and is accessible"""
    try:
        return os.path.exists(file_path) and os.access(file_path, os.R_OK)
    except Exception:
        return False

def safe_file_read(file_path):
    """Safely read file content with error handling"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return None

def safe_file_write(file_path, content):
    """Safely write file content with error handling"""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except Exception as e:
        print(f"Error writing {file_path}: {e}")
        return False

def create_backup_file(file_path):
    """Create backup of file before modification"""
    try:
        backup_path = f"{file_path}.backup_{int(time.time())}"
        content = safe_file_read(file_path)
        if content and safe_file_write(backup_path, content):
            return backup_path
    except Exception as e:
        print(f"Error creating backup: {e}")
    return None

        print(f"Callback dependency fixes: {report['callback_fixes']}")
        print(f"\nDetailed report saved to: repair_report.json")
        
    except Exception as e:
        logging.error(f"Repair system failed: {e}")
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())
