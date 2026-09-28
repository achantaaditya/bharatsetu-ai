import pytest
from fastapi.testclient import TestClient

def test_health_check(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "BharatSetu AI"

def test_auth_login_citizen(client: TestClient):
    response = client.post("/api/v1/auth/login", json={
        "email": "citizen@demo.local",
        "password": "Demo@1234"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "citizen@demo.local"
    assert data["user"]["role"] == "CITIZEN"

def test_auth_login_officer(client: TestClient):
    response = client.post("/api/v1/auth/login", json={
        "email": "officer@demo.local",
        "password": "Demo@1234"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["role"] == "OFFICER"

def test_auth_login_admin(client: TestClient):
    response = client.post("/api/v1/auth/login", json={
        "email": "admin@demo.local",
        "password": "Demo@1234"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["role"] == "ADMIN"

def test_user_registration(client: TestClient):
    response = client.post("/api/v1/auth/register", json={
        "email": "new.user.2047@example.com",
        "password": "SecurePassword@123",
        "full_name": "Kavya Murthy",
        "phone_number": "+91-9988776655",
        "state": "Karnataka",
        "district": "Bengaluru Urban",
        "preferred_language": "en"
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["full_name"] == "Kavya Murthy"

def test_services_list(client: TestClient):
    response = client.get("/api/v1/services")
    assert response.status_code == 200
    services = response.json()
    assert len(services) > 10
    assert any(s["name"] == "PM e-VIDYA Digital Learning Platform" for s in services)

def test_service_filtering(client: TestClient):
    response = client.get("/api/v1/services?category=agriculture")
    assert response.status_code == 200
    agri_services = response.json()
    assert len(agri_services) > 0
    assert any("Kisan" in s["name"] or "Fasal" in s["name"] for s in agri_services)

def test_schemes_list(client: TestClient):
    response = client.get("/api/v1/schemes")
    assert response.status_code == 200
    schemes = response.json()
    assert len(schemes) >= 15

def test_ai_chat_education(client: TestClient):
    response = client.post("/api/v1/ai/chat", json={
        "message": "What government services may help me if I am a student?",
        "language": "en"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["intent"] == "EDUCATION_OPPORTUNITY"
    assert len(data["recommended_actions"]) > 0
    assert len(data["service_recommendations"]) > 0
    assert "Viksit Bharat" in data["disclaimer"] or "BharatSetu AI" in data["disclaimer"]

def test_ai_chat_farmer(client: TestClient):
    response = client.post("/api/v1/ai/chat", json={
        "message": "I am a farmer and my crop is damaged because of unexpected rainfall.",
        "language": "en"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["intent"] == "AGRICULTURE_SUPPORT"
    assert data["complaint_prompt"] is not None
    assert "Crop Damage" in data["complaint_prompt"]["title"]

def test_ai_analyze_complaint(client: TestClient):
    response = client.post("/api/v1/ai/analyze-complaint", json={
        "title": "Severe road potholes and broken streetlights near bus stand",
        "description": "Deep potholes are causing multiple two-wheeler accidents and waterlogging during rains."
    })
    assert response.status_code == 200
    data = response.json()
    assert data["priority"] in ["MEDIUM", "HIGH", "CRITICAL"]
    assert "priority_factors" in data

def test_complaint_lifecycle(client: TestClient):
    # 1. Login citizen
    login_res = client.post("/api/v1/auth/login", json={
        "email": "citizen@demo.local",
        "password": "Demo@1234"
    })
    citizen_token = login_res.json()["access_token"]
    citizen_headers = {"Authorization": f"Bearer {citizen_token}"}

    # 2. Get categories
    cat_res = client.get("/api/v1/complaints/categories/all")
    categories = cat_res.json()
    road_cat = next(c for c in categories if "road" in c["name"].lower())

    # 3. Create complaint
    create_res = client.post("/api/v1/complaints", headers=citizen_headers, json={
        "title": "Open Manhole and Deep Potholes on Outer Ring Road",
        "description": "Pedestrians and cyclists are at immense risk. Traffic is dangerously backed up.",
        "category_id": road_cat["id"],
        "subcategory": "Potholes & Road Damage",
        "district": "Hyderabad",
        "state": "Telangana",
        "severity_hint": "HIGH",
        "public_infrastructure_impact": True
    })
    assert create_res.status_code == 201
    complaint = create_res.json()
    complaint_id = complaint["id"]
    assert complaint["status"] == "SUBMITTED"
    assert complaint["priority"] in ["HIGH", "CRITICAL"]
    assert complaint["ticket_number"].startswith("BS-2026-")

    # 4. Officer login & view assigned / list
    officer_res = client.post("/api/v1/auth/login", json={
        "email": "officer@demo.local",
        "password": "Demo@1234"
    })
    officer_token = officer_res.json()["access_token"]
    officer_headers = {"Authorization": f"Bearer {officer_token}"}

    # 5. Officer updates status to IN_PROGRESS
    status_res = client.post(f"/api/v1/complaints/{complaint_id}/status", headers=officer_headers, json={
        "status": "IN_PROGRESS",
        "remarks": "Field maintenance team dispatched with asphalt paving truck."
    })
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "IN_PROGRESS"

    # 6. Officer resolves complaint
    resolve_res = client.post(f"/api/v1/complaints/{complaint_id}/status", headers=officer_headers, json={
        "status": "RESOLVED",
        "remarks": "Potholes repaired and new reinforced manhole cover installed.",
        "resolution_notes": "Work completed and verified by assistant engineer."
    })
    assert resolve_res.status_code == 200
    assert resolve_res.json()["status"] == "RESOLVED"

    # 7. Citizen closes complaint and submits feedback
    close_res = client.post(f"/api/v1/complaints/{complaint_id}/status", headers=citizen_headers, json={
        "status": "CLOSED",
        "remarks": "Confirmed resolution. Road looks great!"
    })
    assert close_res.status_code == 200
    assert close_res.json()["status"] == "CLOSED"

    feedback_res = client.post(f"/api/v1/complaints/{complaint_id}/feedback", headers=citizen_headers, json={
        "rating": 5,
        "comment": "Outstanding quick turnaround and transparent tracking!",
        "is_satisfied": True
    })
    assert feedback_res.status_code == 200
    assert feedback_res.json()["rating"] == 5

def test_analytics_endpoints(client: TestClient):
    # Citizen analytics
    login_res = client.post("/api/v1/auth/login", json={"email": "citizen@demo.local", "password": "Demo@1234"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/v1/analytics/citizen", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "total_complaints" in data
    assert "status_distribution" in data

    # Impact analytics (public)
    impact_res = client.get("/api/v1/analytics/impact")
    assert impact_res.status_code == 200
    impact_data = impact_res.json()
    assert impact_data["citizens_served"] > 100
    assert impact_data["issues_reported"] >= 50
