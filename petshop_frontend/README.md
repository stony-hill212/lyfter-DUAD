Farley’s Pet Shop – Frontend 🐾

A responsive pet shop web application built with HTML5, CSS3, JavaScript, and Axios. The frontend connects to a Flask REST API to provide customers with an interactive shopping experience and administrators with product inventory management.

📌 Project Overview

Farley’s Pet Shop is the frontend component of a full-stack pet shop application.

The application allows customers to browse products, search the catalogue, explore personalized product collections for Skip, Mika, and Carlos, manage their shopping cart, and complete the checkout process.

It also includes an administrative interface where authorized administrators can manage the store’s product inventory.

This repository contains only the frontend application. The Flask backend and its database configuration are maintained separately.

🚀 Features

Customer Experience

- User Authentication: Customer registration and login.
- Product Catalogue: Browse available products retrieved from the backend API.
- Product Search: Search products by name or description.
- Personalized Collections: Browse favorite products for Skip, Mika, and Carlos.
- Product Details: View individual product information.
- Shopping Cart: Add products, remove items, and update quantities.
- Checkout: Review the cart, manage delivery addresses, select a payment method, and submit an order.
- Invoices: Display purchase confirmation and invoice information after a successful checkout.
- Session Management: Store authentication session information using browser local storage.

Administrative Panel

- Inventory Management: View the available product inventory.
- Create Products: Add new products to the catalogue.
- Update Products: Edit existing product information.
- Delete Products: Remove products when they are not associated with cart items or purchase history.
- Access Control: Restrict administrative functionality to authorized administrator accounts.

🛠️ Technologies Used

Technology Purpose
HTML5 Semantic page structure
CSS3 Styling, Flexbox, Grid, and responsive layouts
JavaScript (ES Modules) Application logic and DOM manipulation
Axios HTTP requests and backend communication
Local Storage Client-side session persistence
Flask REST API Backend communication and data management

📂 Project Structure

The frontend is organized into separate HTML, CSS, and JavaScript modules.

frontend/
│
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── checkout.html
├── admin.html
│
├── css/
│ ├── styles.css
│ ├── dashboard.css
│ ├── checkout.css
│ └── admin.css
│
├── js/
│ ├── api/
│ │ ├── apiClient.js
│ │ ├── productApi.js
│ │ └── addressApi.js
| | |___cartApi.js
| | |__purchaseApi.js
│ │
│ ├── services/
│ │ └── sessionService.js
│ │
│ └── pages/
│ ├── dashboard.js
│ ├── checkout.js
│ ├── admin.js
│ └── index.html
| |__login.html
| |__register.js
│
└── assets/
└── images/

Note: Additional API modules, service files, page scripts, and assets are included in their respective directories.

⚙️ Installation and Setup

1. Clone the repository

git clone <your-repository-url>

Navigate into the frontend directory:

cd frontend

2. Configure the Backend Connection

The frontend communicates with the Flask backend through a shared Axios instance.

The API base URL is configured in:

js/api/apiClient.js

Example:

const API_BASE_URL = "http://127.0.0.1:5000";

Make sure this URL matches the address where your Flask backend is running.

3. Start the Backend

Before using the frontend, make sure the Flask backend is running and accessible.

Refer to the backend repository’s README.md for backend installation, database configuration, and startup instructions.

4. Run the Frontend

Open the frontend directory using Visual Studio Code.

Launch index.html using a local development server, such as the VS Code Live Server extension.

Using a local server is recommended because the application uses JavaScript ES modules.

Once the application is running, open the local URL provided by your development server.

🔐 Authentication and API Communication

The frontend communicates with protected backend endpoints using JWT access tokens.

After successful authentication, session information is stored in browser local storage.

Authenticated Axios requests include the access token in the Authorization header:

Authorization: Bearer ${session.access_token}

The application uses a shared Axios client to centralize API configuration and simplify communication between frontend modules and the Flask backend.

🛒 Checkout Process

The checkout workflow allows customers to:

1. Review their shopping cart.
2. Select an existing delivery address or add a new one.
3. Select an available payment method.
4. Submit the purchase.
5. Receive purchase and invoice confirmation.

The available payment methods are selection options within the application; payment processor integration is not included.

🎨 Design and User Interface

The application uses a responsive design approach with CSS Flexbox and Grid.

The visual identity combines warm cream backgrounds, forest-green accents, and neutral tones to create a friendly shopping experience.

The interface includes dedicated layouts for the customer dashboard, shopping cart, checkout, and administrative inventory management.

📌 Project Scope

This repository contains the frontend implementation only.

The backend handles authentication, authorization, product management, shopping cart operations, checkout processing, and persistent data storage.

For backend architecture and setup instructions, refer to the separate backend repository.

👨‍💻 Author: David Zelaya

Developed as a full-stack development project, with this repository dedicated to the frontend application of Farley’s Pet Shop.
