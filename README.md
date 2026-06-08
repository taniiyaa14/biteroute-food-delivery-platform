# BiteRoute

A full-stack food delivery platform built with React, Vite, Django REST Framework, Django Channels, and SQLite.

BiteRoute simulates a complete food delivery ecosystem with four user roles:

* Customer
* Vendor
* Driver
* Administrator

The application demonstrates role-based access control, vendor isolation, order lifecycle management, real-time updates via WebSockets, and REST API design.

---

## Features

### Customer

* Browse restaurant menus
* Add items to cart
* Place orders
* Track order status in real time

### Vendor

* Manage menu items
* Receive incoming orders
* Accept and process assigned orders

### Driver

* View available delivery requests
* Accept deliveries
* Complete delivery workflows

### Administrator

* Manage vendors
* Manage drivers
* Monitor deliveries
* Access platform-wide operational controls

---

## Tech Stack

### Frontend

* React
* Vite
* Axios

### Backend

* Django
* Django REST Framework
* Django Channels
* WebSockets

### Database

* SQLite

## System Design Highlights

### Multi-Role Authentication

The platform supports:

* Customer accounts
* Vendor accounts
* Driver accounts
* Administrator accounts

Each role receives access only to features relevant to its responsibilities.

### Vendor Isolation

Orders are tied to a specific vendor.

A vendor can:

* View only their own orders
* Manage only their own menu items
* Access only their own operational dashboard

### Driver Matching

Only available drivers receive delivery requests.

The first driver who accepts a delivery becomes assigned to that order.

### Real-Time Updates

Using Django Channels and WebSockets:

* Vendors receive order notifications instantly
* Drivers receive delivery requests in real time
* Customers can track order progress live
* Dashboards update without manual refresh

---

# Running the Project

## Start the Application
Clone the repository:

```bash
git clone https://github.com/taniiyaa14/biteroute-food-delivery-platform.git
cd biteroute-food-delivery-platform
```

## Local Development

Backend:

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
daphne -b 127.0.0.1 -p 8000 biteroute.asgi:application
```

Frontend:

```bash
npm install
npm run dev
```

## Docker

```bash
docker compose up --build
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:8000`.

## Demo Credentials

The repository includes a preconfigured SQLite database for evaluation purposes.

### Administrator Account

Email:

```text
admin@biteroute.in
```

Password:

```text
admin
```

Use this account to explore:

* Platform administration
* Vendor management
* Driver management
* Delivery management
* User creation and configuration

---

## Suggested Evaluation Flow

1. Login using the administrator account.
2. Explore the admin dashboard.
3. Review existing vendors, drivers, and menu items.
4. Create additional users if desired.
5. Simulate the complete order lifecycle:

   * Customer places order
   * Vendor accepts order
   * Driver accepts delivery
   * Order reaches delivered state
6. Observe real-time updates across dashboards.

---

## Real-Time Architecture

Django Channels manages WebSocket communication for:

* Order updates
* Vendor notifications
* Driver assignment events
* Delivery status tracking
* Dashboard synchronization

---

## Purpose of the Project

This project was developed to demonstrate:

* Full-stack application development
* REST API architecture
* Real-time communication using WebSockets
* Docker-based deployment
* Role-based authorization
* Multi-tenant application design
* End-to-end order lifecycle management

---

## Notes for Reviewers

* The project is fully containerized.
* No manual database setup is required.
* The SQLite database is included for demonstration purposes.
* Existing demo data may already be available after startup.
* The administrator account can be used immediately to explore platform functionality.

Thank you for reviewing BiteRoute.
