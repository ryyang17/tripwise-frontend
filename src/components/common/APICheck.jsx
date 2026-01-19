
/**
 * TESTING ONLY - This component is for development and testing purposes only.
 * It checks connectivity with the backend API.
 * Do not use in production.
 * import { useEffect, useState } from "react";

export default function HealthCheck() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("https://tripwise-8w47.onrender.com/hello") 
      .then((res) => res.text()) 
      .then((data) => setMessage(data))
      .catch((err) => console.error(err));
  }, []);

  return <p>Backend says: {message}</p>;
}
 */


