# 🏥 Solanki Hospital & Pre Medical Center

<p align="center">
  <strong>Healthcare Services & Defence Medical Guidance</strong>
</p>

<p align="center">
  A modern, responsive hospital website designed to provide healthcare information, appointment booking, and defence recruitment pre-medical guidance.
</p>

---

## 🌟 About the Project

**Solanki Hospital & Pre Medical Center** is a healthcare website focused on providing medical services and pre-medical guidance for candidates preparing for defence and government recruitment examinations.

The platform aims to make hospital information, medical guidance, and appointment enquiries easily accessible through a modern and user-friendly interface.

## ✨ Key Features

### 🌐 Public Website
- Modern and responsive hospital website.
- Professional homepage and hero section.
- About the hospital.
- Medical services and facilities.
- Defence recruitment medical guidance.
- SSC GD and Army medical guidance.
- Gallery and hospital photographs.
- Contact information.
- Appointment booking form.
- Patient enquiries.
- Social media integration.

### 🔐 Admin Authentication
- Dedicated Admin Login page.
- Email and Password authentication.
- Create Account option for authorized administrators.
- Forgot Password functionality.
- Show/Hide Password.
- Secure session management.
- Protected Admin Dashboard.
- No Staff Login.
- No Google or Gmail OAuth login.
- No unrestricted public administrator registration.

### 📊 Admin Dashboard

The admin dashboard is intended to manage:

- Website content.
- Hospital services.
- Appointment requests.
- Patient enquiries.
- Gallery images.
- Testimonials.
- Contact information.
- Website settings.

### 🗄️ Database

**Neon PostgreSQL** is the planned primary database.

Database functionality includes:
- Administrator account information.
- Appointment records.
- Contact enquiries.
- Website content.
- Gallery information.
- Other application data.

Database credentials must remain on the backend.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React / TypeScript | Frontend |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Lucide Icons | Icons |
| Node.js | Backend |
| Neon PostgreSQL | Database |
| Better Auth | Authentication |
| Git & GitHub | Version control |

*Update this list to match the packages actually installed in the repository.*

---

## 📁 Project Structure

```text
Solanki-Hospital/
│
├── public/
│   ├── images/
│   └── assets/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── admin/
│   ├── services/
│   ├── hooks/
│   ├── styles/
│   └── App.tsx
│
├── server/
│   ├── routes/
│   ├── auth/
│   └── database/
│
├── .env.example
├── package.json
└── README.md
```

*The structure above is a suggested structure; adapt it to the actual project.*

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/princekumar2326/Hoapital.git
```

### 2. Open the Project

```bash
cd Hoapital
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file using the following example:

```env
DATABASE_URL=your_neon_database_connection_string
```

Add any additional environment variables required by your actual authentication and backend configuration.

**Important:** Never upload your real `.env` file or database password to GitHub.

### 5. Configure Neon PostgreSQL

1. Create an account at https://neon.com/.
2. Create a PostgreSQL project.
3. Copy your database connection string.
4. Add it to your backend environment variables.
5. Run the project's database migrations.

### 6. Start the Development Server

```bash
npm run dev
```

*Use the actual scripts defined in package.json.*

---

## 🔒 Security

Security is an important part of this project.

- Only authorized administrators can access the admin dashboard.
- No public staff registration or staff login.
- No Google OAuth login.
- Passwords must be securely hashed by the authentication provider.
- Database credentials must never be exposed in frontend code.
- Admin permissions must be verified on the backend.
- Protected routes and secure sessions must be implemented.
- Public users must not be able to assign themselves administrator privileges.

---

## 📱 Social Media

**Instagram:**  
https://www.instagram.com/solanki_pre_medical_hospital/

**YouTube:**  
https://www.youtube.com/@MahipalSingh-mk4br

---

## 🎯 Project Goals

- Provide an informative digital presence for the hospital.
- Make medical guidance accessible to recruitment candidates.
- Simplify appointment enquiries.
- Provide secure website administration.
- Build a scalable database-backed platform.

---

## 🔮 Future Improvements

- Enhanced appointment management.
- Improved admin analytics.
- Medical camp updates.
- Dynamic gallery management.
- Website content management.
- Better mobile experience.
- Additional accessibility improvements.

---

## 👨‍💻 Developer

**Prince Kumar**

GitHub: https://github.com/princekumar2326

---

## 📄 License

No license has been specified yet. All rights reserved unless a license is added to this repository.

---

<p align="center">
  <strong>Solanki Hospital & Pre Medical Center</strong><br>
  Healthcare Guidance • Medical Services • Defence Medical Preparation
</p>

<p align="center">
  Built with ❤️
</p>
