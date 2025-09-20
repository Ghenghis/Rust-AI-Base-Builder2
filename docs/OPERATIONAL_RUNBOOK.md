# Operational Runbook - Rust Base Builder AI

## Production Operations

### System Health Monitoring

#### Key Metrics to Monitor
- **ML Processing Latency**: < 100ms for processState()
- **Memory Usage**: < 512MB per container
- **Cache Hit Rate**: > 75% for pattern analysis
- **Error Rate**: < 1% for ML operations
- **Test Coverage**: > 90% for all ML components

#### Health Check Endpoints
```bash
# Container health
docker-compose ps
docker-compose exec ml-tests node healthcheck.js

# Performance metrics
curl http://localhost:3000/api/metrics/ml
curl http://localhost:3000/api/health/detailed
```

### Deployment Procedures

#### Pre-Deployment Checklist
- [ ] All tests pass with 90%+ coverage
- [ ] Performance benchmarks within thresholds
- [ ] Memory usage validated
- [ ] Error handling tested
- [ ] Rollback plan prepared

#### Deployment Steps
```bash
# 1. Run full test suite
npm run test:ml:full

# 2. Build production containers
docker-compose -f docker-compose.prod.yml build

# 3. Deploy with zero downtime
docker-compose -f docker-compose.prod.yml up -d --no-deps ml-service

# 4. Verify deployment
./scripts/verify-deployment.sh

# 5. Monitor for 15 minutes
./scripts/monitor-deployment.sh
```

#### Rollback Procedure
```bash
# 1. Stop new containers
docker-compose -f docker-compose.prod.yml stop ml-service

# 2. Restore previous version
docker-compose -f docker-compose.prod.yml up -d --scale ml-service=0
docker-compose -f docker-compose.backup.yml up -d ml-service

# 3. Verify rollback
./scripts/verify-rollback.sh
```

### Performance Optimization

#### Memory Management
```bash
# Monitor memory usage
docker stats rust-ml-tests

# Clean up experience buffers
curl -X POST http://localhost:3000/api/ml/cleanup

# Force garbage collection
curl -X POST http://localhost:3000/api/system/gc
```

#### Cache Management
```bash
# Check cache statistics
curl http://localhost:3000/api/cache/stats

# Clear specific cache
curl -X DELETE http://localhost:3000/api/cache/pattern-analysis

# Warm up caches
curl -X POST http://localhost:3000/api/cache/warmup
```

### Troubleshooting Guide

#### High Memory Usage
**Symptoms**: Container memory > 400MB
**Investigation**:
```bash
# Check memory breakdown
docker exec rust-ml-tests node -e "console.log(process.memoryUsage())"

# Analyze heap dump
docker exec rust-ml-tests npm run heap-snapshot
```
**Resolution**:
1. Reduce experience buffer size
2. Increase cleanup frequency
3. Enable memory pressure monitoring

#### Performance Degradation
**Symptoms**: processState() > 150ms
**Investigation**:
```bash
# Enable profiling
curl -X POST http://localhost:3000/api/profiling/enable

# Check hot paths
curl http://localhost:3000/api/profiling/report
```
**Resolution**:
1. Check cache hit rates
2. Optimize batch sizes
3. Review algorithm complexity

#### Test Failures
**Symptoms**: Jest tests failing in CI
**Investigation**:
```bash
# Run tests locally
cd src/ai/ml/__tests__
npm test -- --verbose

# Check test environment
node -e "console.log(process.env)"
```
**Resolution**:
1. Verify Node.js version compatibility
2. Check test data fixtures
3. Validate Jest configuration

### Maintenance Procedures

#### Daily Tasks
- Monitor system health metrics
- Check error logs for anomalies
- Verify backup completion
- Review performance trends

#### Weekly Tasks
- Analyze performance reports
- Update dependency versions
- Review and rotate logs
- Validate disaster recovery

#### Monthly Tasks
- Performance optimization review
- Security vulnerability scan
- Capacity planning assessment
- Documentation updates

### Backup and Recovery

#### Backup Procedures
```bash
# Backup ML models
./scripts/backup-ml-models.sh

# Backup configuration
./scripts/backup-config.sh

# Backup test data
./scripts/backup-test-data.sh
```

#### Recovery Procedures
```bash
# Restore from backup
./scripts/restore-from-backup.sh <backup-date>

# Verify restoration
./scripts/verify-restoration.sh

# Resume operations
./scripts/resume-operations.sh
```

### Security Operations

#### Access Control
- ML API endpoints require authentication
- Container access restricted to authorized users
- Configuration files encrypted at rest
- Audit logs maintained for all operations

#### Security Monitoring
```bash
# Check for security vulnerabilities
npm audit

# Scan container images
docker scan rust-ml-tests

# Review access logs
tail -f /var/log/ml-access.log
```

### Incident Response

#### Severity Levels
- **P0 Critical**: System down, data loss risk
- **P1 High**: Major functionality impaired
- **P2 Medium**: Minor functionality affected
- **P3 Low**: Cosmetic issues, documentation

#### Response Procedures

##### P0 Critical Incident
1. **Immediate**: Page on-call engineer
2. **5 min**: Assess impact and initiate rollback
3. **15 min**: Implement temporary fix
4. **30 min**: Communicate status to stakeholders
5. **1 hour**: Root cause analysis begins

##### P1 High Incident
1. **15 min**: Notify engineering team
2. **30 min**: Assess impact and options
3. **1 hour**: Implement fix or workaround
4. **2 hours**: Verify resolution

### Monitoring and Alerting

#### Critical Alerts
- Memory usage > 90%
- Error rate > 5%
- Response time > 200ms
- Test coverage < 85%
- Container health check failures

#### Alert Configuration
```yaml
alerts:
  - name: high_memory_usage
    condition: memory_usage > 90%
    severity: critical
    notification: pager
    
  - name: high_error_rate
    condition: error_rate > 5%
    severity: high
    notification: slack
    
  - name: slow_response
    condition: avg_response_time > 200ms
    severity: medium
    notification: email
```

### Performance Baselines

#### Expected Performance
- **processState()**: 50-100ms average
- **selectAction()**: 10-50ms average
- **analyzeBase()**: 30-75ms average
- **scoreBaseDefense()**: 20-60ms average

#### Capacity Planning
- **CPU**: 1 core per 100 concurrent requests
- **Memory**: 256MB base + 2MB per active session
- **Storage**: 1GB for models + 100MB per day logs
- **Network**: 10Mbps for typical load

### Contact Information

#### On-Call Rotation
- **Primary**: Engineering Team Lead
- **Secondary**: Senior ML Engineer
- **Escalation**: CTO

#### Emergency Contacts
- **System Issues**: ops-team@company.com
- **Security Issues**: security@company.com
- **Business Impact**: business-continuity@company.com
