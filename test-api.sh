#!/bin/bash

echo "Testing BuildHub Backend API"
echo "============================"

echo ""
echo "1. Health Check"
curl -s http://localhost:5002/health | jq .

echo ""
echo "2. Register User"
curl -s -X POST http://localhost:5002/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Smith","email":"jane@test.com","password":"password123"}' | jq .

echo ""
echo "3. Login"
curl -s -X POST http://localhost:5002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@test.com","password":"password123"}' | jq .

echo ""
echo "Done!"
