# TripWise Frontend

TripWise is a modern travel planning web application that helps users organize trips, build collaborative itineraries, manage budgets, and track expenses—all in a beautiful, intuitive interface.

## ✨ Features

- **Trip Planning:** Create and manage trips with destinations, dates, and participants.
- **Itinerary Builder:** Plan daily activities and keep your travel schedule organized.
- **Smart Budget Tracking:** Set budgets per trip, monitor spending by category, and visualize trends.
- **Expense Management:** Add, edit, and categorize expenses, including shared costs.
- **Collaborative Tools:** Manage participants, and share plans.
- **Booking & Maps Integration:** View bookings and routes with interactive maps.
- **Authentication:** Secure login, registration, and user profile management.
- **Responsive UI:** Works seamlessly on desktop and mobile.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm (v9+ recommended)

### Installation

1. Clone the repository:
   ```sh
   git clone https://github.com/ryyang17/tripwise-frontend.git
   cd tripwise-frontend
   ```
2. Install dependencies:
   ```sh
   npm install
   ```

### Running the App

Start the development server:

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```sh
npm run build
```

The optimized build will be in the `build/` folder.


## 🗺️ Main Pages

- **Home:** App introduction, feature highlights, and quick navigation.
- **About:** Learn about TripWise’s mission, values, and team.
- **Dashboard:** Manage trips, budgets, bookings, and more after login.
- **Trips:** Create, edit, and view trip details.
- **Itinerary:** Build and manage daily travel plans.
- **Budget & Expenses:** Track spending and manage categories.
- **Bookings & Maps:** Integrate bookings and visualize routes.

## 🛠️ Tech Stack

- React 19, React Router
- Tailwind CSS, custom CSS modules
- Axios for API requests
- Playwright & Vitest for testing
- Leaflet for maps
- Amadeus for bookings

## 📁 Project Structure

- `src/components/` — UI components (Home, About, Dashboard, Trips, etc.)
- `src/context/` — React context for Auth and Theme
- `src/services/` — API and utility services
- `src/hooks/` — Custom React hooks
- `src/types/` — TypeScript types
- `public/` — Static assets and HTML template

## ⚙️ Testing

- **Unit & Integration Tests:**
  ```sh
  npm test
  ```
- **UI Test Runner:**
  ```sh
  npm run test:ui
  ```
- **End-to-End (E2E) Tests:**
  ```sh
  npm run test:e2e
  ```

## 🔗 Related Repository

This frontend talks to the [TripWise API](https://github.com/ryyang17/tripwise-api), a Spring Boot backend that handles trips, budgets, activities, bookings, and authentication.

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.


