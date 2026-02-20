# Legacy Customer Data Importer

A robust, asynchronous system designed to ingest, validate, and manage legacy customer records. This project utilizes a Producer-Consumer architecture to handle high-volume CSV uploads without blocking the main API thread.

## 📂 Project Structure
```
legacy-import/
├── src/
│   ├── models/            # Mongoose Schemas (Customer, ImportJob)
│   ├── routes/            # Express Routers (customerRoutes, importRoutes)
│   ├── middleware/        # Global error handling and validation
│   ├── app.js             # Express application configuration
│   └── server.js          # Server entry point & DB connection
├── uploads/               # Temporary storage for uploaded CSVs
├── tests/                 # Integration and Unit tests
├── docker-compose.yml     # Orchestration for Node, MongoDB, and Redis
├── Dockerfile             # Container blueprint for the Node.js app
├── package.json           # Project dependencies and scripts
└── README.md              # Documentation
```
## 🚀 Getting Started

The entire application is containerized using Docker. You do not need to install MongoDB or Redis locally.

### 1. Prerequisites
Ensure you have Docker Desktop installed and running.

### 2. Initialization
From the project root directory (legacy-import), run:

docker-compose up --build

*Wait until the logs indicate that the Node.js server is running and the Worker is listening.*

---

## 🛠️ Functional Testing (Manual CRUD)

Type these commands to test the system

### 1. CREATE: Bulk CSV Import
Uploads a CSV file for background processing. Remember to replace the file path with your own file path

```curl -X POST -F "file=@/path/to/file.csv" http://localhost:3000/api/imports```

* Success Response: 202 Accepted with a jobId.

### 2. READ: Audit & Progress
Check the status of your import and view any Rejected Records (validation failures).

```curl http://localhost:3000/api/imports/<JOB_ID>```

### 3. READ: Paginated Customer List
View successfully imported customers.

```curl "http://localhost:3000/api/customers?page=1&limit=5"```

### 4. READ: Retrieve Single Record

```curl http://localhost:3000/api/customers/<ID>```

### 5. UPDATE: Partial Edit (PATCH)
Update a customer's name while maintaining other fields and triggering validation.

```curl -X PATCH -H "Content-Type: application/json" -d '{"full_name": "Updated NUS Student"}' http://localhost:3000/api/customers/<ID>```

### 6. DELETE: Remove Record
Use this command to delete a customer from the database

```curl -X DELETE http://localhost:3000/api/customers/<ID>```

---

## 🏗️ Architectural Overview

### 1. Asynchronous Ingestion
I implemented a Message Queue using BullMQ and Redis. By returning a 202 Accepted status immediately after a file upload, the API stays responsive. The heavy lifting is handled by a separate background Worker.

### 2. Modular Routing
The application follows the Single Responsibility Principle. app.js is reserved for global configurations, while customerRoutes.js handles specific resource logic.

### 3. Data Integrity & Validation
* Strict Schema: Validates emails via RegEx and ensures mandatory fields exist.
* Audit Trail: Validation errors are saved within the ImportJob document, providing transparency into why specific rows failed.
* Fail-Fast Handshake: The application verifies database connectivity upon startup.

---

## 🧪 Automated Testing

To execute the integration test suite (Supertest/Jest) within the Docker environment, type the following command:

```docker-compose exec app npm test```

---

## 🆘 Troubleshooting

* File Upload Errors (curl 26): Ensure you are providing the correct absolute path to your CSV.
* Real-time Debugging: To watch the background worker process rows: docker-compose logs -f app
* Cleanup: To stop the system and remove all data: docker-compose down -v

## To-Do
* include some sort of Front-end for users to upload files without a curl command
