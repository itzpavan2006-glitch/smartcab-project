Spring Boot demo backend for SmartCab UI

Run:

1. Build:

   mvn -f backend-spring clean package

2. Run:

   mvn -f backend-spring spring-boot:run

This starts an in-memory H2 DB and creates demo users:
- admin@cab.io / admin123
- driver@cab.io / driver123
- user@cab.io / user123

Endpoints:
- POST /api/auth/register  {name,email,phone,password,role,vehicle,plate}
- POST /api/auth/login     {email,password}
- GET  /api/rides/customer/{id}
