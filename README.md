# 🐄 MaziwaFarm: Enterprise Dairy Farm Management Portal

**MaziwaFarm** is a full-stack, role-based enterprise application designed to digitize and streamline dairy farm operations.

The system helps dairy farms move away from fragmented paper records by providing a centralized digital platform for tracking cow health, daily milk production, staff tasks, financial reports, and role-based operational workflows.

From monitoring individual cow health and recording AM/PM milk yields to managing workforce duties and generating automated financial ledgers, MaziwaFarm provides a cohesive, secure, and real-time farm management ecosystem.

---

## 🚀 Key Features

### 🔐 Secure Role-Based Access Control (RBAC)

MaziwaFarm provides four distinct user environments, each tailored to a specific farm role:

#### 👨‍💼 Farm Manager

- View high-level farm analytics
- Monitor 6-month financial trends
- Track team task progress
- Access interactive revenue forecasting
- Review milk production and profitability insights

#### 👨‍🌾 Farm Worker

- Access a simplified **"My Shift"** dashboard
- View only the current day's assigned tasks
- Log AM/PM milk production records
- Update task completion status

#### 🩺 Veterinarian

- Access a dedicated clinical panel
- Manage herd health records
- Log diagnoses and treatments
- Update cow health scores
- Schedule follow-up treatments

#### 🛠️ System Admin

- Manage user accounts
- Assign user roles
- Configure system access
- Support overall platform administration

---

## 💰 Automated Financial Ledger & Interactive Reporting

### Transactional Ledger

MaziwaFarm replaces static financial tracking with a more structured SQL-based financial ledger.

The system uses PostgreSQL transactions such as `BEGIN` and `COMMIT` to help maintain data integrity when saving financial reports and related records.

### Interactive Forecasting

Farm Managers can input live variables such as:

- Milk selling price
- Feed costs
- Operational expenses
- Production changes

The system then calculates estimated revenue, expenses, and net profit margins using live milk yield data from the database.

---

## 📊 Zero-Dependency Data Exports

### Print-to-PDF Reports

MaziwaFarm uses advanced `@media print` CSS rules to generate professional invoice-style financial reports directly from the browser.

This avoids unnecessary dependencies and keeps the application lightweight without relying on heavy PDF libraries such as `jsPDF`.

### Dynamic CSV Generation

The system supports instant browser-side CSV exports for:

- Monthly milk production summaries
- Per-cow health reports
- Farm records and operational data

---

## 🛡️ Enterprise-Grade Security & User Experience

### Auto-Session Expiration

The application includes automatic session expiration using DOM event listeners to track user activity.

After 30 minutes of inactivity, JWT tokens are cleared and the user is safely logged out.

### Persistent Dark Mode

MaziwaFarm includes a fully integrated Dark/Light mode system built using:

- Native CSS variables
- `sessionStorage`
- Responsive UI styling

This provides a clean and personalized user experience across sessions.

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Fast frontend development and build tooling |
| CSS3 | Custom styling, responsive layouts, CSS variables, Flexbox, and Grid |
| Axios | API communication and JWT-secured requests |

#### Frontend Highlights

- Custom responsive UI
- Native CSS variables for theming
- Custom SVG donut charts
- CSS-based stacked bar charts
- Lightweight design without heavy UI component libraries

---

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime environment |
| Express.js | RESTful API development |
| PostgreSQL | Relational database management |
| pg / Node-Postgres | PostgreSQL connection pooling and queries |
| JWT | Stateless authentication and authorization |

#### Backend Highlights

- RESTful API architecture
- PostgreSQL relational database
- Complex SQL aggregations using `DATE_TRUNC`, `SUM`, `CASE`, and `JOIN`
- Transactional queries for financial operations
- Secure role-based route protection

---

## 📸 Application Gallery

> Replace the placeholder links below with actual screenshots from your application.

### Manager Dashboard

![Manager Dashboard](./screenshots/manager-dashboard.png)

### Interactive Reports

![Interactive Reports](./screenshots/interactive-reports.png)

### Dark Mode UI

![Dark Mode UI](./screenshots/dark-mode-ui.png)

### Veterinarian Panel

![Veterinarian Panel](./screenshots/veterinarian-panel.png)

---

## ⚙️ Local Installation & Setup

Follow the steps below to run MaziwaFarm locally for development or testing.

---

## 1. Clone the Repository

```bash
git clone https://github.com/Gambi204/dairyfarm-management-system.git
cd dairyfarm-management-system
```

---

## 2. Database Setup

Ensure PostgreSQL is installed and running on your machine.

Create a new database named:

```sql
maziwafarm
```

Then execute the SQL scripts located in:

```bash
/backend/database/schema.sql
```

This will generate the required database tables, such as:

- `users`
- `cows`
- `tasks`
- `milk_records`
- `finances`

> Adjust the path above if your database scripts are stored in a different folder.

---

## 3. Backend Configuration

Navigate to the backend folder:

```bash
cd backend
```

Install backend dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/maziwafarm
JWT_SECRET=your_super_secret_jwt_key
FRONTEND_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

The backend should now be running on:

```bash
http://localhost:5000
```

---

## 4. Frontend Configuration

Open a new terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:

```bash
npm run dev
```

Open the application in your browser:

```bash
http://localhost:5173
```

---

## 🧠 Architectural Highlights

### Separation of Concerns

The backend follows a clean structure by separating:

- API routes
- Controllers
- Database configuration
- Middleware
- Authentication logic

The frontend is modularized into:

- Layouts
- Pages
- Reusable UI components
- Role-specific dashboards

Examples of reusable components include:

- `<Badge />`
- `<MiniFinanceChart />`
- Dashboard cards
- Report tables

---

### Performance Optimization

Dashboard data fetching is optimized using `Promise.all()` to execute multiple API requests concurrently.

This improves dashboard loading speed, especially when fetching analytics, financial data, task summaries, and milk production records at the same time.

---

### Stateless JWT Authentication

MaziwaFarm uses JSON Web Tokens for authentication.

The backend remains stateless and scalable by verifying cryptographically signed tokens instead of storing active sessions on the server.

Protected routes validate user identity and role permissions before granting access.

---

## 🔮 Future Enhancements

### Predictive Analytics

Implement machine learning models to forecast possible milk yield drops based on:

- Historical milk records
- Cow health scores
- Treatment history
- Seasonal production trends

### Hardware Integration

Add IoT-based endpoints for:

- Automated milk scale data ingestion
- RFID cow tagging
- Real-time cow tracking
- Smart feeding system integration

### SMS Alerts

Integrate an SMS gateway such as Twilio or Africa's Talking to notify farm managers when:

- A cow's health score drops below a critical threshold
- Treatment is overdue
- Milk production drops abnormally
- Important tasks are not completed

### Advanced Reporting

Add downloadable reports for:

- Monthly farm performance
- Cow health history
- Worker productivity
- Revenue and expense analysis

---

## 📁 Suggested Project Structure

```bash
MaziwaFarm/
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── database/
│   │   └── schema.sql
│   ├── config/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   └── App.jsx
│   ├── package.json
│   └── .env
│
├── screenshots/
│   ├── manager-dashboard.png
│   ├── interactive-reports.png
│   ├── dark-mode-ui.png
│   └── veterinarian-panel.png
│
└── README.md
```

---

## ✅ Project Status

MaziwaFarm is currently under active development.

Core modules implemented include:

- Role-based authentication
- Farm manager dashboard
- Farm worker task view
- Milk production logging
- Veterinary health management
- Financial reporting
- CSV exports
- Print-friendly reports
- Dark/Light mode support

---

## 👨‍💻 Designed & Developed By

**Emmanuel Mugambi Riungu**
 
LinkedIn: [Emmanuel Riungu](https://www.linkedin.com/in/emmanuel-riungu-0315a5260/)

---

## 📌 License

This project is licensed under the **MIT License**.

```text
MIT License

Copyright (c) 2026 Emmanuel Riungu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files, to deal in the Software
without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the
Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES, OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
