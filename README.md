# Trackify
### Intelligent Lost & Found Matching Engine

**An intelligent backend system that connects lost and found item reports through explainable, attribute-based matching.**

Trackify is a backend-focused Lost & Found platform designed to simplify item recovery. It allows users to submit lost and found reports, automatically compares relevant reports, calculates similarity scores, and ranks potential matches to help identify missing belongings.

---

## 1. Problem Statement

Traditional lost and found processes often rely on manual searching, scattered announcements, and descriptions that may not exactly match.

Trackify addresses this challenge by introducing a structured reporting system and an intelligent matching engine that evaluates multiple item attributes instead of relying only on exact text matches.

## 2. Key Features

- **Report Management:** Create, retrieve, update, and delete LOST and FOUND reports.
- **Attribute Normalization:** Process item information such as category, title, description, color, brand, and keywords.
- **Intelligent Matching:** Compare LOST reports against FOUND reports using weighted similarity scoring.
- **Match Ranking:** Return potential matches in descending order of relevance.
- **Explainable Results:** Provide score breakdowns for individual matching attributes.
- **Match Decisions:** Accept or reject potential matches.
- **Persistent Storage:** Store reports and match decisions using MongoDB.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend API framework |
| MongoDB | NoSQL database |
| Mongoose | Database modeling and operations |
| JavaScript | Application logic |
| REST API | Client-server communication |

## 4. System Architecture

Trackify follows a modular, layered backend architecture.

```text
Client / API Testing Tool
          |
          v
     Express Routes
          |
          v
      Controllers
          |
          v
       Services
          |
          v
    Mongoose Models
          |
          v
       MongoDB
```

### Architecture Responsibilities

- **Routes:** Define API endpoints.
- **Controllers:** Handle incoming requests and outgoing responses.
- **Services:** Implement business logic and matching operations.
- **Models:** Define database schemas and data persistence.
- **Middleware:** Handle errors and application-level request processing.
- **Configuration:** Manage environment variables and database connectivity.

## 5. Intelligent Matching Algorithm

Trackify uses a deterministic weighted similarity algorithm to evaluate potential LOST and FOUND report matches.

### Attribute Weights

| Attribute | Weight |
|---|---:|
| Category | 25% |
| Title | 20% |
| Description | 15% |
| Color | 15% |
| Brand | 15% |
| Keywords | 10% |
| **Total** | **100%** |

The matching engine normalizes text and evaluates attribute similarities to calculate a score between 0 and 100.

### Match Classification

| Score | Classification |
|---|---|
| 70–100 | HIGH |
| 40–69 | POSSIBLE |
| Below 40 | LOW |

Potential matches are ranked by score, allowing more relevant results to appear first.

The algorithm is rule-based and explainable; it does not depend on an externally trained machine learning model.

## 6. API Endpoints

Base URL:

```text
http://localhost:5000
```

### Reports API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reports` | Create a report |
| GET | `/api/reports` | Retrieve reports with filters and pagination |
| GET | `/api/reports/:id` | Retrieve a report by ID |
| PATCH | `/api/reports/:id` | Update a report |
| DELETE | `/api/reports/:id` | Delete a report |

### Matching API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/matching/:reportId` | Retrieve ranked potential matches |

Optional `minScore` query parameter can be used to filter matching results.

### Match Decision API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/matching/:reportId/matches/:foundReportId/decision` | Accept or reject a match |
| GET | `/api/matching/:reportId/matches/:foundReportId/decision` | Retrieve a saved match decision |

Example decision request:

```json
{
  "decision": "accepted"
}
```

Supported decisions:

- `accepted`
- `rejected`

## 7. Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Community Server or MongoDB Atlas

### Step 1: Clone the Repository

```bash
git clone https://github.com/manto187/CloudFroge-Hackathon.git
cd CloudFroge-Hackathon
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root.

Use the following configuration:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/trackify
CORS_ORIGIN=*
```

For MongoDB Atlas, replace `MONGODB_URI` with your own connection string.

**Security:** Never commit your actual `.env` file or database credentials to GitHub.

### Step 4: Start the Application

```bash
npm run dev
```

If the development script is unavailable, use the start script defined in `package.json`.

## 8. Testing Workflow

The recommended end-to-end demonstration:

1. Create a LOST item report.
2. Create a corresponding FOUND item report.
3. Request matching results using the report ID.
4. Review similarity scores and attribute breakdowns.
5. Accept or reject a potential match.
6. Retrieve the saved decision.
7. Verify report and decision persistence in MongoDB.

API endpoints can be tested using Postman, cURL, or Swagger UI if configured.

## 9. Project Structure

```text
CloudFroge-Hackathon/
│
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   │
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   │
│   ├── modules/
│   │   ├── reports/
│   │   │   ├── report.controller.js
│   │   │   ├── report.model.js
│   │   │   ├── report.routes.js
│   │   │   ├── report.service.js
│   │   │   └── report.validator.js
│   │   │
│   │   └── matching/
│   │       ├── matching.controller.js
│   │       ├── matching.model.js
│   │       ├── matching.routes.js
│   │       └── matching.service.js
│   │
│   ├── utils/
│   │   └── apiResponse.js
│   │
│   ├── app.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 10. Future Scope

Potential future enhancements include:

- Image-based item similarity.
- AI-assisted description understanding.
- Automated notifications for high-confidence matches.
- Advanced search and filtering.
- Analytics for lost and found trends.
- Scalable deployment and monitoring.

## 11. Project Information

**Project:** Trackify — Intelligent Lost & Found Matching Engine  
**Category:** Backend Development / Intelligent Matching  
**Repository:** https://github.com/manto187/CloudFroge-Hackathon  
**Development Approach:** Modular Backend Architecture

---

*Trackify aims to make lost and found processes more structured, searchable, and efficient through explainable intelligent matching.*
