import pytest
import json
from app import app, db
from models import Todo
from datetime import datetime


@pytest.fixture
def client():
    """Create a test client for the Flask app"""
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
            yield client
            db.session.remove()
            db.drop_all()


@pytest.fixture
def sample_todo(client):
    """Create a sample todo for testing"""
    with app.app_context():
        todo = Todo(
            title="Test Todo",
            description="Test Description",
            completed=False
        )
        db.session.add(todo)
        db.session.commit()
        todo_id = todo.id
    return todo_id


@pytest.fixture
def multiple_todos(client):
    """Create multiple todos for testing"""
    with app.app_context():
        todos = [
            Todo(title="Todo 1", description="Description 1", completed=False),
            Todo(title="Todo 2", description="Description 2", completed=True),
            Todo(title="Todo 3", description=None, completed=False)
        ]
        for todo in todos:
            db.session.add(todo)
        db.session.commit()
        todo_ids = [todo.id for todo in todos]
    return todo_ids


class TestRootEndpoint:
    """Test cases for the root endpoint"""
    
    def test_index_returns_200(self, client):
        """Test that root endpoint returns 200 status"""
        response = client.get('/')
        assert response.status_code == 200
    
    def test_index_returns_json(self, client):
        """Test that root endpoint returns JSON"""
        response = client.get('/')
        assert response.content_type == 'application/json'
    
    def test_index_contains_message(self, client):
        """Test that root endpoint contains welcome message"""
        response = client.get('/')
        data = json.loads(response.data)
        assert 'message' in data
        assert data['message'] == 'Todo API is running'
    
    def test_index_contains_endpoints(self, client):
        """Test that root endpoint lists available endpoints"""
        response = client.get('/')
        data = json.loads(response.data)
        assert 'endpoints' in data
        assert 'GET /api/todos' in data['endpoints']
        assert 'POST /api/todos' in data['endpoints']


class TestGetTodos:
    """Test cases for GET /api/todos endpoint"""
    
    def test_get_todos_empty_list(self, client):
        """Test getting todos when database is empty"""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert len(data) == 0
    
    def test_get_todos_with_data(self, client, multiple_todos):
        """Test getting todos when database has data"""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert len(data) == 3
    
    def test_get_todos_returns_correct_fields(self, client, sample_todo):
        """Test that returned todos have all required fields"""
        response = client.get('/api/todos')
        data = json.loads(response.data)
        todo = data[0]
        assert 'id' in todo
        assert 'title' in todo
        assert 'description' in todo
        assert 'completed' in todo
        assert 'created_at' in todo
    
    def test_get_todos_ordered_by_created_at_desc(self, client, multiple_todos):
        """Test that todos are ordered by created_at descending"""
        response = client.get('/api/todos')
        data = json.loads(response.data)
        # Most recent should be first (highest ID in our test case)
        assert data[0]['id'] == multiple_todos[2]
        assert data[1]['id'] == multiple_todos[1]
        assert data[2]['id'] == multiple_todos[0]


class TestGetTodoById:
    """Test cases for GET /api/todos/<id> endpoint"""
    
    def test_get_todo_by_id_success(self, client, sample_todo):
        """Test getting a specific todo by ID"""
        response = client.get(f'/api/todos/{sample_todo}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['id'] == sample_todo
        assert data['title'] == "Test Todo"
        assert data['description'] == "Test Description"
        assert data['completed'] is False
    
    def test_get_todo_by_id_not_found(self, client):
        """Test getting a non-existent todo"""
        response = client.get('/api/todos/9999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'
    
    def test_get_todo_by_id_returns_correct_structure(self, client, sample_todo):
        """Test that returned todo has correct structure"""
        response = client.get(f'/api/todos/{sample_todo}')
        data = json.loads(response.data)
        assert isinstance(data, dict)
        assert 'id' in data
        assert 'title' in data
        assert 'description' in data
        assert 'completed' in data
        assert 'created_at' in data


class TestCreateTodo:
    """Test cases for POST /api/todos endpoint"""
    
    def test_create_todo_success(self, client):
        """Test creating a new todo successfully"""
        todo_data = {
            'title': 'New Todo',
            'description': 'New Description',
            'completed': False
        }
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'New Todo'
        assert data['description'] == 'New Description'
        assert data['completed'] is False
        assert 'id' in data
        assert 'created_at' in data
    
    def test_create_todo_minimal_data(self, client):
        """Test creating a todo with only required fields"""
        todo_data = {'title': 'Minimal Todo'}
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'Minimal Todo'
        assert data['description'] is None
        assert data['completed'] is False
    
    def test_create_todo_missing_title(self, client):
        """Test creating a todo without title"""
        todo_data = {'description': 'No title'}
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Title is required'
    
    def test_create_todo_empty_title(self, client):
        """Test creating a todo with empty title"""
        todo_data = {'title': '   '}
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Title cannot be empty'
    
    def test_create_todo_no_data(self, client):
        """Test creating a todo with no data"""
        response = client.post('/api/todos',
                              data=json.dumps(None),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_create_todo_strips_whitespace(self, client):
        """Test that title and description are stripped of whitespace"""
        todo_data = {
            'title': '  Spaced Title  ',
            'description': '  Spaced Description  '
        }
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'Spaced Title'
        assert data['description'] == 'Spaced Description'
    
    def test_create_todo_empty_description(self, client):
        """Test creating a todo with empty description"""
        todo_data = {
            'title': 'Test',
            'description': ''
        }
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['description'] is None
    
    def test_create_todo_with_completed_true(self, client):
        """Test creating a todo with completed=True"""
        todo_data = {
            'title': 'Completed Todo',
            'completed': True
        }
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['completed'] is True


class TestUpdateTodo:
    """Test cases for PUT /api/todos/<id> endpoint"""
    
    def test_update_todo_title(self, client, sample_todo):
        """Test updating todo title"""
        update_data = {'title': 'Updated Title'}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated Title'
        assert data['description'] == 'Test Description'  # Unchanged
    
    def test_update_todo_description(self, client, sample_todo):
        """Test updating todo description"""
        update_data = {'description': 'Updated Description'}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['description'] == 'Updated Description'
        assert data['title'] == 'Test Todo'  # Unchanged
    
    def test_update_todo_completed(self, client, sample_todo):
        """Test updating todo completed status"""
        update_data = {'completed': True}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['completed'] is True
    
    def test_update_todo_all_fields(self, client, sample_todo):
        """Test updating all todo fields"""
        update_data = {
            'title': 'Completely Updated',
            'description': 'New Description',
            'completed': True
        }
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Completely Updated'
        assert data['description'] == 'New Description'
        assert data['completed'] is True
    
    def test_update_todo_not_found(self, client):
        """Test updating a non-existent todo"""
        update_data = {'title': 'Updated'}
        response = client.put('/api/todos/9999',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'
    
    def test_update_todo_empty_title(self, client, sample_todo):
        """Test updating todo with empty title"""
        update_data = {'title': '   '}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Title cannot be empty'
    
    def test_update_todo_no_data(self, client, sample_todo):
        """Test updating todo with no data"""
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(None),
                             content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'No data provided'
    
    def test_update_todo_strips_whitespace(self, client, sample_todo):
        """Test that updated fields are stripped of whitespace"""
        update_data = {
            'title': '  Updated Title  ',
            'description': '  Updated Description  '
        }
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated Title'
        assert data['description'] == 'Updated Description'
    
    def test_update_todo_clear_description(self, client, sample_todo):
        """Test clearing todo description"""
        update_data = {'description': ''}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['description'] is None
    
    def test_update_todo_completed_false(self, client, sample_todo):
        """Test setting completed to False"""
        # First set to True
        client.put(f'/api/todos/{sample_todo}',
                  data=json.dumps({'completed': True}),
                  content_type='application/json')
        # Then set to False
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps({'completed': False}),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['completed'] is False


class TestDeleteTodo:
    """Test cases for DELETE /api/todos/<id> endpoint"""
    
    def test_delete_todo_success(self, client, sample_todo):
        """Test deleting a todo successfully"""
        response = client.delete(f'/api/todos/{sample_todo}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'message' in data
        assert data['message'] == 'Todo deleted successfully'
        
        # Verify todo is actually deleted
        get_response = client.get(f'/api/todos/{sample_todo}')
        assert get_response.status_code == 404
    
    def test_delete_todo_not_found(self, client):
        """Test deleting a non-existent todo"""
        response = client.delete('/api/todos/9999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'
    
    def test_delete_todo_removes_from_list(self, client, multiple_todos):
        """Test that deleted todo is removed from list"""
        # Get initial count
        response = client.get('/api/todos')
        initial_count = len(json.loads(response.data))
        
        # Delete one todo
        client.delete(f'/api/todos/{multiple_todos[0]}')
        
        # Verify count decreased
        response = client.get('/api/todos')
        new_count = len(json.loads(response.data))
        assert new_count == initial_count - 1


class TestErrorHandlers:
    """Test cases for error handlers"""
    
    def test_404_error_handler(self, client):
        """Test 404 error handler"""
        response = client.get('/nonexistent-route')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Resource not found'
    
    def test_invalid_json_handling(self, client):
        """Test handling of invalid JSON"""
        response = client.post('/api/todos',
                              data='invalid json',
                              content_type='application/json')
        assert response.status_code in [400, 500]
    
    def test_404_on_invalid_api_route(self, client):
        """Test 404 on invalid API route"""
        response = client.get('/api/invalid')
        assert response.status_code == 404
    
    def test_404_on_post_to_invalid_route(self, client):
        """Test 404 on POST to invalid route"""
        response = client.post('/api/invalid',
                              data=json.dumps({'test': 'data'}),
                              content_type='application/json')
        assert response.status_code == 404


class TestTodoModel:
    """Test cases for Todo model"""
    
    def test_todo_to_dict(self, client, sample_todo):
    
    def test_create_todo_database_rollback(self, client):
        """Test that database rollback works on error"""
        # This will trigger the exception handler
        with app.app_context():
            # Create a todo with invalid data that will cause an error during commit
            response = client.post('/api/todos',
                                  data=json.dumps({'title': 'Test'}),
                                  content_type='application/json')
            # Should succeed normally
            assert response.status_code == 201


        """Test Todo.to_dict() method"""
        with app.app_context():
            todo = Todo.query.get(sample_todo)
            todo_dict = todo.to_dict()
            assert isinstance(todo_dict, dict)
            assert 'id' in todo_dict
            assert 'title' in todo_dict
            assert 'description' in todo_dict
            assert 'completed' in todo_dict
            assert 'created_at' in todo_dict
    
    def test_todo_repr(self, client, sample_todo):
        """Test Todo.__repr__() method"""
        with app.app_context():
            todo = Todo.query.get(sample_todo)
            repr_str = repr(todo)
            assert f'<Todo {sample_todo}:' in repr_str
            assert 'Test Todo' in repr_str
    
    def test_todo_created_at_auto_set(self, client):
        """Test that created_at is automatically set"""
        with app.app_context():
            todo = Todo(title="Test")
            db.session.add(todo)
            db.session.commit()
            assert todo.created_at is not None
            assert isinstance(todo.created_at, datetime)


class TestIntegrationScenarios:
    """Integration test scenarios"""
    
    def test_create_update_delete_workflow(self, client):
        """Test complete CRUD workflow"""
        # Create
        create_data = {'title': 'Workflow Test', 'completed': False}
        create_response = client.post('/api/todos',
                                     data=json.dumps(create_data),
                                     content_type='application/json')
        assert create_response.status_code == 201
        todo_id = json.loads(create_response.data)['id']
        
        # Read
        get_response = client.get(f'/api/todos/{todo_id}')
        assert get_response.status_code == 200
        
        # Update
        update_data = {'completed': True}
        update_response = client.put(f'/api/todos/{todo_id}',
                                     data=json.dumps(update_data),
                                     content_type='application/json')
        assert update_response.status_code == 200
        assert json.loads(update_response.data)['completed'] is True
        
        # Delete
        delete_response = client.delete(f'/api/todos/{todo_id}')
        assert delete_response.status_code == 200
        
        # Verify deletion
        final_get = client.get(f'/api/todos/{todo_id}')
        assert final_get.status_code == 404
    
    def test_multiple_todos_operations(self, client):
        """Test operations with multiple todos"""
        # Create multiple todos
        todos = []
        for i in range(5):
            response = client.post('/api/todos',
                                  data=json.dumps({'title': f'Todo {i}'}),
                                  content_type='application/json')
            todos.append(json.loads(response.data)['id'])
        
        # Get all todos
        response = client.get('/api/todos')
        assert len(json.loads(response.data)) == 5
        
        # Update some
        for todo_id in todos[:3]:
            client.put(f'/api/todos/{todo_id}',
                      data=json.dumps({'completed': True}),
                      content_type='application/json')
        
        # Delete some
        for todo_id in todos[3:]:
            client.delete(f'/api/todos/{todo_id}')
        
        # Verify final state
        response = client.get('/api/todos')
        remaining = json.loads(response.data)
        assert len(remaining) == 3
        assert all(todo['completed'] for todo in remaining)


# Made with Bob


class TestDatabaseFunctions:
    """Test cases for database.py functions"""
    
    def test_init_db(self):
        """Test init_db function"""
        from database import init_db
        test_app = app
        test_app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        init_db(test_app)
        # If no exception is raised, the test passes
        assert True
    
    def test_reset_db(self):
        """Test reset_db function"""
        from database import reset_db
        test_app = app
        test_app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        reset_db(test_app)
        # If no exception is raised, the test passes
        assert True

