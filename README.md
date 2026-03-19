# Order Management System

Our Order Management System provides dedicated dashboards for both users and admins, ensuring a seamless workflow for managing orders efficiently.

## Features

### User Dashboard
* **Order Tracking**: Users can track their orders as they progress through different stages.
* **Order Details**: Orders include essential details like user name, order amount, starting date, and deadline.
* **Navigation**: Users can easily navigate between order stages using "Previous" and "Next" buttons.

### Admin Dashboard
* **Full Order Control**: Admins have full control over order management, including creating, editing, and deleting orders.
* **Workflow Management**: Admins can move orders through various comprehensive workflow stages:
  - ECE Design
  - Customer Approval
  - HOA Approval
  - Ready to Measure
  - Material Ordered
  - Confirmation Received
  - Expected Arrival
  - Arrived
* **Additional Controls**: Admins can utilize features like "Create New Order" and view "Pending Requests" for user approvals.

### Authentication System
* **Complete Setup**: The system includes a robust and complete authentication setup.
* **Secure Sign-Up**: New users must sign up using an email and password, utilizing built-in validations for enhanced security.
* **Admin Approval**: After signing up, the account goes into a pending state. Users cannot log in to the system until an admin approves their request.

## Tech Stack
* Backend: Django & Django REST Framework
* Frontend: HTML, CSS, JavaScript

---
*Created and maintained for seamless order processing workflows.*
