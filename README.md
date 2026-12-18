<div align="center">

<!-- 3D Header Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0B0B0F,55:1F1F2E,100:CCFF00&height=220&section=header&text=Pranaya%20KD&fontSize=68&fontColor=FFFFFF&animation=fadeIn&desc=Python%20and%20Django%20Backend%20Engineer%20%7C%20Portfolio&descSize=18&descAlignY=72&descAlign=50" width="100%" alt="Pranaya KD Portfolio Banner"/>

[![Live Portfolio](https://img.shields.io/badge/Live_Site-pranayakd.in-CCFF00?style=for-the-badge&logo=googlechrome&logoColor=000000)](https://pranayakd.in/)
[![GitHub Repo](https://img.shields.io/badge/Source_Code-PranayaKD%2FPortfolio-111111?style=for-the-badge&logo=github&logoColor=white)](https://github.com/PranayaKD/Portfolio)
[![GSAP](https://img.shields.io/badge/Animations-GSAP_ScrollTrigger-88CE02?style=for-the-badge&logo=greensock&logoColor=white)](https://gsap.com/)
[![WebGL](https://img.shields.io/badge/Interactive-WebGL_Cloth_Sim-111111?style=for-the-badge&logo=webgl&logoColor=CCFF00)](https://pranayakd.in/#about)
[![Bootstrap](https://img.shields.io/badge/Layout-Bootstrap_5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Case Studies](https://img.shields.io/badge/Case_Studies-Mermaid_Architecture-CCFF00?style=for-the-badge&logo=mermaid&logoColor=000000)](https://pranayakd.in/#portfolio)

<br/>

**Personal engineering portfolio of [Pranaya Kumar Dash](https://pranayakd.in/) — Python & Django Backend Engineer based in Bengaluru, India.**  
Built to showcase production backend systems (**Rentora**, **ShopperMart**, **Trimrr**, **Cliniq.ai**) with interactive case studies, system architecture diagrams, and smooth scroll-driven motion.

[Explore Live Site](https://pranayakd.in/) • [Visual Previews](#-visual-showcase--previews) • [Featured Projects](#-featured-projects) • [Tech Stack](#️-complete-tech-stack)

</div>

---

## 📸 Visual Showcase & Previews

<div align="center">
  <h3>Desktop Hero & Interactive Profile Pill</h3>
  <img src="./docs/images/portfolio_hero_preview.png" alt="Pranaya KD Portfolio Desktop Hero" width="92%" style="border-radius: 12px; box-shadow: 0 12px 32px rgba(0,0,0,0.25);"/>
</div>

<br/>

<div align="center">
  <table width="100%">
    <tr>
      <td width="65%" align="center">
        <h4>Featured Work & Live Project Cards</h4>
        <img src="./docs/images/portfolio_work_preview.png" alt="Featured Work Section" width="100%" style="border-radius: 8px;"/>
      </td>
      <td width="35%" align="center">
        <h4>Mobile-First Responsive View</h4>
        <img src="./docs/images/portfolio_mobile_preview.png" alt="Portfolio Mobile View" width="85%" style="border-radius: 8px;"/>
      </td>
    </tr>
  </table>
</div>

---

## ⚡ Core Engineering & Architecture

```mermaid
flowchart TD
    User([Visitor / Recruiter Browser]) --> GHPages[GitHub Pages CDN]
    GHPages --> Index[index.html — Single-Page Core]

    subgraph UI["Interactive Frontend & Motion"]
        Index --> Navbar[iOS Profile Pill & 6-Link Card]
        Index --> Drawer[Ink-Black Off-Canvas Drawer]
        Index --> Cloth[WebGL Verlet Cloth Simulation in #about]
        Index --> GSAP[GSAP ScrollSmoother + ScrollTrigger]
        GSAP --> Experience[Experience v3: 3D Slabs & Tumbling Cube Spine]
        Index --> Mask[maskRiseUp Text Reveals]
    end

    subgraph Projects["Case Studies & Live Deployments"]
        Index --> Cases[projects/*.html — Phudu + Instrument Sans]
        Cases --> Mermaid[Mermaid.js System Flowcharts]
        Index --> Live[Live Render Apps: Rentora • ShopperMart • Trimrr]
    end
```

- **Interactive Navbar & Profile Card**: Crisp circular avatar pill (`Pranaya KD`) that opens a centered clean white iOS-style profile card with direct links to LinkedIn, GitHub, Naukri Profile PDF, Instagram, Gmail, and Phone.
- **Ink-Black Navigation Drawer**: Full-screen `#000000` off-canvas menu with `#FFFFFF` typography, `#CCFF00` electric lime accent/CTA highlights with `#000000` contrast text, and smooth open/close transitions.
- **Interactive WebGL Cloth (`#about`)**: Custom 3-pin Verlet physics cloth canvas rendering Pranaya's About Me portrait with grab-and-tug pointer interaction, realistic creases/shadow, and static image fallback.
- **Experience v3 3D Slabs (`#experience`)**: Dark `#101010` showcase featuring a `#CCFF00` scroll-scrubbed spine with a tumbling 3D cube marker, hinged planes, CGPA gauges, desktop pointer tilt, and dealt-deck certifications.
- **Real Live Project Previews**: Showcases **Rentora**, **ShopperMart**, **Trimrr**, and **Cliniq.ai** with real hero screenshots, live Render demo links, and dedicated case-study pages with **Mermaid.js** system architecture diagrams.
- **Responsive Across Devices**: Mobile-first grid and flex refinements (`< 992px` and `< 576px`) ensuring clean single-column stacking, centered mobile overlays, and zero horizontal overflow.

---

## 🛠️ Complete Tech Stack

| Domain | Technology / Library | Role in Portfolio |
| :--- | :--- | :--- |
| **Markup & Structure** | **HTML5 (Semantic)** | Accessible, SEO-structured single-page portfolio + 8 case study pages |
| **Styling & Grid** | **CSS3 + Bootstrap 5** | Responsive layout, custom `#F5F5F5` / `#101010` / `#CCFF00` design system |
| **Typography** | **Phudu, Instrument Sans, Familjen Grotesk & Newsreader** | Bold geometric headings, readable body copy, and Experience v3 editorial serif |
| **3D & Motion** | **WebGL (GLSL) + GSAP 3 + ScrollSmoother + ScrollTrigger** | Interactive Verlet cloth simulation, pinned `works` title, and 3D slab animations |
| **Diagrams** | **Mermaid.js** | Interactive system architecture flowcharts on project case-study pages |
| **Icons** | **Phosphor Icons + Devicon** | Crisp UI icons and authentic tech-stack badges |
| **Hosting** | **GitHub Pages** | Automated CI/CD deployment via GitHub Actions on `main` |

---

## 🚀 Featured Projects

| # | Project | Stack | Live Demo | Case Study |
| :-: | :--- | :--- | :---: | :---: |
| `01` | **Rentora** — Self-Drive Car Rental Engine | `Django`, `PostgreSQL`, `Redis`, `Razorpay` | [Live App](https://rentora-6d1s.onrender.com/) | [Read Case Study](./projects/rentora.html) |
| `02` | **ShopperMart** — E-Commerce Platform | `Django`, `PostgreSQL`, `HMAC-SHA256` | [Live App](https://shoppermart.onrender.com) | [Read Case Study](./projects/shoppermart.html) |
| `03` | **Trimrr** — URL Analytics SaaS | `Django`, `HTMX`, `Redis`, `Celery` | [Live App](https://trimrr-3e02.onrender.com/) | [Read Case Study](./projects/trimrr.html) |
| `04` | **Cliniq.ai** — AI Healthcare SaaS | `Python`, `Django`, `PGVector`, `RAG` | — | [Read Case Study](./projects/cliniq-ai.html) |

---

## 💻 Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/PranayaKD/Portfolio.git
cd Portfolio

# 2. Start a local static server
python -m http.server 8000
```

Open `http://localhost:8000` in your browser to preview locally.

---

## 📄 Copyright & Author

Developed by **[PranayaKD](https://pranayakd.in/)** ([Pranaya Kumar Dash](https://github.com/PranayaKD)).  
Portfolio: **[https://pranayakd.in/](https://pranayakd.in/)**  

© 2026 Pranaya Kumar Dash. All rights reserved.

<div align="center">
  <sub>⭐ If you like this portfolio, feel free to star the repository!</sub>
</div>
