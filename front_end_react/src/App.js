import React, { useEffect, useState } from 'react';

function App() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/test') 
      .then(response => response.json())
      .then(data => {
        setMessage(data.message);
      })
      .catch(error => {
        console.error('Erreur lors de la récupération de l\'API :', error);
      });
  }, []);

  return (
    <div>
      <h1>Message depuis l'API Laravel :</h1>
      <p>{message}</p>
    </div>
  );
}

export default App;
