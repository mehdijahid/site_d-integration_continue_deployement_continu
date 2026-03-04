import './login.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate,Link } from 'react-router-dom';

export default function Login() {
  const [formdata, setFormdata] = useState({ email: '', password: '' });
  const navigate = useNavigate();



  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        'http://localhost:8000/api/login',
        {
          email: formdata.email,
          password: formdata.password,
        },
        {
          withCredentials: true,
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );
      localStorage.setItem('auth', 'true');
      window.location.href = '/project';
    } catch (error) {
      console.error("Erreur de connexion :", error.response?.data?.message || "Erreur");
      alert(error.response?.data?.message || "Email ou mot de passe incorrect");
    }
  };

  return (
    <div className="big_div">
      <div className="forms_div">
        <img src="/oncf_logo.png" alt="Logo ONCF" id="oncf_logo" />
        <div className="red_form"></div>
        <div className="blue_form"></div>
      </div>

      <div className="login_form">
        <h2>Connexion</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email :</label>
            <input
              type="email"
              className="form-control"
              id="email"
              value={formdata.email}
              onChange={(e) => setFormdata({ ...formdata, email: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">Mot de passe :</label>
            <input
              type="password"
              className="form-control"
              id="password"
              value={formdata.password}
              onChange={(e) => setFormdata({ ...formdata, password: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" id="login_boutton">
            Se connecter
          </button>
          <p className="enregistrer">Ou</p>
          <Link className="enregistrer" to="/register">enregistrer vous</Link>
        </form>
      </div>
    </div>
  );
}
