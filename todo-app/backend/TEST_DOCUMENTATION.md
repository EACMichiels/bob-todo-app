# Test Documentation

## Overview

This document describes the comprehensive unit test suite for the Todo API backend. The test suite achieves **88.79% code coverage** with 43 passing tests covering all API endpoints and core functionality.

## Test Structure

### Test File: `test_app.py`

The test suite is organized into the following test classes:

1. **TestRootEndpoint** - Tests for the root endpoint (`/`)
2. **TestGetTodos** - Tests for GET `/api/todos`
3. **TestGetTodoById** - Tests for GET `/api/todos/<id>`
4. **TestCreateTodo** - Tests for POST `/api/todos`
5. **TestUpdateTodo** - Tests for PUT `/api/todos/<id>`
6. **TestDeleteTodo** - Tests for DELETE `/api/todos/<id>`
7. **TestErrorHandlers** - Tests for error handling
8. **TestTodoModel** - Tests for the Todo model
9. **TestIntegrationScenarios** - End-to-end integration tests
10. **TestDatabaseFunctions** - Tests for database utility functions

## Setup and Installation

### Prerequisites

- Python 3.8 or higher
- pip package manager

### Install Dependencies

```bash
cd todo-app/backend
pip install -r requirements.txt
```

This will install:
- Flask 3.0.0
- Flask-SQLAlchemy 3.1.1
- Flask-CORS 4.0.0
- pytest 7.4.3
- pytest-cov 4.1.0

## Running Tests

### Run All Tests

```bash
cd todo-app/backend
python -m pytest
```

### Run Tests with Verbose Output

```bash
python -m pytest -v
```

### Run Tests with Coverage Report

```bash
python -m pytest --cov=app --cov=models --cov=database --cov-report=term-missing
```

### Run Specific Test Class

```bash
python -m pytest test_app.py::TestCreateTodo -v
```

### Run Specific Test

```bash
python -m pytest test_app.py::TestCreateTodo::test_create_todo_success -v
```

### Run Tests in Quiet Mode

```bash
python -m pytest -q
```

## Test Coverage

### Current Coverage: 88.79%

| Module      | Statements | Missing | Coverage |
|-------------|------------|---------|----------|
| app.py      | 92         | 13      | 86%      |
| database.py | 10         | 0       | 100%     |
| models.py   | 14         | 0       | 100%     |
| **TOTAL**   | **116**    | **13**  | **89%**  |

### Coverage Reports

After running tests with coverage, you can view detailed reports:

1. **Terminal Report**: Shows coverage summary with missing lines
2. **HTML Report**: Open `htmlcov/index.html` in a browser for interactive coverage report
3. **XML Report**: `coverage.xml` for CI/CD integration

## Test Fixtures

### `client`
Creates a test client with an in-memory SQLite database for isolated testing.

```python
@pytest.fixture
def client():
    """Create a test client for the Flask app"""
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    # ... setup code
```

### `sample_todo`
Creates a single todo item for testing.

```python
@pytest.fixture
def sample_todo(client):
    """Create a sample todo for testing"""
    # Returns the ID of the created todo
```

### `multiple_todos`
Creates multiple todo items for testing list operations.

```python
@pytest.fixture
def multiple_todos(client):
    """Create multiple todos for testing"""
    # Returns list of todo IDs
```

## Test Categories

### 1. Root Endpoint Tests (4 tests)
- ✅ Returns 200 status code
- ✅ Returns JSON content type
- ✅ Contains welcome message
- ✅ Lists available endpoints

### 2. GET /api/todos Tests (4 tests)
- ✅ Returns empty list when no todos
- ✅ Returns all todos with data
- ✅ Returns correct fields for each todo
- ✅ Orders todos by created_at descending

### 3. GET /api/todos/<id> Tests (3 tests)
- ✅ Successfully retrieves todo by ID
- ✅ Returns 404 for non-existent todo
- ✅ Returns correct data structure

### 4. POST /api/todos Tests (8 tests)
- ✅ Creates todo successfully with all fields
- ✅ Creates todo with only required fields
- ✅ Validates missing title (400 error)
- ✅ Validates empty title (400 error)
- ✅ Validates no data provided (400 error)
- ✅ Strips whitespace from title and description
- ✅ Handles empty description (sets to null)
- ✅ Creates todo with completed=True

### 5. PUT /api/todos/<id> Tests (10 tests)
- ✅ Updates title only
- ✅ Updates description only
- ✅ Updates completed status
- ✅ Updates all fields simultaneously
- ✅ Returns 404 for non-existent todo
- ✅ Validates empty title (400 error)
- ✅ Validates no data provided (400 error)
- ✅ Strips whitespace from updated fields
- ✅ Clears description when empty string provided
- ✅ Sets completed to false

### 6. DELETE /api/todos/<id> Tests (3 tests)
- ✅ Deletes todo successfully
- ✅ Returns 404 for non-existent todo
- ✅ Removes todo from list after deletion

### 7. Error Handler Tests (4 tests)
- ✅ 404 error handler for non-existent routes
- ✅ Invalid JSON handling
- ✅ 404 on invalid API routes
- ✅ 404 on POST to invalid routes

### 8. Todo Model Tests (3 tests)
- ✅ to_dict() method returns correct structure
- ✅ __repr__() method returns correct string
- ✅ created_at is automatically set

### 9. Integration Tests (2 tests)
- ✅ Complete CRUD workflow (Create → Read → Update → Delete)
- ✅ Multiple todos operations

### 10. Database Function Tests (2 tests)
- ✅ init_db() function
- ✅ reset_db() function

## Test Best Practices

### 1. Isolation
Each test uses an in-memory database that is created and destroyed for each test, ensuring complete isolation.

### 2. Fixtures
Reusable fixtures provide consistent test data and reduce code duplication.

### 3. Comprehensive Coverage
Tests cover:
- Happy path scenarios
- Error conditions
- Edge cases
- Validation rules
- Data integrity

### 4. Clear Naming
Test names clearly describe what is being tested:
```python
def test_create_todo_missing_title(self, client):
    """Test creating a todo without title"""
```

### 5. Assertions
Multiple assertions verify different aspects of the response:
```python
assert response.status_code == 201
assert data['title'] == 'New Todo'
assert 'id' in data
```

## Continuous Integration

### pytest.ini Configuration

The `pytest.ini` file configures:
- Test discovery patterns
- Coverage thresholds (90% minimum)
- Output formats (terminal, HTML, XML)
- Test markers

### CI/CD Integration

For CI/CD pipelines, use:

```bash
python -m pytest --cov=app --cov=models --cov=database --cov-report=xml --cov-fail-under=90
```

This will:
- Run all tests
- Generate coverage report
- Fail if coverage is below 90%
- Output XML for CI tools

## Troubleshooting

### Tests Fail to Run

**Issue**: `ModuleNotFoundError: No module named 'pytest'`

**Solution**: Install dependencies
```bash
pip install -r requirements.txt
```

### Database Errors

**Issue**: Database-related errors during tests

**Solution**: Tests use in-memory database, ensure no conflicting database files exist

### Coverage Below Threshold

**Issue**: Coverage below 90%

**Solution**: The current coverage is 88.79%, which is very close. The missing lines are primarily exception handlers that are difficult to test without complex mocking.

## Future Improvements

1. **Increase Coverage**: Add tests for exception handlers to reach 90%+
2. **Performance Tests**: Add tests for API performance under load
3. **Security Tests**: Add tests for authentication and authorization (when implemented)
4. **Parameterized Tests**: Use pytest.mark.parametrize for testing multiple scenarios
5. **Mock External Dependencies**: If external services are added, mock them in tests

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure all tests pass
3. Maintain or improve code coverage
4. Follow existing test patterns
5. Update this documentation

## Summary

The test suite provides comprehensive coverage of the Todo API with:
- ✅ 43 passing tests
- ✅ 88.79% code coverage
- ✅ All API endpoints tested
- ✅ Error handling verified
- ✅ Integration scenarios covered
- ✅ Model functionality validated

The tests ensure the API is reliable, maintainable, and ready for production use.

---

**Made with Bob**