# 🎓 UoM GPA Calculator

A simple and user-friendly GPA Calculator designed for **University of Moratuwa – Faculty of Engineering** students.

Calculate your Semester GPA (SGPA), track your Cumulative GPA (CGPA), monitor your academic progress, and check your Dean’s List eligibility.

## ✨ Features

- **Automatic GPA Calculation** – Calculate SGPA and CGPA automatically.
- **Multiple Semesters** – Add and manage multiple semesters.
- **Dynamic Module Management** – Add or remove modules within each semester.
- **Academic Standing** – Track your progress towards First Class and other academic classifications.
- **Dean’s List Tracker** – Check whether your semester results meet the listed Dean’s List criteria.
- **Local Data Storage** – Automatically save your academic records using Browser Local Storage.
- **Export Data** – Export your saved academic data as a JSON file.
- **Responsive Design** – Accessible on desktop, tablet, and mobile devices.

## 🧮 GPA Calculation

This calculator uses the UoM Faculty of Engineering grading criteria for the 2025 intake onwards.

### Grade Point Values

| Grade | Grade Point |
|:---:|:---:|
| A+, A | 4.00 |
| A- | 3.70 |
| B+ | 3.30 |
| B | 3.00 |
| B- | 2.70 |
| C+ | 2.30 |
| C | 2.00 |
| C- | 1.70 |
| D | 1.00 |
| F | 0.00 |
| I-we, I-ca | 0.00 |

### Calculation Methods

**Semester GPA (SGPA)**

SGPA is calculated using the credit-weighted average:

\[
SGPA = \frac{\sum(Credit \times Grade\ Point)}{\sum Credit}
\]

**Cumulative GPA (CGPA)**

CGPA is calculated as the uniform average of semester GPA values:

\[
CGPA = \frac{\sum SGPA}{Number\ of\ Semesters}
\]

### Academic Targets

| Academic Criteria | GPA |
|---|---:|
| First Class | 3.70 |
| Dean’s List | 3.80 |

Dean’s List eligibility also depends on additional requirements, including minimum GPA credits, grades, semester restrictions, and disciplinary status.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- Browser Local Storage

## 🚀 Getting Started

### Run Locally

1. Clone this repository:

   ```bash
   git clone https://github.com/chamodjeewaka/GPA_calculator.git
   ```

2. Open the project folder:

   ```bash
   cd GPA_calculator
   ```

3. Open `index.html` in your browser.

No backend or database installation is required.

## 💾 Data Storage

Your academic records are stored locally in your browser using **Local Storage**.

- Data remains available after refreshing the page.
- No account or login is required.
- Data is not automatically synchronized between different browsers or devices.
- Use the Export Data feature to keep a backup.

## 🌐 Live Demo

[Open GPA Calculator](https://chamodjeewaka.github.io/GPA_calculator/)

## ⚠️ Disclaimer

This is an independent academic tracking tool and is not an official University of Moratuwa application.

The calculations are based on the referenced Faculty of Engineering criteria. Always refer to the latest official university regulations for final academic decisions.

## 👨‍💻 Developer

**Chamod Jeewaka**

Chemical & Process Engineering Undergraduate  
University of Moratuwa

[GitHub](https://github.com/chamodjeewaka)

---

⭐ If you find this project useful, consider giving the repository a star!
