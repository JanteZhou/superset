# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Apache Superset is a modern, enterprise-ready business intelligence web application for data exploration and visualization. It's a Flask-based backend with a React/TypeScript frontend, supporting nearly any SQL database.

## Architecture

### Backend (Python/Flask)
- **Core Framework**: Flask with Flask-AppBuilder (FAB) for UI scaffolding and security
- **ORM**: SQLAlchemy for database interactions
- **API Layer**: RESTful APIs built with Flask-AppBuilder's ModelRestApi
- **Task Queue**: Celery for async operations (alerts, reports, thumbnails, cache warming)
- **App Initialization**: `superset/app.py` creates the Flask app, `superset/initialization/__init__.py` handles all initialization logic

### Frontend (React/TypeScript)
- **Location**: `superset-frontend/` directory
- **Build System**: Webpack 5 with Babel
- **UI Framework**: React 17 with Emotion for styling, Ant Design components
- **State Management**: Redux with Redux Toolkit
- **Visualization**: Apache ECharts, deck.gl, nvd3 (legacy)
- **Plugin System**: Modular viz plugins in `superset-frontend/plugins/`

### Key Components
- **Charts/Slices** (`superset/charts/`): Individual visualizations
- **Dashboards** (`superset/dashboards/`): Collections of charts with layout
- **Datasets** (`superset/datasets/`): Virtual or physical tables for querying
- **Databases** (`superset/databases/`): Database connections with SQLAlchemy
- **SQL Lab** (`superset/sqllab/`, `superset/sql_lab.py`): Interactive SQL IDE
- **Security** (`superset/security/`): RBAC with roles and permissions
- **DB Engine Specs** (`superset/db_engine_specs/`): Database-specific implementations

### Configuration
- Main config: `superset/config.py` (2000+ lines with extensive documentation)
- Override via `superset_config.py` in PYTHONPATH or `SUPERSET_CONFIG_PATH` env var
- Feature flags in `DEFAULT_FEATURE_FLAGS` dict

## Common Development Commands

### Python Backend

**Setup & Installation:**
```bash
# Create virtual environment (requires Python 3.10 or 3.11)
make venv
source venv/bin/activate

# Install dependencies and initialize
make install  # Installs deps, creates admin user, initializes DB, loads examples

# Or update existing installation
make update-py  # Update Python dependencies only
make update     # Update both Python and JavaScript
```

**Running the Application:**
```bash
# Run Flask development server
make flask-app
# Or: flask run -p 8088 --with-threads --reload --debugger

# Run Celery workers (for async tasks)
make report-celery-worker
make report-celery-beat
```

**Database:**
```bash
# Apply migrations
superset db upgrade

# Initialize default roles and permissions
superset init

# Load example data
superset load-examples

# Create admin user
make admin-user
# Or: superset fab create-admin
```

**Testing:**
```bash
# Run Python tests
pytest tests/

# Run specific test file
pytest tests/unit_tests/path/to/test.py

# Run specific test
pytest tests/unit_tests/path/to/test.py::TestClass::test_method

# Run with coverage
pytest --cov=superset tests/
```

**Code Quality:**
```bash
# Format Python code
make py-format  # Uses pre-commit (black, ruff)

# Lint Python
ruff check .
mypy superset/  # Type checking
```

### Frontend

**Setup:**
```bash
cd superset-frontend
npm ci  # Install dependencies
```

**Development:**
```bash
# Start webpack dev server (with hot reload)
make node-app
# Or: cd superset-frontend && npm run dev-server

# Build for development
npm run build-dev

# Build for production
npm run build
```

**Testing:**
```bash
# Run Jest tests
npm test

# Run with coverage
npm run cover

# Run in watch mode
npm run tdd

# Run specific test
npm test -- path/to/test.test.tsx
```

**Code Quality:**
```bash
# Format JavaScript/TypeScript
make js-format
# Or: npm run prettier

# Lint
npm run lint
npm run lint-fix  # Auto-fix issues

# Type check
npm run type
```

### Docker Development

```bash
# Start all services
docker-compose up

# Build and start
docker-compose up --build

# Run specific service
docker-compose up superset-node  # Frontend dev server
docker-compose up superset-worker  # Celery worker
```

## Testing Structure

### Python Tests
- **Location**: `tests/` directory
- **Structure**:
  - `tests/unit_tests/` - Fast unit tests
  - `tests/integration_tests/` - Integration tests with database
- **Config**: `pytest.ini` in root
- **Fixtures**: `tests/conftest.py`

### Frontend Tests
- **Location**: `superset-frontend/spec/` and `superset-frontend/src/**/*.test.*`
- **Config**: `superset-frontend/jest.config.js`
- **Test Pattern**: `*_spec.[jt]sx?` or `*.test.[jt]sx?`

## Key Patterns & Architecture Notes

### API Endpoints
- REST APIs follow pattern: `/api/v1/<resource>/`
- Defined in `**/api.py` files using FAB's `ModelRestApi`
- Example: `superset/charts/api.py` → `/api/v1/chart/`

### Command Pattern
- Business logic in `superset/commands/` using command pattern
- Each command implements `CreateCommand`, `UpdateCommand`, `DeleteCommand`, etc.
- Separates API layer from business logic

### Database Abstraction
- Each database has a "DB Engine Spec" in `superset/db_engine_specs/`
- Handles dialect-specific SQL generation, column types, features
- Base class: `BaseEngineSpec`

### Security Model
- Row Level Security (RLS) in `superset/row_level_security/`
- Custom security manager: `SupersetSecurityManager` in `superset/security/`
- Permissions checked via FAB decorators: `@has_access`, `@permission_name()`

### Jinja Templating
- SQL queries support Jinja2 templating (`superset/jinja_context.py`)
- Custom template processors per database engine
- Accessed in queries via `{{ macros }}` syntax

### Async Queries
- Feature flag: `GLOBAL_ASYNC_QUERIES`
- Uses Redis streams for pub/sub
- WebSocket support via `superset-websocket/` Node service

### Visualization Plugins
- Located in `superset-frontend/plugins/`
- Two types: legacy and modern (@superset-ui)
- Plugin metadata in `buildQueryContext`, `transformProps`

## Important Files

### Backend
- `superset/config.py` - Main configuration (read first for any config questions)
- `superset/app.py` - Flask app creation
- `superset/initialization/__init__.py` - App initialization
- `superset/extensions.py` - Shared extensions (db, cache, celery, etc.)
- `superset/viz.py` - Legacy visualization layer (being phased out)

### Frontend
- `superset-frontend/src/SqlLab/` - SQL Lab implementation
- `superset-frontend/src/dashboard/` - Dashboard view
- `superset-frontend/src/explore/` - Chart builder (Explore view)
- `superset-frontend/src/components/` - Shared React components
- `superset-frontend/webpack.config.js` - Build configuration

### Database
- `superset/migrations/` - Alembic database migrations
- `superset/models/` - SQLAlchemy models

## Development Workflow

1. **Backend changes**: Modify Python code → Run `flask run` or docker-compose → Test with pytest
2. **Frontend changes**: Modify React/TS → Dev server auto-reloads → Test with Jest
3. **Database changes**: Create migration with `superset db migrate -m "description"` → Review → Apply with `superset db upgrade`
4. **Adding features**: Follow command pattern, add API endpoint, update frontend
5. **Pre-commit**: Run `pre-commit run --all-files` before committing (or install hooks: `make pre-commit`)

## Common Gotchas

- Frontend and backend run on different ports in development (9000 and 8088)
- Database migrations must be tested both upgrade and downgrade paths
- Always run `superset init` after schema changes to update FAB permissions
- Feature flags must be enabled both in config and sometimes per-database
- Visualization plugins require both Python (for metadata) and TypeScript (for rendering)
- Celery workers must be running for async features (alerts, reports, thumbnails)
- Session state is stored in metadata DB by default (can use Redis)

## Debugging

- **Backend**: Use `FLASK_DEBUG=true` or `--debugger` flag
- **Frontend**: React DevTools, Redux DevTools (enabled in dev mode)
- **SQL**: Enable query logging with `SQLALCHEMY_ECHO=True` in config
- **Celery**: Check logs with `docker-compose logs -f superset-worker`

## Additional Resources

- Main docs: https://superset.apache.org/docs/
- Contributing guide: See CONTRIBUTING.md (points to official docs)
- API documentation: `/swagger/v1` when `FAB_API_SWAGGER_UI = True`
- Helm charts: `helm/superset/` for Kubernetes deployment
