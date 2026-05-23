# Closira Backend - Enquiry Handling API

A lightweight REST API backend for Closira's customer enquiry-handling pipeline. Built with **FastAPI**, **SQLAlchemy**, and **Celery** for async processing.

## Overview

This backend service handles:
- **Inbound customer enquiries** via WhatsApp, Email, or Phone
- **Automatic SOP matching** using keyword-based classification
- **Async background processing** for enquiry analysis
- **Follow-up scheduling** and escalation management
- **Complete audit trail** with structured JSON logging

## Tech Stack

- **Framework**: FastAPI (modern, fast, with automatic API docs)
- **Database**: SQLite (default) / PostgreSQL (production-ready)
- **Async Processing**: Celery + Redis
- **Logging**: Structured JSON logging for observability
- **Testing**: pytest with FastAPI TestClient

## Quick Start

### Prerequisites

- Python 3.11+
- Redis (for Celery, optional if using BackgroundTasks)
- PostgreSQL (optional, SQLite is default)

### Installation & Setup

```bash
# 1. Clone and navigate to backend directory
cd backend

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment
cp .env.example .env

# 5. Initialize database
python -c "from app.database import Base, engine; Base.metadata.create_all(bind=engine); print('✓ Database ready')"

# 6. Start API server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: http://localhost:8000

**Interactive API Docs**: http://localhost:8000/docs (Swagger UI)

### Running Async Worker (Optional)

If you have Redis running and want to test Celery:

```bash
# Terminal 2: Start Celery worker
python -m celery -A app.tasks.celery_tasks worker --loglevel=info --concurrency=2
```

### Running Tests

```bash
bash run_tests.sh
# or
pytest tests/ -v
```

## Architecture

### Directory Structure

```
backend/
├── app/
│   ├── models/          # SQLAlchemy ORM models
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic (SOP matching, etc.)
│   ├── tasks/           # Celery async tasks
│   ├── main.py          # FastAPI app initialization
│   ├── config.py        # Configuration management
│   ├── database.py      # Database setup
│   ├── logger.py        # Structured JSON logging
│   └── schemas.py       # Pydantic request/response models
├── tests/               # Test suite
├── requirements.txt     # Python dependencies
├── .env.example         # Environment variables template
├── api_requests.http    # HTTP test file (VS Code/Postman)
└── README.md
```

### Database Schema

**Enquiries** (`enquiries` table):
- `id`: Unique enquiry identifier (UUID-based)
- `customer_name`: Name of the customer
- `channel`: Communication channel (WhatsApp, Email, Call)
- `message`: The enquiry message content
- `status`: Current status (NEW, PROCESSING, QUALIFIED, ESCALATED, RESOLVED)
- `matched_sop`: Matched SOP type (booking, pricing, complaint, support, other)
- `suggested_response`: AI-generated response based on SOP
- `escalation_reason`: Reason if escalated to human
- `is_escalated`: Boolean flag for escalation
- `created_at`, `updated_at`: Timestamps

**Enquiry Events** (`enquiry_events` table):
- Audit trail of all status changes
- Event types: `created`, `sop_matched`, `escalated`, `follow_up_scheduled`
- Allows tracking full history of each enquiry

**Follow-ups** (`follow_ups` table):
- `id`: Unique follow-up identifier
- `enquiry_id`: Reference to parent enquiry
- `delay_minutes`: When to trigger the follow-up
- `scheduled_at`: Calculated scheduled time
- `message_template`: Optional pre-written message
- `completed`: Boolean status

### Design Decisions

#### 1. **Celery vs FastAPI BackgroundTasks**

**Decision**: Celery + Redis

**Rationale**:
- **Scalability**: Celery enables distributed task processing across multiple workers
- **Reliability**: Tasks persist in Redis, surviving API restarts
- **Monitoring**: Built-in task status tracking and retry logic
- **Production-ready**: Industry standard for async job queues
- **Flexibility**: Easy to add task scheduling, periodic jobs, and complex workflows

**Alternative**: FastAPI BackgroundTasks is simpler for small-scale deployments but lacks persistence and scaling capabilities.

#### 2. **SQLite vs PostgreSQL**

**Default**: SQLite (development-friendly)

**Configuration**:
```python
# .env
DATABASE_URL=sqlite:///./enquiry.db          # Development
DATABASE_URL=postgresql://user:pass@host/db  # Production
```

**Rationale**:
- SQLite: Zero setup, file-based, suitable for prototyping
- PostgreSQL: ACID compliance, concurrent writes, full-text search for production

#### 3. **SOP Matching Strategy**

**Keyword-based matching** with confidence scoring:
- No ML/AI overhead (as per requirements)
- Fast and deterministic
- Easy to modify SOPs
- Score-based confidence threshold (>= 0.2 match ratio)

**Existing SOPs**:
1. **Booking**: Keywords: book, appointment, schedule, slot, reserve, when
2. **Pricing**: Keywords: price, cost, rate, quote, how much, expensive, budget
3. **Complaint**: Keywords: complaint, issue, problem, broken, unhappy, bad
4. **Support**: Keywords: help, support, assist, how to, stuck, can't
5. **Other**: Escalated if no match

#### 4. **Error Handling & Resilience**

- **Graceful degradation**: Celery task failures don't crash the API
- **Retry logic**: Failed tasks automatically retry up to 3 times
- **Meaningful HTTP status codes**:
  - `202 Accepted`: Enquiry created, processing started
  - `201 Created`: Follow-up scheduled
  - `200 OK`: Escalation successful, history retrieved
  - `404 Not Found`: Enquiry doesn't exist
  - `422 Unprocessable Entity`: Validation error
  - `500 Internal Server Error`: Server error with logged context

#### 5. **Structured Logging**

JSON-formatted logs for observability:

```json
{
  "timestamp": "2025-05-23T10:14:30Z",
  "level": "INFO",
  "logger": "app.tasks.celery_tasks",
  "message": "SOP matched",
  "module": "celery_tasks",
  "function": "process_enquiry_task",
  "line": 52,
  "extra_fields": {
    "enquiry_id": "enq_abc123",
    "sop": "booking",
    "confidence": 0.667
  }
}
```

Benefits:
- Machine-parseable for log aggregation (ELK, Datadog, etc.)
- Searchable by enquiry_id, event type, etc.
- Traceability across async tasks

## API Endpoints

### 1. Create Enquiry
**POST** `/enquiry`

Creates a new customer enquiry and triggers async processing.

**Request:**
```json
{
  "channel": "whatsapp",
  "customer_name": "Sarah Mitchell",
  "message": "I'd like to book an appointment"
}
```

**Response:** `202 Accepted`
```json
{
  "job_id": "enq_a1b2c3d4e5f6",
  "status": "created",
  "message": "Enquiry created. Processing started with job ID: enq_a1b2c3d4e5f6"
}
```

**Channels**: `whatsapp`, `email`, `call`

### 2. Schedule Follow-up
**POST** `/enquiry/{id}/follow-up`

Schedule a follow-up conversation with the customer.

**Request:**
```json
{
  "delay_minutes": 30,
  "message_template": "Hi, just checking in..."
}
```

**Response:** `201 Created`
```json
{
  "id": "fup_xyz789",
  "enquiry_id": "enq_a1b2c3d4e5f6",
  "delay_minutes": 30,
  "scheduled_at": "2025-05-23T10:45:00",
  "completed": false,
  "created_at": "2025-05-23T10:15:00",
  "updated_at": "2025-05-23T10:15:00"
}
```

### 3. Escalate Enquiry
**POST** `/enquiry/{id}/escalate`

Manually escalate an enquiry to a human agent.

**Request:**
```json
{
  "reason": "Customer expressed frustration, needs manager attention"
}
```

**Response:** `200 OK`
```json
{
  "id": "enq_a1b2c3d4e5f6",
  "customer_name": "Sarah Mitchell",
  "channel": "whatsapp",
  "status": "escalated",
  "escalation_reason": "Customer expressed frustration, needs manager attention",
  "is_escalated": true,
  "created_at": "2025-05-23T10:15:00",
  "updated_at": "2025-05-23T10:16:00"
}
```

### 4. Get Enquiry History
**GET** `/enquiry/{id}/history`

Retrieve complete conversation history and status timeline.

**Response:** `200 OK`
```json
{
  "enquiry": {
    "id": "enq_a1b2c3d4e5f6",
    "customer_name": "Sarah Mitchell",
    "channel": "whatsapp",
    "status": "qualified",
    "matched_sop": "booking",
    "suggested_response": "Thank you for your interest...",
    "created_at": "2025-05-23T10:15:00",
    "updated_at": "2025-05-23T10:15:05"
  },
  "events": [
    {
      "event_type": "created",
      "details": "Enquiry created via whatsapp",
      "timestamp": "2025-05-23T10:15:00Z"
    },
    {
      "event_type": "sop_matched",
      "details": "Matched to booking SOP",
      "timestamp": "2025-05-23T10:15:05Z"
    }
  ],
  "follow_ups": []
}
```

### 5. Health Check
**GET** `/health`

Check API and database connectivity.

**Response:** `200 OK`
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2025-05-23T10:15:30Z",
  "version": "1.0.0"
}
```

## Testing the API

### Using the HTTP file (VS Code)
Install "REST Client" extension and open `api_requests.http`:
```
POST http://localhost:8000/enquiry
Content-Type: application/json

{
  "channel": "whatsapp",
  "customer_name": "John Doe",
  "message": "I want to book an appointment"
}
```

### Using cURL
```bash
# Create enquiry
curl -X POST http://localhost:8000/enquiry \
  -H "Content-Type: application/json" \
  -d '{"channel":"whatsapp","customer_name":"Sarah","message":"Book appointment"}'

# Health check
curl http://localhost:8000/health

# Get history
curl http://localhost:8000/enquiry/enq_abc123/history
```

### Using Postman
1. Import `api_requests.http` or manually create:
   - **POST** `http://localhost:8000/enquiry`
   - Body (JSON):
     ```json
     {
       "channel": "whatsapp",
       "customer_name": "Sarah Mitchell",
       "message": "I'd like to book an appointment"
     }
     ```

### Automated Tests
```bash
pytest tests/test_api.py -v
```

Test coverage:
- ✓ Create enquiry with valid data
- ✓ Create enquiry with invalid channel
- ✓ Missing required fields validation
- ✓ Escalate non-existent enquiry (404)
- ✓ Schedule follow-up for non-existent enquiry (404)
- ✓ Health check endpoint
- ✓ SOP matching (booking, pricing, complaint, support)
- ✓ No SOP match scenario

## Known Limitations & Trade-offs

1. **In-memory Task Storage (if Redis is unavailable)**
   - Fallback to in-process task queue
   - Tasks don't persist across API restarts
   - Suitable for development, not production

2. **SQLite Concurrency**
   - SQLite has limited write concurrency
   - Switch to PostgreSQL for high-volume concurrent writes

3. **SOP Matching**
   - Keyword-based only (no NLP/ML)
   - Simple but effective for MVP
   - Can be enhanced with semantic search later

4. **Authentication**
   - No API key or JWT validation (out of scope for this MVP)
   - Add auth layer in production

5. **Rate Limiting**
   - Not implemented in MVP
   - Add rate limiting middleware for production

6. **Data Retention**
   - No automatic cleanup of old records
   - Implement retention policies before production

## Production Deployment

### Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@db.example.com/closira

# Celery & Redis
REDIS_URL=redis://redis.example.com:6379
CELERY_BROKER_URL=redis://redis.example.com:6379/0
CELERY_RESULT_BACKEND=redis://redis.example.com:6379/0

# Logging
LOG_LEVEL=INFO
ENVIRONMENT=production
```

### Docker Deployment
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY app/ app/
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Infrastructure Stack
- **API**: Multiple FastAPI instances behind load balancer
- **Database**: PostgreSQL with read replicas
- **Cache**: Redis cluster for Celery
- **Logging**: ELK Stack or Datadog
- **Monitoring**: Prometheus + Grafana

## Next Steps / Future Enhancements

1. **AI-powered SOP matching**: Integrate GPT or similar for semantic understanding
2. **Multi-tenant support**: Add tenant_id to all models for SaaS readiness
3. **Analytics dashboard**: Enquiry volume, SOP distribution, resolution times
4. **Webhook integration**: Notify external systems of status changes
5. **Rate limiting & quotas**: Per-customer/channel rate limits
6. **Advanced escalation logic**: Auto-escalate based on sentiment/keywords
7. **Follow-up automation**: Auto-send follow-up messages via channels
8. **Performance optimizations**: Caching, indexing, query optimization

## Support

For issues or questions:
1. Check the API docs: http://localhost:8000/docs
2. Review logs in JSON format for debugging
3. Run tests to verify setup: `pytest tests/ -v`

---

**Last Updated**: May 23, 2025
**Version**: 1.0.0
