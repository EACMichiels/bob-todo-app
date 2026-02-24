/*
 * ============================================================================
 * API CONFIGURATION
 * ============================================================================
 * This section defines the base URL for our backend API server.
 * All API requests will be made to endpoints starting with this URL.
 *
 * Example: If we want to fetch todos, the full URL will be:
 * http://localhost:3000/api/todos
 */
const API_BASE_URL = 'http://localhost:3000/api';

/*
 * ============================================================================
 * STATE MANAGEMENT
 * ============================================================================
 * These variables store the application's current state in memory.
 *
 * - todos: An array that holds all todo items fetched from the server
 * - currentFilter: Tracks which filter is active ('all', 'active', or 'completed')
 *
 * Why we need state:
 * Instead of constantly querying the DOM or server, we keep a local copy of data
 * that we can quickly access and manipulate. This makes our app faster and more responsive.
 */
let todos = [];
let currentFilter = 'all';

/*
 * ============================================================================
 * DOM ELEMENT REFERENCES
 * ============================================================================
 * We cache references to DOM elements that we'll use frequently throughout the app.
 *
 * Why cache DOM elements?
 * - Performance: Looking up elements with getElementById is fast, but doing it once
 *   and storing the reference is even faster
 * - Convenience: We can use these variables anywhere in our code without repeated lookups
 * - Readability: Variable names make the code more self-documenting
 */
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');
const retryBtn = document.getElementById('retryBtn');
const totalCount = document.getElementById('totalCount');
const activeCount = document.getElementById('activeCount');
const completedCount = document.getElementById('completedCount');
const filterBtns = document.querySelectorAll('.filter-btn');

/*
 * ============================================================================
 * APPLICATION INITIALIZATION
 * ============================================================================
 * This event listener waits for the DOM to be fully loaded before running our code.
 *
 * Why use DOMContentLoaded?
 * - Ensures all HTML elements exist before we try to access them
 * - Prevents errors from trying to manipulate elements that haven't loaded yet
 * - Standard practice for JavaScript that interacts with the DOM
 */
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();  // Set up all button clicks and keyboard events
    loadTodos();                 // Fetch initial data from the server
});

/*
 * ============================================================================
 * EVENT LISTENER SETUP
 * ============================================================================
 * Purpose: Attach event handlers to interactive elements in the UI
 *
 * This function sets up all the event listeners our app needs:
 * 1. Click handler for the "Add" button
 * 2. Enter key handler for the input field (so users can press Enter to add todos)
 * 3. Click handler for the retry button (when there's an error)
 * 4. Click handlers for filter buttons (All, Active, Completed)
 *
 * Why separate this into its own function?
 * - Organization: Keeps all event setup in one place
 * - Maintainability: Easy to see all user interactions at a glance
 * - Reusability: Could be called again if we need to reset listeners
 */
function initializeEventListeners() {
    // Handle clicking the "Add" button
    addBtn.addEventListener('click', handleAddTodo);
    
    // Handle pressing Enter in the input field
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAddTodo();
        }
    });
    
    // Handle clicking the retry button when there's an error
    retryBtn.addEventListener('click', loadTodos);
    
    // Handle clicking filter buttons (All, Active, Completed)
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update which filter is active
            currentFilter = btn.dataset.filter;
            
            // Update button styling to show which is active
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Re-render the todo list with the new filter
            renderTodos();
        });
    });
}

/*
 * ============================================================================
 * API FUNCTIONS - COMMUNICATING WITH THE SERVER
 * ============================================================================
 * These functions handle all communication with our backend server.
 * They use the Fetch API to make HTTP requests.
 *
 * WHY ASYNC/AWAIT?
 * ----------------
 * Network requests take time - we don't know exactly when the server will respond.
 * Without async/await, our code would freeze waiting for responses.
 *
 * How async/await works:
 * 1. 'async' keyword: Marks a function as asynchronous, meaning it will return a Promise
 * 2. 'await' keyword: Pauses execution until a Promise resolves, but doesn't block other code
 * 3. This makes asynchronous code look and behave like synchronous code
 *
 * Example flow:
 * - We call fetchTodos()
 * - It sends a request to the server
 * - While waiting, JavaScript can do other things (handle clicks, animations, etc.)
 * - When the server responds, execution continues from the 'await' line
 * - We get the data and return it
 *
 * Alternative without async/await (harder to read):
 * fetch(url).then(response => response.json()).then(data => { ... })
 */

/**
 * Fetch all todos from the server
 *
 * HTTP Method: GET
 * Endpoint: /api/todos
 *
 * How this works:
 * 1. Send a GET request to the server
 * 2. Wait for the response (await pauses here)
 * 3. Check if the response is successful (status 200-299)
 * 4. If not successful, throw an error (caught by try/catch in calling function)
 * 5. Parse the JSON response body into a JavaScript object/array
 * 6. Return the parsed data
 *
 * @returns {Promise<Array>} Array of todo objects
 * @throws {Error} If the server request fails
 */
async function fetchTodos() {
    // Send GET request and wait for response
    const response = await fetch(`${API_BASE_URL}/todos`);
    
    // Check if request was successful (status 200-299)
    if (!response.ok) {
        // Throw error to be caught by try/catch block in calling function
        throw new Error('Failed to fetch todos');
    }
    
    // Parse JSON response body and return it
    // await is needed because .json() is also asynchronous
    return await response.json();
}

/**
 * Create a new todo on the server
 *
 * HTTP Method: POST
 * Endpoint: /api/todos
 *
 * How this works:
 * 1. Send a POST request with the todo title in the request body
 * 2. Set Content-Type header to tell server we're sending JSON
 * 3. Convert JavaScript object to JSON string with JSON.stringify()
 * 4. Wait for server to create the todo and respond
 * 5. Return the newly created todo (with server-generated ID and timestamp)
 *
 * @param {string} title - The text content of the new todo
 * @returns {Promise<Object>} The newly created todo object from the server
 * @throws {Error} If the server request fails
 */
async function createTodo(title) {
    const response = await fetch(`${API_BASE_URL}/todos`, {
        method: 'POST',  // POST is used for creating new resources
        headers: {
            // Tell server we're sending JSON data
            'Content-Type': 'application/json',
        },
        // Convert JavaScript object to JSON string for transmission
        body: JSON.stringify({ title }),
    });
    
    if (!response.ok) {
        throw new Error('Failed to create todo');
    }
    
    // Return the newly created todo (includes server-generated ID)
    return await response.json();
}

/**
 * Update an existing todo on the server
 *
 * HTTP Method: PUT
 * Endpoint: /api/todos/:id
 *
 * How this works:
 * 1. Send a PUT request to update a specific todo (identified by ID in URL)
 * 2. Include the fields to update in the request body
 * 3. Server updates the todo and returns the updated version
 *
 * Common use case: Toggling the 'completed' status of a todo
 *
 * @param {number} id - The ID of the todo to update
 * @param {Object} updates - Object containing fields to update (e.g., {completed: true})
 * @returns {Promise<Object>} The updated todo object from the server
 * @throws {Error} If the server request fails
 */
async function updateTodo(id, updates) {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'PUT',  // PUT is used for updating existing resources
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
    });
    
    if (!response.ok) {
        throw new Error('Failed to update todo');
    }
    
    // Return the updated todo from the server
    return await response.json();
}

/**
 * Delete a todo from the server
 *
 * HTTP Method: DELETE
 * Endpoint: /api/todos/:id
 *
 * How this works:
 * 1. Send a DELETE request with the todo ID in the URL
 * 2. Server removes the todo from the database
 * 3. No response body needed (just success/failure status)
 *
 * @param {number} id - The ID of the todo to delete
 * @returns {Promise<void>} No return value, just confirms deletion succeeded
 * @throws {Error} If the server request fails
 */
async function deleteTodo(id) {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'DELETE',  // DELETE is used for removing resources
    });
    
    if (!response.ok) {
        throw new Error('Failed to delete todo');
    }
    // No return value needed - deletion confirmed by successful response
}

/*
 * ============================================================================
 * UI STATE MANAGEMENT
 * ============================================================================
 * These functions control what the user sees based on the app's current state.
 * We show different UI elements depending on whether we're:
 * - Loading data from the server
 * - Displaying an error
 * - Showing todos (or an empty state if there are none)
 *
 * Why separate state management functions?
 * - Single Responsibility: Each function has one clear purpose
 * - Consistency: Ensures UI state changes happen the same way everywhere
 * - Maintainability: Easy to update UI behavior in one place
 */

/**
 * Show the loading spinner while fetching data
 *
 * Hides all other states and displays only the loading indicator.
 * This gives users feedback that something is happening.
 */
function showLoading() {
    todoList.style.display = 'none';
    emptyState.style.display = 'none';
    errorState.style.display = 'none';
    loadingState.style.display = 'block';
}

/**
 * Show an error message to the user
 *
 * @param {string} message - The error message to display
 *
 * Used when API calls fail or other errors occur.
 * Provides clear feedback about what went wrong.
 */
function showError(message) {
    todoList.style.display = 'none';
    emptyState.style.display = 'none';
    loadingState.style.display = 'none';
    errorState.style.display = 'block';
    errorMessage.textContent = message;
}

/**
 * Show the main content area (todos or empty state)
 *
 * Decides whether to show:
 * - The todo list (if there are filtered todos to display)
 * - The empty state message (if no todos match the current filter)
 *
 * This function is smart - it checks the current filter and only shows
 * the empty state if there are truly no todos to display.
 */
function showContent() {
    loadingState.style.display = 'none';
    errorState.style.display = 'none';
    
    // Check if there are any todos matching the current filter
    if (getFilteredTodos().length === 0) {
        todoList.style.display = 'none';
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
        todoList.style.display = 'flex';
    }
}

/*
 * ============================================================================
 * DATA MANAGEMENT WITH ERROR HANDLING
 * ============================================================================
 * These functions manage the application's data and handle user interactions.
 * They all use async/await for API calls and implement comprehensive error handling.
 *
 * ERROR HANDLING STRATEGY:
 * ------------------------
 * We use try/catch blocks to handle errors gracefully:
 *
 * 1. TRY block: Contains code that might fail (API calls)
 * 2. CATCH block: Runs if an error occurs in the try block
 * 3. FINALLY block: Runs regardless of success/failure (cleanup code)
 *
 * Why this matters:
 * - Network requests can fail (server down, no internet, timeout)
 * - Without error handling, the app would crash or freeze
 * - With error handling, we can show helpful messages and let users retry
 *
 * Error handling flow:
 * 1. Try to perform the operation
 * 2. If it fails, catch the error
 * 3. Log the error for debugging (console.error)
 * 4. Show a user-friendly message (alert or error state)
 * 5. Clean up any temporary UI changes (finally block)
 */

/**
 * Load all todos from the server and display them
 *
 * This is called when:
 * - The app first loads
 * - The user clicks the retry button after an error
 *
 * Flow:
 * 1. Show loading spinner
 * 2. Fetch todos from server (await pauses here until data arrives)
 * 3. Store todos in our local state
 * 4. Render todos to the screen
 * 5. Update statistics
 * 6. Show the content (or empty state)
 *
 * Error handling:
 * - If the fetch fails, catch the error
 * - Log it for developers to debug
 * - Show user-friendly error message with retry option
 *
 * @returns {Promise<void>}
 */
async function loadTodos() {
    try {
        showLoading();
        
        // Fetch todos from server - await pauses execution until data arrives
        todos = await fetchTodos();
        
        // Update the UI with the new data
        renderTodos();
        updateStats();
        showContent();
    } catch (error) {
        // If anything goes wrong, log the error and show user-friendly message
        console.error('Error loading todos:', error);
        showError('Failed to load todos. Please check if the server is running.');
    }
}

/**
 * Handle adding a new todo
 *
 * Flow:
 * 1. Get and validate the input text
 * 2. Disable the button to prevent double-clicks
 * 3. Send the new todo to the server
 * 4. Add the server's response to our local state
 * 5. Clear the input and update the UI
 * 6. Re-enable the button
 *
 * Why use finally block?
 * - The button must be re-enabled whether the request succeeds or fails
 * - finally runs in both cases, ensuring cleanup always happens
 * - Without it, a failed request would leave the button permanently disabled
 *
 * @returns {Promise<void>}
 */
async function handleAddTodo() {
    // Get input value and remove whitespace from both ends
    const title = todoInput.value.trim();
    
    // Validate: Don't add empty todos
    if (!title) {
        todoInput.focus();  // Focus input so user can try again
        return;
    }
    
    try {
        // Disable button and show loading state to prevent duplicate submissions
        addBtn.disabled = true;
        addBtn.textContent = 'Adding...';
        
        // Create todo on server - await pauses until server responds
        const newTodo = await createTodo(title);
        
        // Add the new todo (with server-generated ID) to our local state
        todos.push(newTodo);
        
        // Update the UI
        todoInput.value = '';  // Clear the input field
        renderTodos();         // Re-render the list with the new todo
        updateStats();         // Update the counters
        showContent();         // Ensure content is visible (not empty state)
        todoInput.focus();     // Focus input for next todo
    } catch (error) {
        // If creation fails, log error and alert user
        console.error('Error adding todo:', error);
        alert('Failed to add todo. Please try again.');
    } finally {
        // Always re-enable the button, whether request succeeded or failed
        // This ensures the UI doesn't get stuck in a disabled state
        addBtn.disabled = false;
        addBtn.innerHTML = '<span class="btn-icon">+</span>Add';
    }
}

/**
 * Toggle a todo's completed status
 *
 * Flow:
 * 1. Find the todo in our local state
 * 2. Send update request to server with opposite completed value
 * 3. Update our local state with the server's response
 * 4. Re-render the UI to show the change
 *
 * Why update local state with server response?
 * - Server is the source of truth
 * - Server might add timestamps or other data
 * - Ensures our local state matches the database
 *
 * @param {number} id - The ID of the todo to toggle
 * @returns {Promise<void>}
 */
async function handleToggleComplete(id) {
    // Find the todo in our local state
    const todo = todos.find(t => t.id === id);
    if (!todo) return;  // Safety check: todo might have been deleted
    
    try {
        // Send update to server with opposite completed value
        const updatedTodo = await updateTodo(id, { completed: !todo.completed });
        
        // Update our local state with the server's response
        const index = todos.findIndex(t => t.id === id);
        todos[index] = updatedTodo;
        
        // Re-render to show the change
        renderTodos();
        updateStats();
    } catch (error) {
        console.error('Error toggling todo:', error);
        alert('Failed to update todo. Please try again.');
    }
}

/**
 * Delete a todo after user confirmation
 *
 * Flow:
 * 1. Ask user to confirm deletion
 * 2. If confirmed, delete from server
 * 3. Remove from local state
 * 4. Update UI
 *
 * Why ask for confirmation?
 * - Deletion is permanent and can't be undone
 * - Prevents accidental deletions
 * - Standard UX practice for destructive actions
 *
 * @param {number} id - The ID of the todo to delete
 * @returns {Promise<void>}
 */
async function handleDeleteTodo(id) {
    // Ask for confirmation before deleting
    if (!confirm('Are you sure you want to delete this todo?')) {
        return;  // User cancelled, do nothing
    }
    
    try {
        // Delete from server
        await deleteTodo(id);
        
        // Remove from local state using filter (creates new array without this todo)
        todos = todos.filter(t => t.id !== id);
        
        // Update UI
        renderTodos();
        updateStats();
        showContent();  // Might need to show empty state if this was the last todo
    } catch (error) {
        console.error('Error deleting todo:', error);
        alert('Failed to delete todo. Please try again.');
    }
}

/*
 * ============================================================================
 * FILTERING
 * ============================================================================
 * Purpose: Filter todos based on their completion status
 *
 * This allows users to view:
 * - All todos
 * - Only active (incomplete) todos
 * - Only completed todos
 */

/**
 * Get todos filtered by the current filter setting
 *
 * Uses the Array.filter() method to create a new array containing only
 * todos that match the current filter criteria.
 *
 * How filter() works:
 * - Takes a function that returns true/false for each item
 * - Returns a new array with only items where the function returned true
 * - Original array is not modified
 *
 * @returns {Array} Filtered array of todo objects
 */
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            // Return only todos where completed is false
            return todos.filter(todo => !todo.completed);
        case 'completed':
            // Return only todos where completed is true
            return todos.filter(todo => todo.completed);
        default:
            // 'all' filter - return all todos
            return todos;
    }
}

/*
 * ============================================================================
 * RENDERING - DISPLAYING DATA IN THE DOM
 * ============================================================================
 * These functions convert our JavaScript data into HTML elements that users can see.
 *
 * Rendering strategy:
 * 1. Get the data to display (filtered todos)
 * 2. Clear the existing HTML
 * 3. Create new HTML elements for each todo
 * 4. Add them to the DOM
 *
 * Why re-render everything?
 * - Simpler than trying to update individual elements
 * - Ensures UI always matches data state
 * - Fast enough for typical todo list sizes
 * - More complex apps might use virtual DOM (React, Vue) for optimization
 */

/**
 * Render all todos to the screen
 *
 * This function is called whenever the todo list needs to be updated:
 * - After loading todos from server
 * - After adding a new todo
 * - After toggling completion
 * - After deleting a todo
 * - After changing the filter
 *
 * Process:
 * 1. Get filtered todos based on current filter
 * 2. Clear existing todo elements
 * 3. Create and append new elements for each todo
 */
function renderTodos() {
    // Get todos matching the current filter
    const filteredTodos = getFilteredTodos();
    
    // Clear existing todos from the DOM
    todoList.innerHTML = '';
    
    // Create and append an element for each todo
    filteredTodos.forEach(todo => {
        const todoItem = createTodoElement(todo);
        todoList.appendChild(todoItem);
    });
}

/**
 * Create a DOM element for a single todo
 *
 * This function builds the HTML structure for one todo item:
 * - Container div with appropriate classes
 * - Checkbox for quick toggle
 * - Text span showing the todo title
 * - Action buttons (Complete/Undo and Delete)
 *
 * Why create elements with JavaScript instead of HTML templates?
 * - Dynamic: Can create any number of todos
 * - Data-driven: Element reflects the todo's current state
 * - Event handlers: Can attach click handlers directly
 *
 * Structure created:
 * <div class="todo-item [completed]">
 *   <input type="checkbox" class="todo-checkbox" />
 *   <span class="todo-text">Todo title</span>
 *   <div class="todo-actions">
 *     <button class="todo-btn complete-btn">Complete/Undo</button>
 *     <button class="todo-btn delete-btn">Delete</button>
 *   </div>
 * </div>
 *
 * @param {Object} todo - The todo object to render
 * @returns {HTMLElement} The created DOM element
 */
function createTodoElement(todo) {
    // Create container div
    const div = document.createElement('div');
    div.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    div.dataset.id = todo.id;  // Store ID for reference
    
    // Create checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => handleToggleComplete(todo.id));
    
    // Create text span
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.title;
    
    // Create actions container
    const actions = document.createElement('div');
    actions.className = 'todo-actions';
    
    // Create complete/undo button
    const completeBtn = document.createElement('button');
    completeBtn.className = 'todo-btn complete-btn';
    completeBtn.textContent = todo.completed ? 'Undo' : 'Complete';
    completeBtn.addEventListener('click', () => handleToggleComplete(todo.id));
    
    // Create delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-btn delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => handleDeleteTodo(todo.id));
    
    // Assemble the structure
    actions.appendChild(completeBtn);
    actions.appendChild(deleteBtn);
    
    div.appendChild(checkbox);
    div.appendChild(text);
    div.appendChild(actions);
    
    return div;
}

/**
 * Update the statistics display
 *
 * Calculates and displays:
 * - Total number of todos
 * - Number of active (incomplete) todos
 * - Number of completed todos
 *
 * Uses Array.filter() to count todos matching each criteria.
 * This is called after any operation that changes the todo list.
 */
function updateStats() {
    const total = todos.length;
    const active = todos.filter(t => !t.completed).length;
    const completed = todos.filter(t => t.completed).length;
    
    // Update the DOM elements with the new counts
    totalCount.textContent = total;
    activeCount.textContent = active;
    completedCount.textContent = completed;
}

/*
 * ============================================================================
 * UTILITY FUNCTIONS
 * ============================================================================
 * Helper functions that provide reusable functionality
 */

/**
 * Debounce function - Limits how often a function can be called
 *
 * Purpose: Prevent a function from being called too frequently
 *
 * Use case example:
 * - Search input that triggers API calls
 * - Without debounce: API call on every keystroke (expensive, overwhelming)
 * - With debounce: API call only after user stops typing for X milliseconds
 *
 * How it works:
 * 1. When the debounced function is called, start a timer
 * 2. If called again before timer expires, cancel the old timer and start a new one
 * 3. Only execute the actual function when the timer expires
 *
 * This creates a "wait period" after the last call before executing.
 *
 * @param {Function} func - The function to debounce
 * @param {number} wait - Milliseconds to wait before executing
 * @returns {Function} Debounced version of the function
 */
function debounce(func, wait) {
    let timeout;  // Stores the timer ID
    
    // Return a new function that wraps the original
    return function executedFunction(...args) {
        // Define what happens when the timer expires
        const later = () => {
            clearTimeout(timeout);
            func(...args);  // Execute the original function
        };
        
        // Clear any existing timer (resets the wait period)
        clearTimeout(timeout);
        
        // Start a new timer
        timeout = setTimeout(later, wait);
    };
}

/*
 * ============================================================================
 * MODULE EXPORTS
 * ============================================================================
 * Export functions for testing purposes (if running in Node.js environment)
 *
 * This allows us to test our API functions in isolation without needing
 * a browser environment. The check ensures this code only runs in Node.js,
 * not in the browser where 'module' is undefined.
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        fetchTodos,
        createTodo,
        updateTodo,
        deleteTodo,
    };
}

// Made with Bob
