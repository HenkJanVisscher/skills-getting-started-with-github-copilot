Let's add backend FastAPI tests in a separate tests directory.

Use pytest as the test runner and update requirements.txt to include it explicitly.

Structure the tests with the AAA pattern:
- Arrange: set up the API client and any required state
- Act: send the HTTP request to the FastAPI app
- Assert: verify the response status, payload, and observable state change

Scope the test coverage to the backend API behavior in src/app.py:
- test successful signup for an activity
- test duplicate signup is rejected with the expected error
- test unregister removes the participant from the activity

Keep the tests isolated and deterministic:
- use a separate tests/ directory
- use TestClient from fastapi.testclient
- restore the in-memory activities state between tests so one test does not leak into another

Run the backend tests with pytest and confirm they pass before considering the implementation done.
