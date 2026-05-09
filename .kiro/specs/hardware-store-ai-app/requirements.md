# Requirements Document

## Introduction

This document defines the requirements for a cross-platform mobile application (Android & iOS) for hardware stores, powered by AI. The application serves three user types — customers, store staff, and administrators — and supports English, Arabic (RTL), and French with seamless language switching. The system comprises a Customer Mobile App, a Store Staff Mobile App, and an Admin Web Dashboard, all backed by AI services for visual part identification, conversational shopping assistance, and intelligent recommendations.

## Glossary

- **Customer_App**: The React Native (Expo) mobile application used by customers on Android and iOS devices
- **Staff_App**: The React Native (Expo) mobile application used by store staff and managers
- **Admin_Dashboard**: The React.js web application used by administrators and managers to manage stores, products, orders, and analytics
- **AI_Vision_Service**: The backend service integrating OpenAI Vision API or Google Gemini for image-based product identification
- **AI_Chat_Assistant**: The LLM-powered conversational assistant that helps customers with project planning and product recommendations
- **Product_Catalog**: The PostgreSQL-backed database of all products including name, description, price, images, SKU, category, aisle location, and stock level
- **Auth_Service**: The JWT and OAuth2-based authentication and authorization service supporting email, phone, Google, and Apple sign-in
- **Navigation_Service**: The in-store navigation system that provides route guidance to product aisles based on store floor maps
- **AR_Measurement_Tool**: The augmented reality feature that estimates surface dimensions using the device camera
- **Loyalty_Service**: The points-based loyalty and rewards system tracking customer purchases and providing personalized deals
- **Order_Service**: The service managing cart, checkout, Click & Collect, and delivery order workflows
- **i18n_Service**: The internationalization service providing translations and RTL layout support for English, Arabic, and French
- **Inventory_Service**: The real-time inventory management system tracking stock levels across multiple store branches
- **Trade_Account**: A verified contractor or trade professional account with access to bulk ordering, AI reorder predictions, and receipt digitization
- **Store_Branch**: A physical hardware store location with its own inventory, floor map, hours, and delivery configuration

## Requirements

### Requirement 1: Customer Registration and Authentication

**User Story:** As a customer, I want to register and log in using multiple methods, so that I can access personalized features securely.

#### Acceptance Criteria

1. WHEN a customer submits valid registration details via email, THE Auth_Service SHALL create a new customer account and return an authentication token
2. WHEN a customer submits valid registration details via phone number, THE Auth_Service SHALL send a verification code and create a new customer account upon successful verification
3. WHEN a customer initiates Google OAuth sign-in, THE Auth_Service SHALL authenticate the customer via Google OAuth2 and return an authentication token
4. WHEN a customer initiates Apple Sign-In, THE Auth_Service SHALL authenticate the customer via Apple OAuth2 and return an authentication token
5. WHEN a customer selects guest browsing mode, THE Customer_App SHALL allow product catalog browsing, search, and product detail viewing without requiring authentication
6. WHILE a customer is in guest browsing mode, THE Customer_App SHALL restrict access to cart, checkout, loyalty, and AI assistant features
7. WHEN a customer updates profile information (name, language preference, saved addresses), THE Auth_Service SHALL persist the changes and confirm the update

### Requirement 2: AI Visual Part Identification

**User Story:** As a customer, I want to photograph a broken part or hardware item and have AI identify it, so that I can quickly find the correct replacement in the store.

#### Acceptance Criteria

1. WHEN a customer captures a photo of a hardware item, THE AI_Vision_Service SHALL analyze the image and return the item name, category, compatible SKUs, and aisle location within the selected store
2. WHEN the AI_Vision_Service identifies a product match, THE Customer_App SHALL display the identified item name, category, compatible SKUs, and aisle location
3. IF the AI_Vision_Service cannot identify the item from the image, THEN THE Customer_App SHALL display a "No match found" message and offer options to route to staff chat or manual search
4. WHEN a customer selects a store location before using visual identification, THE AI_Vision_Service SHALL return aisle locations specific to that selected store

### Requirement 3: Conversational AI Shopping Assistant

**User Story:** As a customer, I want to describe a project in natural language and receive a complete materials list with costs and instructions, so that I can plan my project efficiently.

#### Acceptance Criteria

1. WHEN a customer sends a project description message, THE AI_Chat_Assistant SHALL respond with relevant clarifying questions to refine the project scope
2. WHEN the AI_Chat_Assistant has sufficient project details, THE AI_Chat_Assistant SHALL generate a full materials list with quantities, estimated total cost, and a step-by-step project guide
3. WHEN the AI_Chat_Assistant generates a materials list, THE Customer_App SHALL display an "Add all to cart" button that adds all recommended products to the customer cart
4. THE AI_Chat_Assistant SHALL deliver all responses in the language selected by the customer
5. WHEN a customer sends a message in the chat interface, THE AI_Chat_Assistant SHALL respond within 5 seconds

### Requirement 4: Product Catalog and Search

**User Story:** As a customer, I want to search and browse products using text, semantic search, and barcode scanning, so that I can find what I need quickly.

#### Acceptance Criteria

1. WHEN a customer enters a search query, THE Product_Catalog SHALL return matching results using full-text and semantic search within 1.5 seconds
2. WHEN a customer applies filters (category, brand, price range, in-stock status, store location), THE Product_Catalog SHALL return only products matching all applied filters
3. WHEN a customer selects a product, THE Customer_App SHALL display images, description, specifications, stock level, aisle location, and related products
4. WHEN a customer scans a barcode or QR code, THE Customer_App SHALL retrieve and display the corresponding product detail page
5. IF a barcode or QR code scan does not match any product in the catalog, THEN THE Customer_App SHALL display a "Product not found" message

### Requirement 5: AR Measurement Tool

**User Story:** As a customer, I want to measure surfaces using my phone camera and automatically calculate material quantities, so that I can purchase the correct amounts.

#### Acceptance Criteria

1. WHEN a customer points the device camera at a floor, wall, or surface, THE AR_Measurement_Tool SHALL estimate and display the surface dimensions
2. WHEN the AR_Measurement_Tool has calculated surface dimensions, THE AR_Measurement_Tool SHALL compute required quantities for the selected material type (paint, tile, flooring, or wallpaper)
3. WHEN the AR_Measurement_Tool computes required quantities, THE Customer_App SHALL allow the customer to add those quantities directly to a shopping list

### Requirement 6: Project and Repair Guides

**User Story:** As a customer, I want to describe a repair issue and receive illustrated step-by-step guides with product recommendations, so that I can complete repairs independently.

#### Acceptance Criteria

1. WHEN a customer describes a repair issue, THE AI_Chat_Assistant SHALL generate an illustrated step-by-step repair guide with a difficulty rating and estimated completion time
2. WHEN the AI_Chat_Assistant generates a repair guide, THE AI_Chat_Assistant SHALL include product recommendations linked to the store inventory for each required material or tool
3. THE Customer_App SHALL cache repair guides on the device for offline access
4. WHILE the device has no internet connection, THE Customer_App SHALL display previously cached repair guides

### Requirement 7: Cart and Checkout

**User Story:** As a customer, I want to manage my cart and complete purchases via Click & Collect or delivery, so that I can obtain products conveniently.

#### Acceptance Criteria

1. WHEN a customer adds a product to the cart, THE Order_Service SHALL add the product with the specified quantity and update the cart total
2. WHEN a customer updates or removes a product in the cart, THE Order_Service SHALL recalculate the cart total accordingly
3. WHEN a customer selects Click & Collect, THE Order_Service SHALL reserve the items in the selected store and provide a pickup confirmation
4. WHERE a store supports delivery, THE Order_Service SHALL allow the customer to select delivery and provide estimated delivery time and fees
5. WHEN a customer proceeds to payment, THE Order_Service SHALL accept payment via card, cash on delivery, or store credit
6. WHEN payment is successfully processed, THE Order_Service SHALL create an order record and send a confirmation notification to the customer

### Requirement 8: In-Store Navigation

**User Story:** As a customer, I want to navigate to a product's aisle location within the store using a map and route guidance, so that I can find items without assistance.

#### Acceptance Criteria

1. WHEN a customer searches for a product with a known aisle location, THE Navigation_Service SHALL display the store map with the route highlighted from the customer's position to the product aisle
2. THE Navigation_Service SHALL display the store floor map with labeled aisle layout as configured by the store administrator
3. WHERE voice-guided navigation is enabled, THE Navigation_Service SHALL provide turn-by-turn voice instructions to guide the customer to the product aisle

### Requirement 9: Loyalty and Deals

**User Story:** As a customer, I want to earn loyalty points, receive personalized deal alerts, and track price history, so that I can maximize savings.

#### Acceptance Criteria

1. WHEN a customer completes a purchase, THE Loyalty_Service SHALL award loyalty points proportional to the purchase amount
2. THE Loyalty_Service SHALL generate personalized deal alerts based on the customer's browsing and purchase history
3. WHEN a customer views a product, THE Customer_App SHALL display a price history chart for that product
4. WHEN a customer adds a product to the wishlist and that product is restocked, THE Loyalty_Service SHALL send a restock notification to the customer

### Requirement 10: Contractor and Trade Account Features

**User Story:** As a contractor, I want to access bulk ordering, AI reorder predictions, and receipt digitization, so that I can manage my trade purchases efficiently.

#### Acceptance Criteria

1. WHEN a user submits a trade account registration request, THE Auth_Service SHALL create a pending trade account and notify the administrator for verification
2. WHEN an administrator approves a trade account, THE Auth_Service SHALL activate the Trade_Account with access to bulk ordering features
3. WHEN a trade account user uploads a CSV file, THE Order_Service SHALL parse the file and create a bulk order with the specified products and quantities
4. THE AI_Chat_Assistant SHALL analyze trade account purchase history and generate reorder predictions with suggested quantities and timing
5. WHEN a trade account user photographs a paper receipt, THE AI_Vision_Service SHALL parse the receipt and create a digital expense log entry
6. WHEN a trade account user requests an invoice, THE Order_Service SHALL generate a downloadable PDF invoice for the specified order

### Requirement 11: Staff Authentication

**User Story:** As a store staff member, I want to log in with role-based access and quickly re-authenticate using a PIN, so that I can securely access staff tools without delay.

#### Acceptance Criteria

1. WHEN a staff member submits valid credentials, THE Auth_Service SHALL authenticate the user and assign permissions based on their role (staff or manager)
2. WHEN an authenticated staff member's session is locked, THE Staff_App SHALL allow re-authentication via a 4-digit PIN
3. THE Auth_Service SHALL restrict staff accounts to accessing only Staff_App features appropriate to their assigned role

### Requirement 12: Staff Inventory Tools

**User Story:** As a store staff member, I want to scan barcodes to check stock and make quick adjustments, so that I can keep inventory accurate.

#### Acceptance Criteria

1. WHEN a staff member scans a product barcode, THE Inventory_Service SHALL display the current stock level and storage location for that product
2. WHEN a staff member submits a stock adjustment (damaged, received, or returned items), THE Inventory_Service SHALL update the stock level and log the adjustment with a timestamp and reason
3. WHEN a product stock level falls below the configured threshold, THE Inventory_Service SHALL generate a low-stock alert with a reorder suggestion

### Requirement 13: Staff Customer Support

**User Story:** As a store staff member, I want to receive and respond to customer queries and view customer carts, so that I can provide effective assisted selling.

#### Acceptance Criteria

1. WHEN a customer sends an in-app support query, THE Staff_App SHALL display the query to available staff members for response
2. WHEN a staff member responds to a customer query, THE Customer_App SHALL deliver the response to the customer in real time
3. WHEN a staff member selects escalation, THE Staff_App SHALL route the query to a user with the manager role
4. WHEN a staff member views a customer support session, THE Staff_App SHALL display the customer's current cart contents for assisted selling context

### Requirement 14: Admin Authentication and Role Management

**User Story:** As an administrator, I want to manage user roles and permissions across multiple store branches, so that I can control access to dashboard features.

#### Acceptance Criteria

1. WHEN an administrator creates a user account, THE Admin_Dashboard SHALL allow assignment of Admin, Manager, or Staff role with corresponding permission levels
2. THE Admin_Dashboard SHALL restrict feature access based on the authenticated user's role and permissions
3. WHEN an administrator manages stores, THE Admin_Dashboard SHALL allow the administrator to view and manage multiple Store_Branch configurations from a single interface

### Requirement 15: Product Management

**User Story:** As an administrator, I want to create, update, and bulk-import products with AI-generated descriptions, so that I can maintain an accurate and multilingual product catalog.

#### Acceptance Criteria

1. THE Admin_Dashboard SHALL provide full CRUD operations for products including name, description, price, images, SKU, category, aisle location, and stock level
2. WHEN an administrator uploads a CSV or Excel file, THE Admin_Dashboard SHALL bulk-import product records and report any validation errors per row
3. WHEN an administrator exports products, THE Admin_Dashboard SHALL generate a CSV or Excel file containing all product data
4. WHEN an administrator requests AI-generated product descriptions, THE AI_Chat_Assistant SHALL generate product copy in English, Arabic, and French based on the provided product specifications
5. THE Admin_Dashboard SHALL provide tabbed input fields for entering product names and descriptions in English, Arabic, and French simultaneously

### Requirement 16: Inventory Management Dashboard

**User Story:** As an administrator, I want a real-time inventory dashboard with alerts and reorder management, so that I can prevent stockouts across all store branches.

#### Acceptance Criteria

1. THE Admin_Dashboard SHALL display a real-time stock level dashboard for each Store_Branch
2. WHEN a product stock level falls below the configured threshold, THE Admin_Dashboard SHALL display a low-stock alert
3. WHEN a product stock level reaches zero, THE Admin_Dashboard SHALL display an out-of-stock alert
4. THE Admin_Dashboard SHALL provide a reorder management interface with supplier contact information

### Requirement 17: Order Management

**User Story:** As an administrator, I want to view, filter, and process all orders with status tracking, so that I can fulfill customer orders efficiently.

#### Acceptance Criteria

1. THE Admin_Dashboard SHALL display all Click & Collect and delivery orders with filtering by status, date, store, and customer
2. WHEN a staff member or administrator updates an order status, THE Order_Service SHALL transition the order through the workflow (pending → ready → completed) and notify the customer
3. WHEN an administrator processes a refund or cancellation, THE Order_Service SHALL update the order status, adjust inventory, and initiate the refund

### Requirement 18: Customer Management

**User Story:** As an administrator, I want to view customer profiles, approve trade accounts, and manage loyalty points, so that I can support customer relationships.

#### Acceptance Criteria

1. THE Admin_Dashboard SHALL display a customer list with profile details including purchase history, loyalty points, and tier
2. WHEN an administrator reviews a pending trade account request, THE Admin_Dashboard SHALL allow approval or rejection with a reason
3. WHEN an administrator adjusts a customer's loyalty points, THE Loyalty_Service SHALL update the point balance and log the adjustment with a reason

### Requirement 19: Store Configuration

**User Story:** As an administrator, I want to configure store floor maps, hours, and delivery zones, so that customers and staff have accurate store information.

#### Acceptance Criteria

1. WHEN an administrator uploads a store floor map, THE Admin_Dashboard SHALL store and display the map for use by the Navigation_Service
2. WHEN an administrator edits a store floor map, THE Navigation_Service SHALL use the updated map for in-store navigation
3. THE Admin_Dashboard SHALL allow configuration of store hours, address, and contact information per Store_Branch
4. THE Admin_Dashboard SHALL allow configuration of delivery zones and associated delivery fees per Store_Branch

### Requirement 20: Promotions and Deals Management

**User Story:** As an administrator, I want to create and schedule promotions with AI-powered suggestions for slow-moving products, so that I can drive sales effectively.

#### Acceptance Criteria

1. WHEN an administrator creates a promotion, THE Admin_Dashboard SHALL support discount codes, flash sales, and bundle deals with start and end dates
2. WHEN a scheduled promotion reaches its start date, THE Order_Service SHALL automatically apply the promotion to qualifying orders
3. WHEN a scheduled promotion reaches its end date, THE Order_Service SHALL automatically deactivate the promotion
4. THE AI_Chat_Assistant SHALL analyze sales data and suggest slow-moving products as candidates for bundle deals or promotions

### Requirement 21: Analytics and Reports

**User Story:** As an administrator, I want comprehensive sales, product, and customer analytics with exportable reports, so that I can make data-driven business decisions.

#### Acceptance Criteria

1. THE Admin_Dashboard SHALL display sales revenue reports filterable by day, week, month, product, and category
2. THE Admin_Dashboard SHALL display top-selling and slow-moving product reports
3. THE Admin_Dashboard SHALL display customer acquisition and retention metrics
4. THE Admin_Dashboard SHALL display an inventory gap report based on AI search queries that returned no results
5. WHEN an administrator requests a report export, THE Admin_Dashboard SHALL generate the report as a PDF or Excel file

### Requirement 22: AI Assistant Logs and Feedback

**User Story:** As an administrator, I want to review AI chat sessions and flag incorrect recommendations, so that I can improve AI accuracy over time.

#### Acceptance Criteria

1. THE Admin_Dashboard SHALL display anonymized AI chat session logs for review
2. WHEN an administrator flags an AI product recommendation as incorrect, THE Admin_Dashboard SHALL record the feedback for retraining purposes
3. THE Admin_Dashboard SHALL display the visual search accuracy rate grouped by product category

### Requirement 23: Internationalization and RTL Support

**User Story:** As a user, I want to use the application in English, Arabic, or French with proper layout adaptation, so that I can interact with the app in my preferred language.

#### Acceptance Criteria

1. THE i18n_Service SHALL support English (default), Arabic, and French for all UI labels, error messages, and system-generated content
2. WHEN a user selects Arabic as the language, THE Customer_App SHALL render the full interface in RTL layout including text alignment, icon mirroring, and navigation direction
3. WHEN a user selects Arabic as the language, THE Admin_Dashboard SHALL render the full interface in RTL layout including text alignment, icon mirroring, and navigation direction
4. THE Customer_App SHALL provide a language switcher accessible during onboarding and in profile settings
5. THE Admin_Dashboard SHALL provide a language switcher accessible in the dashboard settings
6. THE AI_Chat_Assistant SHALL deliver responses in the user's selected language

### Requirement 24: Performance and Offline Support

**User Story:** As a user, I want the app to perform quickly and remain functional offline for cached content, so that I can use it reliably in all conditions.

#### Acceptance Criteria

1. WHEN a customer performs a product search, THE Product_Catalog SHALL return results within 1.5 seconds
2. WHILE the device has no internet connection, THE Customer_App SHALL allow browsing of the cached product catalog
3. WHILE the device has no internet connection, THE Customer_App SHALL allow viewing of previously cached repair and project guides
4. THE Customer_App SHALL cache the product catalog and saved guides for offline access upon first retrieval

### Requirement 25: Security and Compliance

**User Story:** As a user, I want my data and transactions to be secure, so that I can trust the application with my personal and payment information.

#### Acceptance Criteria

1. THE Auth_Service SHALL enforce HTTPS for all client-server communication
2. THE Customer_App SHALL encrypt all locally stored sensitive data
3. THE Auth_Service SHALL comply with OWASP Mobile Top 10 security guidelines
4. WHEN a user session token expires, THE Auth_Service SHALL require re-authentication before granting access to protected resources

### Requirement 26: Accessibility

**User Story:** As a user with accessibility needs, I want the application to support screen readers, sufficient contrast, and scalable text, so that I can use all features independently.

#### Acceptance Criteria

1. THE Customer_App SHALL comply with WCAG 2.1 AA standards for color contrast ratios
2. THE Customer_App SHALL provide screen reader compatible labels for all interactive elements
3. THE Customer_App SHALL support dynamic text scaling without loss of content or functionality
4. THE Admin_Dashboard SHALL comply with WCAG 2.1 AA standards for color contrast and keyboard navigation

### Requirement 27: Push Notifications

**User Story:** As a customer, I want to receive timely push notifications for order updates, deals, and restocks, so that I stay informed without opening the app.

#### Acceptance Criteria

1. WHEN an order status changes, THE Order_Service SHALL send a push notification to the customer with the updated status
2. WHEN a personalized deal is generated for a customer, THE Loyalty_Service SHALL send a push notification with the deal details
3. WHEN a wishlisted product is restocked, THE Loyalty_Service SHALL send a restock push notification to the customer
4. THE Customer_App SHALL allow the customer to configure push notification preferences (enable/disable per notification type)
