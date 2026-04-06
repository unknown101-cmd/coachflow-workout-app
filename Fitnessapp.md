# MASTER PLAN: CoachFlow (Direct Coach-to-Client Platform)
# Version: 3.0.0 (Gym-Layer Removed, Pure Coaching MVP)
# Objective: Professional Workout Tracking & Coaching Platform (No Social, No Gyms)

## 🎯 CORE VISION
A high-performance, data-driven platform for independent strength coaches to program workouts and track individual client performance. The architecture is a flat, direct relationship: One Coach manages Many Clients.

---

## 🎨 UI/UX DESIGN SYSTEM (SHADCN & TAILWIND)
### 1. Global Theme Rules
- **Component Library:** Shadcn UI.
- **Styling:** Tailwind CSS with native `next-themes` (Dark Mode default for Clients).

### 2. The Coach Interface (Desktop-First, Data-Dense)
- **Layout:** Fixed Left Sidebar (Clients, Templates, Analytics), Top Navbar (Search, Profile), Main Content Area.
- **Data Tables:** TanStack Table for sorting/filtering the client roster and exercise library.
- ***Crucial Change:* No Gym Switcher.** The dashboard immediately loads all clients assigned to the logged-in Coach.

### 3. The Client Interface (Mobile-First, Action-Oriented)
- **Layout:** Bottom Navigation Bar (Home, Workout, Progress, Profile).
- **Touch Targets:** Minimum 44x44px for buttons (`p-4`).
- **Live Logger:** High-contrast text. Sticky "Complete Workout" button at the bottom.

---

## 🏛 ARCHITECTURAL RULES
- **Tech Stack:** Next.js 15 (App Router), Tailwind, Shadcn, Prisma, Supabase Auth.
- **State Management:** TanStack Query (server state), Zustand (Live Workout local state).
- **Strict Data Isolation:** Every single database query MUST filter by `where: { coachId: currentUser.id }` (for coaches) or `where: { clientId: currentUser.id }` (for clients).

---

## 📂 DATA MODEL (CORE MVP)

### 👤 1. User Management Layer
- **User:** { id, email, role: [COACH, CLIENT], coachId (null if user is a coach), activeWorkoutId }

### 🧩 2. Exercise System
- **Exercise:** { id, name, category, defaultUnit: [KG, LBS, SEC, MIN] }

### 🏋️ 3. Training Engine
- **MasterTemplate:** { id, coachId, name, description }
- **TemplateExercise:** { id, templateId, exerciseId, order, defaultSets, targetReps, targetRPE }
- **ClientRoutine:** { id, clientId, templateId, assignedDate, status: [PENDING, ACTIVE] }
- **WorkoutSession:** { id, clientId, status: [LIVE, COMPLETED], startTime, endTime }
- **Set:** { id, sessionId, exerciseId, weight, reps, type: [NORMAL, WARMUP, DROP, FAILURE], createdAt }

### 📊 4. Biometrics & Performance
- **Metrics:** { id, userId, type: [WEIGHT, WAIST, BODYFAT], value, unit, timestamp }
- **PersonalRecord:** { id, userId, exerciseId, maxWeight, maxReps, date }

---

## 🛠 FEATURE ROADMAP & IMPLEMENTATION LOOP

### PHASE 1: Command Center (Auth & Direct Roster)
- [ ] Initialize Next.js, Shadcn, and setup Supabase Auth RBAC.
- [ ] Build Coach Desktop Shell (Sidebar + Topbar).
- [ ] Build Client Mobile Shell (Bottom Nav).
- [ ] Implement direct Client Invite link (auto-assigns `coachId` upon signup).

### PHASE 2: Prescription Engine (Templates & Assignments)
- [ ] Build the searchable Exercise Library UI.
- [ ] Build the Routine Builder.
- [ ] Implement the "Assign to Client" logic.

### PHASE 3: Live Workout System (The Core Engine)
- [ ] Build the Mobile Live Logger UI.
- [ ] Implement `localStorage` state sync for active workouts.
- [ ] Build the "Ghost Set" visualizer (shows previous session's weight).
- [ ] Set completion logic (status update to COMPLETED).

### PHASE 4: Analytics, Review & Automation
- [ ] Coach Adherence Dashboard.
- [ ] Client Progress UI (Line graphs for Bodyweight/Volume).
- [ ] PR Detection Logic.
