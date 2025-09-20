#!/usr/bin/env python3
"""
Validate Codebase for Real-time Operation
Ensures NO mock/fake/simulated data exists
"""

import os
import re
import json
import ast
import sys
from pathlib import Path

class CodebaseValidator:
    def __init__(self, base_path="."):
        self.base_path = Path(base_path)
        self.issues = []
        self.warnings = []
        self.mock_patterns = [
            r'mock',
            r'Mock',
            r'fake',
            r'Fake',
            r'simulated',
            r'Simulated',
            r'Math\.random\(\)',
            r'dummy',
            r'Dummy',
            r'placeholder',
            r'Placeholder',
            r'TODO',
            r'FIXME'
        ]
        self.excluded_dirs = ['node_modules', '.git', '__pycache__', 'venv', 'rust_ai_env']
        
    def validate_all(self):
        """Run complete validation suite"""
        print("="*60)
        print("CODEBASE VALIDATION FOR REAL-TIME OPERATION")
        print("="*60)
        print()
        
        # Check for mock data in source files
        self.check_for_mock_data()
        
        # Check for duplicate files
        self.check_for_duplicates()
        
        # Validate ML implementations
        self.validate_ml_implementations()
        
        # Check test results
        self.check_test_results()
        
        # Generate report
        self.generate_report()
        
    def check_for_mock_data(self):
        """Scan all source files for mock/fake data"""
        print("Checking for mock/fake/simulated data...")
        
        extensions = ['.py', '.js', '.jsx', '.ts', '.tsx']
        
        for ext in extensions:
            for file_path in self.base_path.rglob(f'*{ext}'):
                # Skip excluded directories
                if any(excluded in file_path.parts for excluded in self.excluded_dirs):
                    continue
                
                self.scan_file_for_mocks(file_path)
        
        print(f"Scanned files for mock patterns")
    
    def scan_file_for_mocks(self, file_path):
        """Scan individual file for mock patterns"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                lines = content.split('\n')
                
            for i, line in enumerate(lines, 1):
                for pattern in self.mock_patterns:
                    if re.search(pattern, line, re.IGNORECASE):
                        # Check if it's a real issue or just a comment/import
                        if self.is_real_mock_issue(line, pattern):
                            self.issues.append({
                                'file': str(file_path.relative_to(self.base_path)),
                                'line': i,
                                'pattern': pattern,
                                'code': line.strip()
                            })
        except Exception as e:
            self.warnings.append(f"Could not scan {file_path}: {e}")
    
    def is_real_mock_issue(self, line, pattern):
        """Determine if the mock pattern is a real issue"""
        line_stripped = line.strip()
        
        # Ignore comments
        if line_stripped.startswith('//') or line_stripped.startswith('#'):
            return False
        
        # Ignore import statements from test libraries
        if 'import' in line and ('jest' in line or 'pytest' in line):
            return False
        
        # Check for actual mock implementations
        if 'MockBuilder' in line and 'class' in line:
            return True
        
        if 'Math.random()' in line and 'return' in line:
            return True
        
        if pattern.lower() in ['mock', 'fake', 'simulated'] and '=' in line:
            return True
        
        return False
    
    def check_for_duplicates(self):
        """Check for duplicate files that need consolidation"""
        print("\nChecking for duplicate files...")
        
        duplicates = [
            ('UtilityAI.js', 'UtilityAI_FIXED.js', 'UtilityAI_refactored.js'),
            ('HTNPlanner.js', 'HTNPlanner_FIXED.js'),
            ('QLearningAgent.js', 'QLearningAgentV2.js', 'QLearningAgentV3.js'),
            ('RustAIFramework.js', 'RustAIFramework_fixed.js'),
            ('websocket_bridge_server.py', 'websocket_bridge_server_fixed.py')
        ]
        
        for group in duplicates:
            existing = []
            for filename in group:
                for file_path in self.base_path.rglob(filename):
                    if not any(excluded in file_path.parts for excluded in self.excluded_dirs):
                        existing.append(str(file_path.relative_to(self.base_path)))
            
            if len(existing) > 1:
                self.warnings.append(f"Duplicate files found: {', '.join(existing)}")
    
    def validate_ml_implementations(self):
        """Check that ML implementations are real, not random"""
        print("\nValidating ML implementations...")
        
        ml_files = [
            'src/ai/ml/GameMLModels.js',
            'src/ai/ml/RealMLModels.js',
            'src/ai/ml/reinforcement-learning/QLearningAgent.js'
        ]
        
        for file_rel in ml_files:
            file_path = self.base_path / file_rel
            if file_path.exists():
                with open(file_path, 'r') as f:
                    content = f.read()
                    
                # Check for Math.random() in predictions
                if 'Math.random()' in content and 'predict' in content:
                    self.issues.append({
                        'file': file_rel,
                        'issue': 'ML model using Math.random() for predictions',
                        'severity': 'CRITICAL'
                    })
                
                # Check for real TensorFlow usage
                if '.js' in file_rel:
                    if 'tensorflow' not in content.lower() and 'tf.' not in content:
                        self.warnings.append(f"{file_rel} not using TensorFlow")
    
    def check_test_results(self):
        """Check test results for failures"""
        print("\nChecking test results...")
        
        test_results_file = self.base_path / 'test_results.json'
        if test_results_file.exists():
            with open(test_results_file) as f:
                results = json.load(f)
                
            failures = []
            for test_name, test_data in results.items():
                if not test_data.get('passed', False):
                    failures.append(test_name)
            
            if failures:
                self.warnings.append(f"Failing tests: {', '.join(failures)}")
    
    def generate_report(self):
        """Generate validation report"""
        print("\n" + "="*60)
        print("VALIDATION REPORT")
        print("="*60)
        
        if not self.issues and not self.warnings:
            print("\n✅ CODEBASE IS CLEAN!")
            print("No mock/fake/simulated data found.")
            print("Ready for real-time operation and testing.")
            return True
        
        if self.issues:
            print(f"\n❌ CRITICAL ISSUES ({len(self.issues)} found):")
            print("-"*40)
            
            # Group issues by file
            issues_by_file = {}
            for issue in self.issues:
                file_name = issue.get('file', 'Unknown')
                if file_name not in issues_by_file:
                    issues_by_file[file_name] = []
                issues_by_file[file_name].append(issue)
            
            for file_name, file_issues in issues_by_file.items():
                print(f"\n{file_name}:")
                for issue in file_issues[:3]:  # Show first 3 issues per file
                    if 'line' in issue:
                        print(f"  Line {issue['line']}: {issue['code'][:60]}...")
                    else:
                        print(f"  {issue.get('issue', 'Unknown issue')}")
                
                if len(file_issues) > 3:
                    print(f"  ... and {len(file_issues) - 3} more issues")
        
        if self.warnings:
            print(f"\n⚠️ WARNINGS ({len(self.warnings)} found):")
            print("-"*40)
            for warning in self.warnings:
                print(f"  {warning}")
        
        # Summary
        print("\n" + "="*60)
        print("SUMMARY")
        print("="*60)
        
        if self.issues:
            print(f"❌ {len(self.issues)} critical issues must be fixed")
            print("   The codebase is NOT ready for real-time testing")
        else:
            print("✅ No critical issues with mock data")
        
        if self.warnings:
            print(f"⚠️ {len(self.warnings)} warnings to review")
        
        print("\nRECOMMENDATION:")
        if self.issues:
            print("1. Fix all mock/fake/simulated data issues")
            print("2. Consolidate duplicate files")
            print("3. Implement real ML models")
            print("4. Re-run validation")
        else:
            print("Proceed with unit and beta testing!")
        
        return len(self.issues) == 0

def main():
    validator = CodebaseValidator()
    is_valid = validator.validate_all()
    
    # Exit with appropriate code
    sys.exit(0 if is_valid else 1)

if __name__ == "__main__":
    main()