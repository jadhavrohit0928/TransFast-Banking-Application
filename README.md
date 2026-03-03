# 🏦 NexaBank — Digital Banking Platform

Full-stack banking application built with **React 18 + Tailwind CSS** (frontend) and **.NET 8 Web API** (backend) with **SQL Server**.

## Features
- ✅ **JWT Authentication** — Secure login/register with BCrypt password hashing
- 💸 **Fund Transfer** — Atomic DB transactions (ACID compliant)
- 📊 **Dashboard** — Live balance, charts, recent transactions
- 📋 **Transaction History** — Filterable and searchable
- 🎁 ₹10,000 welcome bonus on registration

## Quick Start

### Backend
```bash
cd src/NexaBank.API
# Update appsettings.json with your SQL Server connection string
dotnet run
# API: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

### Frontend
```bash
cd nexabank-frontend
npm install
npm start
# App: http://localhost:3000
```

## Architecture
- **Clean Architecture** — Domain → Application → Infrastructure → API
- **React Query** — Server state management with automatic cache invalidation
- **EF Core Migrations** — Code-first schema management

## Tech Stack
| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, Tailwind CSS, React Query, Recharts |
| Backend    | .NET 8, ASP.NET Core Web API, EF Core   |
| Database   | SQL Server                              |
| Auth       | JWT Bearer + BCrypt                     |
| API Docs   | Swagger / OpenAPI                       |
