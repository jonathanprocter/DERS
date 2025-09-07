
#!/usr/bin/env python3
"""
Application Security and Code Quality Audit Script
Analyzes the Next.js assessment application for issues and vulnerabilities
"""

import os
import json
import re
import subprocess
from pathlib import Path
from typing import Dict, List, Tuple, Any
from dataclasses import dataclass
from enum import Enum

class Severity(Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"
    INFO = "INFO"

@dataclass
class Issue:
    severity: Severity
    category: str
    title: str
    description: str
    file_path: str
    line_number: int = 0
    recommendation: str = ""
    code_snippet: str = ""

class AppAuditor:
    def __init__(self, root_dir: str = "."):
        self.root_dir = Path(root_dir)
        self.issues: List[Issue] = []
        
    def audit(self) -> List[Issue]:
        """Run comprehensive audit"""
        print("🔍 Starting application audit...")
        
        # Security audits
        self._audit_environment_variables()
        self._audit_client_side_imports()
        self._audit_api_security()
        self._audit_database_security()
        self._audit_dependencies()
        
        # Code quality audits
        self._audit_typescript_config()
        self._audit_react_patterns()
        self._audit_performance()
        self._audit_accessibility()
        self._audit_error_handling()
        
        # Infrastructure audits
        self._audit_build_config()
        self._audit_deployment_config()
        
        print(f"✅ Audit complete. Found {len(self.issues)} issues.")
        return sorted(self.issues, key=lambda x: list(Severity).index(x.severity))
    
    def _read_file(self, file_path: str) -> str:
        """Safely read file content"""
        try:
            with open(self.root_dir / file_path, 'r', encoding='utf-8') as f:
                return f.read()
        except (FileNotFoundError, UnicodeDecodeError):
            return ""
    
    def _audit_environment_variables(self):
        """Check for exposed secrets and environment variable issues"""
        # Check for hardcoded secrets
        for file_path in self._get_source_files():
            content = self._read_file(file_path)
            if not content:
                continue
                
            # Look for potential API keys or secrets
            secret_patterns = [
                (r'sk-[a-zA-Z0-9]{20,}', 'Potential OpenAI API key'),
                (r'AKIA[0-9A-Z]{16}', 'Potential AWS access key'),
                (r'ghp_[a-zA-Z0-9]{36}', 'Potential GitHub token'),
                (r'ya29\.[a-zA-Z0-9_-]+', 'Potential Google OAuth token'),
                (r'postgres://[^"\'\\s]+', 'Database connection string'),
                (r'mongodb://[^"\'\\s]+', 'MongoDB connection string'),
            ]
            
            for pattern, desc in secret_patterns:
                matches = re.finditer(pattern, content, re.IGNORECASE)
                for match in matches:
                    line_num = content[:match.start()].count('\n') + 1
                    self.issues.append(Issue(
                        severity=Severity.CRITICAL,
                        category="Security",
                        title=f"Hardcoded Secret: {desc}",
                        description=f"Found potential hardcoded secret in {file_path}",
                        file_path=file_path,
                        line_number=line_num,
                        recommendation="Move secrets to environment variables or secure secret management",
                        code_snippet=match.group(0)[:50] + "..."
                    ))
    
    def _audit_client_side_imports(self):
        """Check for server-side modules imported in client code"""
        client_files = [
            'src/pages/results.tsx',
            'src/pages/dashboard.tsx', 
            'src/pages/print.tsx',
            'src/pages/[slug].tsx'
        ]
        
        server_modules = ['pg', 'fs', 'path', 'crypto', 'os', 'net', 'dns', 'tls']
        
        for file_path in client_files:
            content = self._read_file(file_path)
            if not content:
                continue
                
            for module in server_modules:
                # Check for direct imports
                if re.search(rf"import.*['\"]({module})['\"]", content):
                    self.issues.append(Issue(
                        severity=Severity.HIGH,
                        category="Architecture",
                        title=f"Server Module in Client Code: {module}",
                        description=f"Server-side module '{module}' imported in client component",
                        file_path=file_path,
                        recommendation="Move server-side logic to API routes or use Next.js server-side functions"
                    ))
                
                # Check for indirect imports via other files
                if re.search(rf"from.*database|from.*utils.*database", content):
                    self.issues.append(Issue(
                        severity=Severity.HIGH,
                        category="Architecture", 
                        title="Database Import in Client Code",
                        description="Database utilities imported in client component",
                        file_path=file_path,
                        recommendation="Create separate client-side utilities without database dependencies"
                    ))
    
    def _audit_api_security(self):
        """Check API security issues"""
        api_files = list((self.root_dir / "src/pages/api").glob("*.ts"))
        
        for api_file in api_files:
            content = self._read_file(str(api_file.relative_to(self.root_dir)))
            if not content:
                continue
                
            # Check for CORS issues
            if "cors" not in content.lower() and "origin" not in content.lower():
                self.issues.append(Issue(
                    severity=Severity.MEDIUM,
                    category="Security",
                    title="Missing CORS Configuration",
                    description=f"API endpoint {api_file.name} may lack CORS configuration",
                    file_path=str(api_file.relative_to(self.root_dir)),
                    recommendation="Add proper CORS headers for production deployment"
                ))
            
            # Check for input validation
            if "req.body" in content and "validation" not in content.lower():
                self.issues.append(Issue(
                    severity=Severity.HIGH,
                    category="Security",
                    title="Missing Input Validation",
                    description=f"API endpoint {api_file.name} processes request body without validation",
                    file_path=str(api_file.relative_to(self.root_dir)),
                    recommendation="Add input validation and sanitization for all API endpoints"
                ))
            
            # Check for rate limiting
            if "rate" not in content.lower() and "limit" not in content.lower():
                self.issues.append(Issue(
                    severity=Severity.MEDIUM,
                    category="Security",
                    title="Missing Rate Limiting",
                    description=f"API endpoint {api_file.name} lacks rate limiting",
                    file_path=str(api_file.relative_to(self.root_dir)),
                    recommendation="Implement rate limiting to prevent abuse"
                ))
    
    def _audit_database_security(self):
        """Check database security issues"""
        db_file = "src/lib/database.ts"
        content = self._read_file(db_file)
        
        if content:
            # Check for SQL injection vulnerabilities
            if re.search(r'\$\{.*\}', content):
                self.issues.append(Issue(
                    severity=Severity.CRITICAL,
                    category="Security",
                    title="Potential SQL Injection",
                    description="Template literals used in SQL queries",
                    file_path=db_file,
                    recommendation="Use parameterized queries instead of string interpolation"
                ))
            
            # Check for connection pooling
            if "pool" not in content.lower():
                self.issues.append(Issue(
                    severity=Severity.MEDIUM,
                    category="Performance",
                    title="Missing Connection Pooling",
                    description="Database connections may not be properly pooled",
                    file_path=db_file,
                    recommendation="Implement connection pooling for better performance"
                ))
    
    def _audit_dependencies(self):
        """Check for dependency vulnerabilities"""
        package_file = "package.json"
        content = self._read_file(package_file)
        
        if content:
            try:
                package_data = json.loads(content)
                dependencies = {**package_data.get("dependencies", {}), 
                              **package_data.get("devDependencies", {})}
                
                # Check for known vulnerable packages
                vulnerable_patterns = {
                    "next": "^14.0.0",  # Check if using latest
                    "react": "^18.0.0",
                    "typescript": "^5.0.0"
                }
                
                for pkg, version in dependencies.items():
                    if pkg in vulnerable_patterns:
                        if not version.startswith(vulnerable_patterns[pkg][:2]):
                            self.issues.append(Issue(
                                severity=Severity.MEDIUM,
                                category="Dependencies",
                                title=f"Outdated Package: {pkg}",
                                description=f"Package {pkg} version {version} may be outdated",
                                file_path=package_file,
                                recommendation=f"Update to {vulnerable_patterns[pkg]} or later"
                            ))
                
            except json.JSONDecodeError:
                self.issues.append(Issue(
                    severity=Severity.HIGH,
                    category="Configuration",
                    title="Invalid package.json",
                    description="package.json contains invalid JSON",
                    file_path=package_file,
                    recommendation="Fix JSON syntax in package.json"
                ))
    
    def _audit_typescript_config(self):
        """Check TypeScript configuration"""
        ts_config = "tsconfig.json"
        content = self._read_file(ts_config)
        
        if content:
            try:
                config = json.loads(content)
                compiler_options = config.get("compilerOptions", {})
                
                # Check for strict mode
                if not compiler_options.get("strict", False):
                    # But we see strict: false, so this is intentional
                    self.issues.append(Issue(
                        severity=Severity.MEDIUM,
                        category="Code Quality",
                        title="TypeScript Strict Mode Disabled",
                        description="TypeScript strict mode is disabled",
                        file_path=ts_config,
                        recommendation="Enable strict mode for better type safety"
                    ))
                
                # Check for null checks
                if not compiler_options.get("strictNullChecks", False):
                    # But we see this is enabled
                    pass
                    
            except json.JSONDecodeError:
                self.issues.append(Issue(
                    severity=Severity.HIGH,
                    category="Configuration",
                    title="Invalid tsconfig.json",
                    description="tsconfig.json contains invalid JSON",
                    file_path=ts_config,
                    recommendation="Fix JSON syntax in tsconfig.json"
                ))
    
    def _audit_react_patterns(self):
        """Check React best practices"""
        react_files = self._get_react_files()
        
        for file_path in react_files:
            content = self._read_file(file_path)
            if not content:
                continue
                
            # Check for missing key props in lists
            if re.search(r'\.map\(.*=>', content) and "key=" not in content:
                self.issues.append(Issue(
                    severity=Severity.MEDIUM,
                    category="React",
                    title="Missing Key Props",
                    description=f"Potential missing key props in {file_path}",
                    file_path=file_path,
                    recommendation="Add unique key props to list items"
                ))
            
            # Check for useEffect dependencies
            use_effect_pattern = r'useEffect\([^,]+,\s*\[\]'
            if re.search(use_effect_pattern, content):
                self.issues.append(Issue(
                    severity=Severity.LOW,
                    category="React",
                    title="Empty useEffect Dependencies",
                    description=f"useEffect with empty dependencies in {file_path}",
                    file_path=file_path,
                    recommendation="Verify if empty dependency array is intentional"
                ))
    
    def _audit_performance(self):
        """Check performance issues"""
        # Check for large bundle size indicators
        for file_path in self._get_source_files():
            content = self._read_file(file_path)
            if len(content) > 10000:  # Large file
                self.issues.append(Issue(
                    severity=Severity.LOW,
                    category="Performance",
                    title="Large File Size",
                    description=f"File {file_path} is quite large ({len(content)} characters)",
                    file_path=file_path,
                    recommendation="Consider splitting into smaller modules"
                ))
    
    def _audit_accessibility(self):
        """Check accessibility issues"""
        react_files = self._get_react_files()
        
        for file_path in react_files:
            content = self._read_file(file_path)
            if not content:
                continue
                
            # Check for missing alt text
            if re.search(r'<img[^>]*>', content) and 'alt=' not in content:
                self.issues.append(Issue(
                    severity=Severity.MEDIUM,
                    category="Accessibility",
                    title="Missing Alt Text",
                    description=f"Images without alt text in {file_path}",
                    file_path=file_path,
                    recommendation="Add descriptive alt text to all images"
                ))
            
            # Check for form labels
            if '<input' in content and 'aria-label' not in content and '<label' not in content:
                self.issues.append(Issue(
                    severity=Severity.MEDIUM,
                    category="Accessibility", 
                    title="Missing Form Labels",
                    description=f"Form inputs without labels in {file_path}",
                    file_path=file_path,
                    recommendation="Add proper labels or aria-label attributes to form inputs"
                ))
    
    def _audit_error_handling(self):
        """Check error handling patterns"""
        for file_path in self._get_source_files():
            content = self._read_file(file_path)
            if not content:
                continue
                
            # Check for unhandled promises
            if re.search(r'fetch\(', content) and 'catch' not in content:
                self.issues.append(Issue(
                    severity=Severity.HIGH,
                    category="Error Handling",
                    title="Unhandled Promise Rejection",
                    description=f"fetch() calls without error handling in {file_path}",
                    file_path=file_path,
                    recommendation="Add .catch() or try-catch blocks for async operations"
                ))
    
    def _audit_build_config(self):
        """Check build configuration"""
        next_config = "next.config.mjs"
        content = self._read_file(next_config)
        
        if content:
            # Check for security headers
            if "headers" not in content:
                self.issues.append(Issue(
                    severity=Severity.MEDIUM,
                    category="Security",
                    title="Missing Security Headers",
                    description="Next.js config lacks security headers",
                    file_path=next_config,
                    recommendation="Add security headers (CSP, HSTS, etc.) to Next.js config"
                ))
    
    def _audit_deployment_config(self):
        """Check deployment configuration"""
        replit_config = ".replit"
        content = self._read_file(replit_config)
        
        if content:
            # Check for production settings
            if "NODE_ENV" not in content:
                self.issues.append(Issue(
                    severity=Severity.LOW,
                    category="Deployment",
                    title="Missing Environment Configuration",
                    description="No NODE_ENV configuration in .replit",
                    file_path=replit_config,
                    recommendation="Set NODE_ENV=production for production deployments"
                ))
    
    def _get_source_files(self) -> List[str]:
        """Get all source files"""
        extensions = ['.ts', '.tsx', '.js', '.jsx']
        files = []
        
        for ext in extensions:
            files.extend([str(p.relative_to(self.root_dir)) 
                         for p in self.root_dir.rglob(f'*{ext}')
                         if 'node_modules' not in str(p)])
        
        return files
    
    def _get_react_files(self) -> List[str]:
        """Get React component files"""
        return [f for f in self._get_source_files() if f.endswith(('.tsx', '.jsx'))]
    
    def generate_report(self) -> str:
        """Generate detailed audit report"""
        if not self.issues:
            return "✅ No issues found!"
        
        report = []
        report.append("# 🔒 APPLICATION SECURITY & QUALITY AUDIT REPORT")
        report.append("=" * 60)
        report.append(f"Total Issues Found: {len(self.issues)}")
        report.append("")
        
        # Group by severity
        by_severity = {}
        for issue in self.issues:
            if issue.severity not in by_severity:
                by_severity[issue.severity] = []
            by_severity[issue.severity].append(issue)
        
        # Summary
        report.append("## 📊 ISSUE SUMMARY")
        for severity in Severity:
            count = len(by_severity.get(severity, []))
            icon = {"CRITICAL": "🚨", "HIGH": "⚠️", "MEDIUM": "⚡", "LOW": "ℹ️", "INFO": "📝"}[severity.value]
            report.append(f"{icon} {severity.value}: {count}")
        report.append("")
        
        # Detailed issues
        for severity in Severity:
            issues = by_severity.get(severity, [])
            if not issues:
                continue
                
            icon = {"CRITICAL": "🚨", "HIGH": "⚠️", "MEDIUM": "⚡", "LOW": "ℹ️", "INFO": "📝"}[severity.value]
            report.append(f"## {icon} {severity.value} ISSUES")
            report.append("-" * 40)
            
            for i, issue in enumerate(issues, 1):
                report.append(f"### {i}. {issue.title}")
                report.append(f"**Category:** {issue.category}")
                report.append(f"**File:** {issue.file_path}")
                if issue.line_number:
                    report.append(f"**Line:** {issue.line_number}")
                report.append(f"**Description:** {issue.description}")
                if issue.recommendation:
                    report.append(f"**Recommendation:** {issue.recommendation}")
                if issue.code_snippet:
                    report.append(f"**Code:** `{issue.code_snippet}`")
                report.append("")
        
        return "\n".join(report)

def main():
    """Main audit function"""
    auditor = AppAuditor()
    issues = auditor.audit()
    
    # Generate and save report
    report = auditor.generate_report()
    
    with open("audit_report.md", "w") as f:
        f.write(report)
    
    print("\n" + "="*60)
    print("📋 AUDIT SUMMARY")
    print("="*60)
    
    if not issues:
        print("✅ No issues found!")
        return
    
    # Count by severity
    severity_counts = {}
    for issue in issues:
        severity_counts[issue.severity] = severity_counts.get(issue.severity, 0) + 1
    
    for severity in Severity:
        count = severity_counts.get(severity, 0)
        if count > 0:
            icon = {"CRITICAL": "🚨", "HIGH": "⚠️", "MEDIUM": "⚡", "LOW": "ℹ️", "INFO": "📝"}[severity.value]
            print(f"{icon} {severity.value}: {count}")
    
    print(f"\n📄 Full report saved to: audit_report.md")
    print("\n🔧 Run the fix generator next:")
    print("python3 generate_fixes.py")

if __name__ == "__main__":
    main()
