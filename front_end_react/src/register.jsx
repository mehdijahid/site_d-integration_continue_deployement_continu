import './login.css';
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
export default function Register() {
  const [formdata, setFormdata] = useState({
    nom: '',
    prenom: '',
    matricule: '',
    email: '',
    password: '',
  });
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    const strongPasswordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (!strongPasswordRegex.test(formdata.password)) {
      alert("Le mot de passe doit contenir au moins 8 caractères, dont au moins une lettre et un chiffre.");
      return;
    }
    try {
      const response = await axios.post(
        'http://localhost:8000/api/register',{
          nom:formdata.nom,
          prenom:formdata.prenom,
          matricule:formdata.matricule,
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
      navigate('/');
    } catch (error) {
      console.error("Erreur d'enregistrement :", error.response?.data?.message || "Erreur");
      alert(error.response?.data?.message || "Données non valides");
    }
  };

  return (
    <div className="big_div">
      <div className="forms_div">
        <img src="/oncf_logo.png" alt="Logo ONCF" id="oncf_logo" />
        <div className="red_form"></div>
        <div className="blue_form"></div>
      </div>

      <div className="login_form1">
        <h2 className='text'>Enregistrez-vous</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Nom :</label>
            <input type="text" className="form-control" value={formdata.nom}
              onChange={(e) => setFormdata({ ...formdata, nom: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Prénom :</label>
            <input type="text" className="form-control" value={formdata.prenom}
              onChange={(e) => setFormdata({ ...formdata, prenom: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Matricule :</label>
            <input type="text" className="form-control" value={formdata.matricule}
              onChange={(e) => setFormdata({ ...formdata, matricule: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Email :</label>
            <input type="email" className="form-control" value={formdata.email}
              onChange={(e) => setFormdata({ ...formdata, email: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Mot de passe :</label>
            <input type="password" className="form-control" value={formdata.password}
              onChange={(e) => setFormdata({ ...formdata, password: e.target.value })} required />
          </div>
          <button type="submit" className="btn btn-primary" id="login_boutton">
            Enregistrez-vous
          </button>
        </form>
      </div>
    </div>
  );
}
