export const sampleTrips = [
  {
    id: 1,
    name: "Summer in Spain",
    destinations: ["Barcelona", "Madrid", "Valencia"],
    startDate: "2025-07-15",
    endDate: "2025-07-22",
    transportation: "plane",
    schedule: [
      {
        activities: [
          { time: "13:40", description: "Arrive in Barcelona" },
          { time: "15:00", description: "Check-in at Hotel Arts Barcelona" },
          { time: "18:00", description: "Evening walk on Las Ramblas" },
          { time: "20:30", description: "Tapas dinner at El Nacional" }
        ]
      },
      {
        activities: [
          { time: "09:00", description: "Sagrada Familia tour" },
          { time: "12:00", description: "Lunch at La Boqueria Market" },
          { time: "15:00", description: "Park Güell visit" },
          { time: "19:00", description: "Beach sunset at Barceloneta" }
        ]
      },
      {
        activities: [
          { time: "08:30", description: "Train to Madrid" },
          { time: "12:00", description: "Check-in at Madrid hotel" },
          { time: "14:00", description: "Prado Museum visit" },
          { time: "20:00", description: "Flamenco show & dinner" }
        ]
      }
    ],
    accommodation: [
      {
        name: "Hotel Arts Barcelona",
        address: "Marina 19-21, Barcelona",
        checkIn: "15:00",
        checkOut: "12:00"
      },
      {
        name: "Hotel Orfila Madrid",
        address: "Calle de Orfila 6, Madrid",
        checkIn: "14:00",
        checkOut: "11:00"
      }
    ]
  },
  {
    id: 2,
    name: "Japan Adventure",
    destinations: ["Tokyo", "Kyoto", "Osaka"],
    startDate: "2025-10-01",
    endDate: "2025-10-10",
    transportation: "train",
    schedule: [
      {
        activities: [
          { time: "06:00", description: "Arrive at Narita Airport" },
          { time: "08:30", description: "Train to Tokyo Station" },
          { time: "10:00", description: "Check-in at hotel" },
          { time: "13:00", description: "Explore Shibuya" },
          { time: "19:00", description: "Robot Restaurant show" }
        ]
      },
      {
        activities: [
          { time: "05:00", description: "Tsukiji Fish Market visit" },
          { time: "10:00", description: "TeamLab Borderless" },
          { time: "15:00", description: "Harajuku shopping" },
          { time: "19:00", description: "Dinner at Sky Tree" }
        ]
      },
      {
        activities: [
          { time: "08:00", description: "Bullet train to Kyoto" },
          { time: "11:00", description: "Fushimi Inari Shrine" },
          { time: "15:00", description: "Tea ceremony" },
          { time: "18:00", description: "Gion district walk" }
        ]
      }
    ],
    accommodation: [
      {
        name: "Park Hyatt Tokyo",
        address: "3-7-1-2 Nishi Shinjuku, Tokyo",
        checkIn: "15:00",
        checkOut: "12:00"
      },
      {
        name: "The Ritz-Carlton Kyoto",
        address: "Kamogawa Nijo-Ohashi Hotori, Kyoto",
        checkIn: "15:00",
        checkOut: "11:00"
      }
    ]
  },
  {
    id: 3,
    name: "Greek Island Hopping",
    destinations: ["Athens", "Santorini", "Mykonos"],
    startDate: "2025-06-01",
    endDate: "2025-06-08",
    transportation: "plane",
    schedule: [
      {
        activities: [
          { time: "09:00", description: "Arrive in Athens" },
          { time: "11:00", description: "Acropolis tour" },
          { time: "15:00", description: "Plaka neighborhood walk" },
          { time: "20:00", description: "Rooftop dinner with Acropolis view" }
        ]
      },
      {
        activities: [
          { time: "08:00", description: "Ferry to Santorini" },
          { time: "12:00", description: "Check-in at cave hotel" },
          { time: "16:00", description: "Oia sunset walk" },
          { time: "19:00", description: "Wine tasting" }
        ]
      },
      {
        activities: [
          { time: "10:00", description: "Caldera boat tour" },
          { time: "14:00", description: "Black beach visit" },
          { time: "17:00", description: "Local cooking class" },
          { time: "20:00", description: "Seafood dinner in Amoudi Bay" }
        ]
      }
    ],
    accommodation: [
      {
        name: "Hotel Grande Bretagne Athens",
        address: "Syntagma Square, Athens",
        checkIn: "14:00",
        checkOut: "12:00"
      },
      {
        name: "Andronis Luxury Suites",
        address: "Oia, Santorini",
        checkIn: "15:00",
        checkOut: "11:00"
      }
    ]
  }
];