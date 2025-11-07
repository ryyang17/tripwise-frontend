
import { useEffect, useState } from "react";

export default function HealthCheck() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/hello") 
      .then((res) => res.text()) 
      .then((data) => setMessage(data))
      .catch((err) => console.error(err));
  }, []);

  return <p>Backend says: {message}</p>;
}
