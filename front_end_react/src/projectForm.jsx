import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './formulaire.css';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
axios.defaults.baseURL = 'http://localhost:8000/api';

const initialDependanceState = {
    type: '',
    environment: '',
    bibliotheque: '',
    version: '',
    objectif: '',
    license: ''
};

const initialMembreState = {
    nom: '',
    type: 'interne',
    role: '',
    privileges: []
};

const initialComposantState = {
    libelle_composant: '',
    sous_projet: '',
    projet_gitlab: '',
    chemin_gitlab: '',
    chemin_sonar: '',
    chemin_workspace: '',
    namespace: '',
    ide_utilise_id: '',
    new_ide: { libelle: '' },
    stacks: [],
    stack: '',
    new_stack: '',
    languages: [],
    language: '',
    new_language: '',
    frameworks: [],
    framework: '',
    new_framework: '',
    dependances: []
};

export default function ProjectForm() {
    const [formData, setFormData] = useState({
        libelle_projet: '',
        description_projet: '',
        groupe_gitlab: '',
        chef_de_projet_id: '',
        new_chef: { libelle: '', matricule: '' },
        type_applications: [],
        new_type_app: '',
        type_acces: [],
        composants: [],
        currentComposant: { ...initialComposantState },
        currentDependance: { ...initialDependanceState },
        architecture_technique: '',
        equipe_projet: [],
        currentMembre: { ...initialMembreState },
        showComposantModal: false,
        showDependanceModal: false
    });

    const [formOptions, setFormOptions] = useState({
        chefs: [],
        types: [],
        acces: [{id: 'intranet', libelle: 'Intranet'}, {id: 'extranet', libelle: 'Extranet'}],
        ides: [],
        frameworks: [],
        languages: [],
        stacks: []
    });

    useEffect(() => {
        const fetchFormData = async () => {
            try {
                const response = await axios.get('/projects/form-data');
                setFormOptions({
                    ...formOptions,
                    chefs: response.data.chefs,
                    types: response.data.types,
                    ides: response.data.ides,
                    stacks: response.data.stacks,
                    languages: response.data.languages,
                    frameworks: response.data.frameworks
                });
            } catch (error) {
                console.error("Erreur lors du chargement des données:", error);
            }
        };
        fetchFormData();
    }, []);

    const handleAddTypeApplication = () => {
        if (formData.new_type_app) {
            setFormData(prev => ({
                ...prev,
                type_applications: [...prev.type_applications, { libelle: prev.new_type_app }],
                new_type_app: ''
            }));
        }
    };

    const handleRemoveTypeApplication = (index) => {
        setFormData(prev => ({
            ...prev,
            type_applications: prev.type_applications.filter((_, i) => i !== index)
        }));
    };

    const handleComposantChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            currentComposant: {
                ...prev.currentComposant,
                [name]: value
            }
        }));
    };

    const addComposant = () => {
        if (!formData.currentComposant.libelle_composant) {
            alert("Le libellé du composant est obligatoire");
            return;
        }

        setFormData(prev => ({
            ...prev,
            composants: [...prev.composants, prev.currentComposant],
            currentComposant: { ...initialComposantState },
            showComposantModal: false
        }));
    };

    const editComposant = (index) => {
        setFormData(prev => ({
            ...prev,
            currentComposant: prev.composants[index],
            showComposantModal: true
        }));
    };

    const removeComposant = (index) => {
        setFormData(prev => ({
            ...prev,
            composants: prev.composants.filter((_, i) => i !== index)
        }));
    };

    const handleDependanceChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            currentDependance: {
                ...prev.currentDependance,
                [name]: value
            }
        }));
    };

    const addDependance = () => {
        if (!formData.currentDependance.bibliotheque) {
            alert("Le nom de la bibliothèque est obligatoire");
            return;
        }

        setFormData(prev => ({
            ...prev,
            currentComposant: {
                ...prev.currentComposant,
                dependances: [...prev.currentComposant.dependances, prev.currentDependance]
            },
            currentDependance: { ...initialDependanceState },
            showDependanceModal: false
        }));
    };

    const removeDependance = (index) => {
        setFormData(prev => ({
            ...prev,
            currentComposant: {
                ...prev.currentComposant,
                dependances: prev.currentComposant.dependances.filter((_, i) => i !== index)
            }
        }));
    };

    const handleMembreChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            currentMembre: {
                ...prev.currentMembre,
                [name]: value
            }
        }));
    };

    const handlePrivilegeChange = (privilege) => {
        setFormData(prev => ({
            ...prev,
            currentMembre: {
                ...prev.currentMembre,
                privileges: prev.currentMembre.privileges.includes(privilege)
                    ? prev.currentMembre.privileges.filter(p => p !== privilege)
                    : [...prev.currentMembre.privileges, privilege]
            }
        }));
    };

    const addMembreEquipe = () => {
        if (!formData.currentMembre.nom || !formData.currentMembre.role) {
            alert("Le nom et le rôle sont obligatoires");
            return;
        }

        setFormData(prev => ({
            ...prev,
            equipe_projet: [...prev.equipe_projet, prev.currentMembre],
            currentMembre: { ...initialMembreState }
        }));
    };

    const removeMembreEquipe = (index) => {
        setFormData(prev => ({
            ...prev,
            equipe_projet: prev.equipe_projet.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const payload = {
                libelle_projet: formData.libelle_projet,
                description_projet: formData.description_projet,
                groupe_gitlab: formData.groupe_gitlab,
                architecture_technique: formData.architecture_technique,
                type_acces: formData.type_acces,
                chef_de_projet_id: formData.chef_de_projet_id || null,
                ...(formData.new_chef.libelle && !formData.chef_de_projet_id ? {
                    new_chef: {
                        libelle: formData.new_chef.libelle,
                        matricule: formData.new_chef.matricule
                    }
                } : {}),
                type_applications: formData.type_applications.map(type => ({
                    libelle: type.libelle,
                    ...(type.id && { id: type.id })
                })),
                composants: formData.composants.map(composant => ({
                    libelle_composant: composant.libelle_composant,
                    sous_projet: composant.sous_projet,
                    projet_gitlab: composant.projet_gitlab,
                    chemin_gitlab: composant.chemin_gitlab,
                    chemin_sonar: composant.chemin_sonar,
                    chemin_workspace: composant.chemin_workspace,
                    namespace: composant.namespace,
                    ide_utilise_id: composant.ide_utilise_id,
                    ...(composant.new_ide.libelle && !composant.ide_utilise_id ? {
                        new_ide: { libelle: composant.new_ide.libelle }
                    } : {}),
                    stacks: composant.stacks,
                    languages: composant.languages,
                    frameworks: composant.frameworks,
                    dependances: composant.dependances
                })),
                equipe_projet: formData.equipe_projet.map(membre => ({
                    nom: membre.nom,
                    type: membre.type,
                    role: membre.role,
                    privileges: membre.privileges
                }))
            };
    
            console.log("Données envoyées:", JSON.stringify(payload, null, 2));
    
            const response = await axios.post('/projects', payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            
            console.log("Réponse du serveur:", response.data);
            alert(`Projet créé avec succès! ID: ${response.data.id}`);
            
        } catch (error) {
            console.error('Erreur complète:', {
                message: error.message,
                response: error.response?.data,
                request: error.config
            });
            alert(`Erreur: ${error.response?.data?.error || error.message}`);
        }
    };

    const generatePDF = () => {
        const doc = new jsPDF();
    
        const styles = {
            header: { fontSize: 18 },
            subheader: { fontSize: 13 },
            tableHeader: {
                fillColor: '#f5f5f5',
                textColor: '#333',
                fontStyle: 'bold'
            }
        };
    
        // === TITRE ===
        doc.setFontSize(styles.header.fontSize);
        doc.setFont(undefined, 'bold');
        doc.text('Fiche Projet CI/CD', 105, 15, { align: 'center' });
    
        let y = 28;
    
        // === SECTION 1 ===
        doc.setFontSize(styles.subheader.fontSize);
        doc.text('1. Informations de base', 14, y);
        y += 8;
        doc.setFontSize(11);
        doc.text(`Nom du projet: ${formData.libelle_projet}`, 14, y);
        y += 8;
        doc.text(`Description: ${formData.description_projet}`, 14, y);
        y += 8;
        doc.text(`Groupe Git: ${formData.groupe_gitlab}`, 14, y);
        y += 12;
    
        // === SECTION 2 ===
        doc.setFontSize(styles.subheader.fontSize);
        doc.text('2. Chef de projet', 14, y);
        y += 8;
        doc.setFontSize(11);
        const chef = formData.chef_de_projet_id
            ? formOptions.chefs.find(c => c.id == formData.chef_de_projet_id)
            : formData.new_chef;
        doc.text(`Nom: ${chef?.libelle || chef?.libelle_chef}`, 14, y);
        y += 8;
        doc.text(`Matricule: ${chef?.matricule || chef?.matricule_chef}`, 14, y);
        y += 12;
    
        // === SECTION 3 ===
        doc.setFontSize(styles.subheader.fontSize);
        doc.text('3. Types d\'application', 14, y);
        y += 8;
        doc.setFontSize(11);
        formData.type_applications.forEach((type) => {
            doc.text(`- ${type.libelle}`, 14, y);
            y += 6;
        });
        y += 6;
    
        // === SECTION 4 ===
        doc.setFontSize(styles.subheader.fontSize);
        doc.text('4. Type d\'accès', 14, y);
        y += 8;
        doc.setFontSize(11);
        formData.type_acces.forEach((accesId) => {
            const acces = formOptions.acces.find(a => a.id == accesId);
            if (acces) {
                doc.text(`- ${acces.libelle}`, 14, y);
                y += 6;
            }
        });
        y += 6;
    
        // === SECTION 5 ===
        doc.setFontSize(styles.subheader.fontSize);
        doc.text('5. Architecture technique', 14, y);
        y += 8;
        doc.setFontSize(11);
        const archText = doc.splitTextToSize(formData.architecture_technique || 'Non spécifié', 180);
        doc.text(archText, 14, y);
        y += archText.length * 6 + 6;
    
        // === SECTION 6 : ÉQUIPE ===
        doc.setFontSize(styles.subheader.fontSize);
        doc.text('6. Équipe projet', 14, y);
        y += 6;
    
        autoTable(doc, {
            startY: y,
            head: [['Nom', 'Type', 'Rôle', 'Privilèges']],
            body: formData.equipe_projet.map(m => [m.nom, m.type, m.role, m.privileges.join(', ')]),
            headStyles: styles.tableHeader,
            margin: { left: 14 }
        });
    
        y = doc.lastAutoTable.finalY + 12;
    
        // === TABLEAU DE SIGNATURES ===
        const pageWidth = doc.internal.pageSize.getWidth();
        const colWidth = (pageWidth - 28) / 3;
        const cellHeight = 25;
    
        const x1 = 14;
        const x2 = x1 + colWidth;
        const x3 = x2 + colWidth;
    
        // Ligne 1
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
    
        doc.rect(x1, y, colWidth, cellHeight);
        doc.text('Chef de projet', x1 + 2, y + 6);
        doc.line(x1 + 2, y + cellHeight - 6, x1 + colWidth - 2, y + cellHeight - 6); // signature
    
        doc.rect(x2, y, colWidth, cellHeight);
        doc.text('Responsable urbanisation', x2 + 2, y + 6);
        doc.line(x2 + 2, y + cellHeight - 6, x2 + colWidth - 2, y + cellHeight - 6); // signature
    
        doc.rect(x3, y, colWidth, cellHeight * 2);
        doc.text('DSID', x3 + 2, y + 6);
        doc.line(x3 + 2, y + cellHeight * 2 - 6, x3 + colWidth - 2, y + cellHeight * 2 - 6); // signature
    
        // Ligne 2
        const y2 = y + cellHeight;
        doc.rect(x1, y2, colWidth, cellHeight);
        doc.text('Maître d\'œuvre', x1 + 2, y2 + 6);
        doc.line(x1 + 2, y2 + cellHeight - 6, x1 + colWidth - 2, y2 + cellHeight - 6); // signature
    
        doc.rect(x2, y2, colWidth, cellHeight);
        doc.text('Responsable PIC', x2 + 2, y2 + 6);
        doc.line(x2 + 2, y2 + cellHeight - 6, x2 + colWidth - 2, y2 + cellHeight - 6); // signature
    
        // === COMPOSANTS : UNE PAGE PAR COMPOSANT ===
        formData.composants.forEach((composant, i) => {
            doc.addPage(); // Une page à chaque composant
    
            let composantY = 20;
            doc.setFontSize(styles.header.fontSize);
            doc.setFont(undefined, 'bold');
            doc.text(`Composant: ${composant.libelle_composant}`, 14, composantY);
            composantY += 12;
    
            doc.setFontSize(11);
            const champ = (label, value) => {
                doc.text(`${label}: ${value || 'Non spécifié'}`, 14, composantY);
                composantY += 8;
            };
    
            champ('Sous-projet', composant.sous_projet);
            champ('Projet GitLab', composant.projet_gitlab);
            champ('Chemin GitLab', composant.chemin_gitlab);
            champ('Chemin Sonar', composant.chemin_sonar);
            champ('Chemin Workspace', composant.chemin_workspace);
            champ('Namespace/Package', composant.namespace);
    
            const ide = composant.ide_utilise_id
                ? formOptions.ides.find(i => i.id == composant.ide_utilise_id)?.libelle_ide
                : composant.new_ide?.libelle;
            champ('IDE utilisé', ide);
    
            const listes = [
                ['Stacks', composant.stacks],
                ['Languages', composant.languages],
                ['Frameworks', composant.frameworks]
            ];
    
            listes.forEach(([titre, liste]) => {
                if (liste?.length) {
                    doc.setFontSize(styles.subheader.fontSize);
                    doc.text(`${titre}:`, 14, composantY);
                    composantY += 8;
                    doc.setFontSize(11);
                    liste.forEach(item => {
                        doc.text(`- ${item.libelle}`, 18, composantY);
                        composantY += 6;
                    });
                    composantY += 4;
                }
            });
    
            if (composant.dependances?.length) {
                doc.setFontSize(styles.subheader.fontSize);
                doc.text('Dépendances:', 14, composantY);
                composantY += 6;
    
                const deps = composant.dependances.map(dep => [
                    dep.type || '-', dep.environment || '-', dep.bibliotheque || '-',
                    dep.version || '-', dep.objectif || '-', dep.license || '-'
                ]);
    
                autoTable(doc, {
                    startY: composantY,
                    head: [['Type', 'Environnement', 'Bibliothèque', 'Version', 'Objectif', 'License']],
                    body: deps,
                    headStyles: styles.tableHeader,
                    margin: { left: 14 }
                });
            } else {
                doc.text('Aucune dépendance.', 14, composantY);
            }
        });
    
        doc.save(`fiche_projet_${formData.libelle_projet}.pdf`);
    };
    const handleAddStackFromSelect = () => {
        if (formData.currentComposant.stack) {
            const selectedStack = formOptions.stacks.find(s => s.id == formData.currentComposant.stack);
            if (selectedStack) {
                setFormData(prev => ({
                    ...prev,
                    currentComposant: {
                        ...prev.currentComposant,
                        stacks: [...prev.currentComposant.stacks, { id: selectedStack.id, libelle: selectedStack.libelle }],
                        stack: ''
                    }
                }));
            }
        }
    };

    const handleAddNewStack = () => {
        if (formData.currentComposant.new_stack) {
            setFormData(prev => ({
                ...prev,
                currentComposant: {
                    ...prev.currentComposant,
                    stacks: [...prev.currentComposant.stacks, { libelle: prev.currentComposant.new_stack }],
                    new_stack: ''
                }
            }));
        }
    };

    const handleAddLanguageFromSelect = () => {
        if (formData.currentComposant.language) {
            const selectedLanguage = formOptions.languages.find(l => l.id == formData.currentComposant.language);
            if (selectedLanguage) {
                setFormData(prev => ({
                    ...prev,
                    currentComposant: {
                        ...prev.currentComposant,
                        languages: [...prev.currentComposant.languages, { id: selectedLanguage.id, libelle: selectedLanguage.libelle }],
                        language: ''
                    }
                }));
            }
        }
    };

    const handleAddNewLanguage = () => {
        if (formData.currentComposant.new_language) {
            setFormData(prev => ({
                ...prev,
                currentComposant: {
                    ...prev.currentComposant,
                    languages: [...prev.currentComposant.languages, { libelle: prev.currentComposant.new_language }],
                    new_language: ''
                }
            }));
        }
    };

    const handleAddFrameworkFromSelect = () => {
        if (formData.currentComposant.framework) {
            const selectedFramework = formOptions.frameworks.find(f => f.id == formData.currentComposant.framework);
            if (selectedFramework) {
                setFormData(prev => ({
                    ...prev,
                    currentComposant: {
                        ...prev.currentComposant,
                        frameworks: [...prev.currentComposant.frameworks, { id: selectedFramework.id, libelle: selectedFramework.libelle }],
                        framework: ''
                    }
                }));
            }
        }
    };

    const handleAddNewFramework = () => {
        if (formData.currentComposant.new_framework) {
            setFormData(prev => ({
                ...prev,
                currentComposant: {
                    ...prev.currentComposant,
                    frameworks: [...prev.currentComposant.frameworks, { libelle: prev.currentComposant.new_framework }],
                    new_framework: ''
                }
            }));
        }
    };

    return (
        <div className="container mt-4">
            <h2 className="mb-4" id="title">Realisation de la fiche CI/CD</h2>
            <form onSubmit={handleSubmit} noValidate>
                {/* Section Informations de base */}
                <div className="card mb-4" id="card">
                    <div className="card-header" id="header_card">
                        <h5>Informations de base</h5>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label">Nom du projet*</label>
                            <input 
                                className="form-control" 
                                value={formData.libelle_projet} 
                                onChange={(e) => setFormData({...formData, libelle_projet: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Description*</label>
                            <textarea 
                                className="form-control" 
                                value={formData.description_projet} 
                                onChange={(e) => setFormData({...formData, description_projet: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Groupe Git*</label>
                            <input 
                                className="form-control" 
                                value={formData.groupe_gitlab} 
                                onChange={(e) => setFormData({...formData, groupe_gitlab: e.target.value})} 
                                required 
                            />
                        </div>
                    </div>
                </div>

                {/* Section Chef de projet */}
                <div className="card mb-4" id="card">
                    <div className="card-header" id="header_card">
                        <h5>Chef de projet*</h5>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label">Sélectionner un chef existant</label>
                            <select
                                className="form-select"
                                value={formData.chef_de_projet_id}
                                onChange={(e) => setFormData({
                                    ...formData, 
                                    chef_de_projet_id: e.target.value,
                                    new_chef: { libelle: '', matricule: '' }
                                })}
                            >
                                <option value="">-- Sélectionner --</option>
                                {formOptions.chefs.map(chef => (
                                    <option key={`chef-${chef.id}`} value={chef.id}>
                                        {chef.libelle_chef} ({chef.matricule_chef})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">OU Ajouter un nouveau chef</label>
                            <div className="row">
                                <div className="col-md-6">
                                    <input
                                        className="form-control mb-2"
                                        placeholder="Nom du chef"
                                        value={formData.new_chef.libelle}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            new_chef: {
                                                ...formData.new_chef,
                                                libelle: e.target.value
                                            },
                                            chef_de_projet_id: ''
                                        })}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <input
                                        className="form-control"
                                        placeholder="Matricule"
                                        value={formData.new_chef.matricule}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            new_chef: {
                                                ...formData.new_chef,
                                                matricule: e.target.value
                                            }
                                        })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section Types d'application */}
                <div className="card mb-4" id="card">
                    <div className="card-header" id="header_card">
                        <h5>Types d'application*</h5>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label">Sélectionner un type existant</label>
                            <select
                                className="form-select mb-2"
                                value={formData.type_app}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    type_app: e.target.value,
                                    new_type_app: ''
                                })}
                            >
                                <option value="">-- Sélectionner --</option>
                                {formOptions.types.map(type => (
                                    <option key={`type-${type.id}`} value={type.id}>
                                        {type.libelle}
                                    </option>
                                ))}
                            </select>
                            <button 
                                type="button"
                                className="btn btn"
                                id="btn"
                                onClick={() => {
                                    if (formData.type_app) {
                                        const selectedType = formOptions.types.find(t => t.id == formData.type_app);
                                        if (selectedType) {
                                            setFormData(prev => ({
                                                ...prev,
                                                type_applications: [...prev.type_applications, { id: selectedType.id, libelle: selectedType.libelle }],
                                                type_app: ''
                                            }));
                                        }
                                    }
                                }}
                            >
                                Ajouter ce type
                            </button>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">OU Ajouter un nouveau type</label>
                            <div className="input-group">
                                <input
                                    className="form-control"
                                    placeholder="Nouveau type d'application"
                                    value={formData.new_type_app}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        new_type_app: e.target.value,
                                        type_app: ''
                                    })}
                                />
                                <button
                                    type="button"
                                    className="btn btn"
                                    id='btn'
                                    onClick={handleAddTypeApplication}
                                    disabled={!formData.new_type_app}
                                >
                                    Ajouter
                                </button>
                            </div>
                        </div>
                        <div className="mt-3">
                            <h6>Types sélectionnés:</h6>
                            <ul className="list-group">
                                {formData.type_applications.map((type, index) => (
                                    <li key={`selected-type-${index}`} className="list-group-item d-flex justify-content-between align-items-center">
                                        {type.libelle}
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-danger"
                                            onClick={() => handleRemoveTypeApplication(index)}
                                        >
                                            ×
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Section Type d'accès */}
                <div className="card mb-4" id="card">
                    <div className="card-header" id="header_card">
                        <h5>Type d'accès</h5>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            {formOptions.acces.map(acces => (
                                <div key={`acces-${acces.id}`} className="form-check">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id={`acces-${acces.id}`}
                                        checked={formData.type_acces.includes(acces.id)}
                                        onChange={(e) => {
                                            const newAcces = e.target.checked
                                                ? [...formData.type_acces, acces.id]
                                                : formData.type_acces.filter(a => a !== acces.id);
                                            setFormData({ ...formData, type_acces: newAcces });
                                        }}
                                    />
                                    <label className="form-check-label" htmlFor={`acces-${acces.id}`}>
                                        {acces.libelle}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Section Composants */}
                <div className="card mb-4" id="card" >
                    <div className="card-header d-flex justify-content-between align-items-center" id="header_card">
                        <h5>Composants applicatifs*</h5>
                        <button
                            type="button"
                            className="btn btn"
                            id='btn'
                            onClick={() => setFormData({...formData, showComposantModal: true})}
                        >
                            Ajouter un composant
                        </button>
                    </div>
                    <div className="card-body">
                        {formData.composants.length === 0 ? (
                            <p className="text-muted">Aucun composant ajouté</p>
                        ) : (
                            <div className="list-group">
                                {formData.composants.map((composant, index) => (
                                    <div key={`composant-${index}`} className="list-group-item">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                                <strong>{composant.libelle_composant}</strong>
                                                {composant.sous_projet && ` - ${composant.sous_projet}`}
                                            </div>
                                            <div>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-info me-2"
                                                    onClick={() => editComposant(index)}
                                                >
                                                    Modifier
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => removeComposant(index)}
                                                >
                                                    Supprimer
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Section Architecture technique */}
                <div className="card mb-4" id="card">
                    <div className="card-header" id="header_card">
                        <h5>Architecture technique</h5>
                    </div>
                    <div className="card-body">
                        <textarea
                            className="form-control"
                            rows="5"
                            value={formData.architecture_technique}
                            onChange={(e) => setFormData({...formData, architecture_technique: e.target.value})}
                        />
                    </div>
                </div>

                {/* Section Équipe projet */}
                <div className="card mb-4" id="card">
                    <div className="card-header" id="header_card">
                        <h5>Équipe projet</h5>
                    </div>
                    <div className="card-body">
                        <div className="row mb-3">
                            <div className="col-md-4">
                                <label className="form-label">Nom</label>
                                <input
                                    className="form-control"
                                    name="nom"
                                    value={formData.currentMembre.nom}
                                    onChange={handleMembreChange}
                                />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label">Type</label>
                                <select
                                    className="form-select"
                                    name="type"
                                    value={formData.currentMembre.type}
                                    onChange={handleMembreChange}
                                >
                                    <option value="interne">Interne</option>
                                    <option value="externe">Externe</option>
                                </select>
                            </div>
                            <div className="col-md-3">
                                <label className="form-label">Rôle*</label>
                                <input
                                    className="form-control"
                                    name="role"
                                    value={formData.currentMembre.role}
                                    onChange={handleMembreChange}
                                    required
                                />
                            </div>
                            <div className="col-md-2 d-flex align-items-end">
                                <button
                                    type="button"
                                    className="btn btn w-100"
                                    id="btn"
                                    onClick={addMembreEquipe}
                                    disabled={!formData.currentMembre.nom || !formData.currentMembre.role}
                                >
                                    Ajouter
                                </button>
                            </div>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Privilèges</label>
                            <div className="row">
                                <div className="col-md-4">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="privilege-merge-stage"
                                            checked={formData.currentMembre.privileges.includes('merge_stage')}
                                            onChange={() => handlePrivilegeChange('merge_stage')}
                                        />
                                        <label className="form-check-label" htmlFor="privilege-merge-stage">
                                            Accepter merge stage→main
                                        </label>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="privilege-merge-dev"
                                            checked={formData.currentMembre.privileges.includes('merge_dev')}
                                            onChange={() => handlePrivilegeChange('merge_dev')}
                                        />
                                        <label className="form-check-label" htmlFor="privilege-merge-dev">
                                            Accepter merge dev→stage
                                        </label>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="privilege-push-dev"
                                            checked={formData.currentMembre.privileges.includes('push_dev')}
                                            onChange={() => handlePrivilegeChange('push_dev')}
                                        />
                                        <label className="form-check-label" htmlFor="privilege-push-dev">
                                            Push dans branche dev
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-3">
                            <h6>Membres ajoutés:</h6>
                            {formData.equipe_projet.length === 0 ? (
                                <p className="text-muted">Aucun membre ajouté</p>
                            ) : (
                                <div className="list-group">
                                    {formData.equipe_projet.map((membre, index) => (
                                        <div key={`membre-${index}`} className="list-group-item">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <strong>{membre.nom}</strong> ({membre.type}) - {membre.role}
                                                    {membre.privileges.length > 0 && (
                                                        <span className="text-muted ms-2">
                                                            [{membre.privileges.join(', ')}]
                                                        </span>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => removeMembreEquipe(index)}
                                                >
                                                    Supprimer
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bouton de soumission */}
                <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                    <button 
                        type="button" 
                        className="btn btn-secondary me-md-2"
                        onClick={generatePDF}
                    >
                        Télécharger PDF
                    </button>
                    <button type="submit" className="btn btn btn-lg" id="btn">
                        Enregistrer le projet
                    </button>
                </div>
            </form>

            {/* Modal pour les composants */}
            {formData.showComposantModal && (
                <div className="modal fade show" style={{display: 'block', backgroundColor: 'rgba(0,0,0,0.5)'}}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    {formData.composants.some(c => c.libelle_composant === formData.currentComposant.libelle_composant) 
                                        ? 'Modifier le composant' 
                                        : 'Ajouter un composant'}
                                </h5>
                                <button 
                                    type="button" 
                                    className="btn-close" 
                                    onClick={() => setFormData({...formData, showComposantModal: false})}
                                />
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label">Libellé du composant*</label>
                                    <input
                                        className="form-control"
                                        name="libelle_composant"
                                        value={formData.currentComposant.libelle_composant}
                                        onChange={handleComposantChange}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Sous-projet</label>
                                    <input
                                        className="form-control"
                                        name="sous_projet"
                                        value={formData.currentComposant.sous_projet}
                                        onChange={handleComposantChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Projet GitLab</label>
                                    <input
                                        className="form-control"
                                        name="projet_gitlab"
                                        value={formData.currentComposant.projet_gitlab}
                                        onChange={handleComposantChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Chemin GitLab</label>
                                    <input
                                        className="form-control"
                                        name="chemin_gitlab"
                                        value={formData.currentComposant.chemin_gitlab}
                                        onChange={handleComposantChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Chemin Sonar</label>
                                    <input
                                        className="form-control"
                                        name="chemin_sonar"
                                        value={formData.currentComposant.chemin_sonar}
                                        onChange={handleComposantChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Chemin Workspace</label>
                                    <input
                                        className="form-control"
                                        name="chemin_workspace"
                                        value={formData.currentComposant.chemin_workspace}
                                        onChange={handleComposantChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Namespace/Package</label>
                                    <input
                                        className="form-control"
                                        name="namespace"
                                        value={formData.currentComposant.namespace}
                                        onChange={handleComposantChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">IDE utilisé</label>
                                    <select
                                        className="form-select mb-2"
                                        name="ide_utilise_id"
                                        value={formData.currentComposant.ide_utilise_id}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            currentComposant: {
                                                ...formData.currentComposant,
                                                ide_utilise_id: e.target.value,
                                                new_ide: { libelle: '' }
                                            }
                                        })}
                                    >
                                        <option value="">-- Sélectionner --</option>
                                        {formOptions.ides.map(ide => (
                                            <option key={`ide-${ide.id}`} value={ide.id}>
                                                {ide.libelle_ide}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="input-group">
                                        <input
                                            className="form-control"
                                            placeholder="Nouvel IDE"
                                            value={formData.currentComposant.new_ide.libelle}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                currentComposant: {
                                                    ...formData.currentComposant,
                                                    new_ide: {
                                                        libelle: e.target.value
                                                    },
                                                    ide_utilise_id: ''
                                                }
                                            })}
                                        />
                                    </div>
                                </div>

                                {/* Section Stack Technologie */}
                                <div className="mb-3">
                                    <label className="form-label">Stack Technologie</label>
                                    <div className="input-group mb-2">
                                        <select
                                            className="form-select"
                                            value={formData.currentComposant.stack}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                currentComposant: {
                                                    ...formData.currentComposant,
                                                    stack: e.target.value
                                                }
                                            })}
                                        >
                                            <option value="">-- Sélectionner --</option>
                                            {formOptions.stacks.map(stack => (
                                                <option key={`stack-${stack.id}`} value={stack.id}>
                                                    {stack.libelle}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            className="btn btn"
                                            id="btn"
                                            onClick={handleAddStackFromSelect}
                                            disabled={!formData.currentComposant.stack}
                                        >
                                            Ajouter
                                        </button>
                                    </div>
                                    <div className="input-group">
                                        <input
                                            className="form-control"
                                            placeholder="Nouveau stack"
                                            value={formData.currentComposant.new_stack}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                currentComposant: {
                                                    ...formData.currentComposant,
                                                    new_stack: e.target.value
                                                }
                                            })}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn"
                                            id='btn'
                                            onClick={handleAddNewStack}
                                            disabled={!formData.currentComposant.new_stack}
                                        >
                                            Ajouter
                                        </button>
                                    </div>
                                    <div className="mt-3">
                                        <h6>Stacks sélectionnés:</h6>
                                        <ul className="list-group">
                                            {formData.currentComposant.stacks.map((stack, index) => (
                                                <li key={`selected-stack-${index}`} className="list-group-item d-flex justify-content-between align-items-center">
                                                    {stack.libelle}
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                currentComposant: {
                                                                    ...prev.currentComposant,
                                                                    stacks: prev.currentComposant.stacks.filter((_, i) => i !== index)
                                                                }
                                                            }));
                                                        }}
                                                    >
                                                        ×
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Section Languages */}
                                <div className="mb-3">
                                    <label className="form-label">Language</label>
                                    <div className="input-group mb-2">
                                        <select
                                            className="form-select"
                                            value={formData.currentComposant.language}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                currentComposant: {
                                                    ...formData.currentComposant,
                                                    language: e.target.value
                                                }
                                            })}
                                        >
                                            <option value="">-- Sélectionner --</option>
                                            {formOptions.languages.map(language => (
                                                <option key={`language-${language.id}`} value={language.id}>
                                                    {language.libelle}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            className="btn btn"
                                            id="btn"
                                            onClick={handleAddLanguageFromSelect}
                                            disabled={!formData.currentComposant.language}
                                        >
                                            Ajouter
                                        </button>
                                    </div>
                                    <div className="input-group">
                                        <input
                                            className="form-control"
                                            placeholder="Nouveau language"
                                            value={formData.currentComposant.new_language}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                currentComposant: {
                                                    ...formData.currentComposant,
                                                    new_language: e.target.value
                                                }
                                            })}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn"
                                            id='btn'
                                            onClick={handleAddNewLanguage}
                                            disabled={!formData.currentComposant.new_language}
                                        >
                                            Ajouter
                                        </button>
                                    </div>
                                    <div className="mt-3">
                                        <h6>Languages sélectionnés:</h6>
                                        <ul className="list-group">
                                            {formData.currentComposant.languages.map((language, index) => (
                                                <li key={`selected-language-${index}`} className="list-group-item d-flex justify-content-between align-items-center">
                                                    {language.libelle}
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                currentComposant: {
                                                                    ...prev.currentComposant,
                                                                    languages: prev.currentComposant.languages.filter((_, i) => i !== index)
                                                                }
                                                            }));
                                                        }}
                                                    >
                                                        ×
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Section Framework */}
                                <div className="mb-3">
                                    <label className="form-label">Framework</label>
                                    <div className="input-group mb-2">
                                        <select
                                            className="form-select"
                                            value={formData.currentComposant.framework}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                currentComposant: {
                                                    ...formData.currentComposant,
                                                    framework: e.target.value
                                                }
                                            })}
                                        >
                                            <option value="">-- Sélectionner --</option>
                                            {formOptions.frameworks.map(framework => (
                                                <option key={`framework-${framework.id}`} value={framework.id}>
                                                    {framework.libelle}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            className="btn btn"
                                            id="btn"
                                            onClick={handleAddFrameworkFromSelect}
                                            disabled={!formData.currentComposant.framework}
                                        >
                                            Ajouter
                                        </button>
                                    </div>
                                    <div className="input-group">
                                        <input
                                            className="form-control"
                                            placeholder="Nouveau framework"
                                            value={formData.currentComposant.new_framework}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                currentComposant: {
                                                    ...formData.currentComposant,
                                                    new_framework: e.target.value
                                                }
                                            })}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn"
                                            id='btn'
                                            onClick={handleAddNewFramework}
                                            disabled={!formData.currentComposant.new_framework}
                                        >
                                            Ajouter
                                        </button>
                                    </div>
                                    <div className="mt-3">
                                        <h6>Frameworks sélectionnés:</h6>
                                        <ul className="list-group">
                                            {formData.currentComposant.frameworks.map((framework, index) => (
                                                <li key={`selected-framework-${index}`} className="list-group-item d-flex justify-content-between align-items-center">
                                                    {framework.libelle}
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                currentComposant: {
                                                                    ...prev.currentComposant,
                                                                    frameworks: prev.currentComposant.frameworks.filter((_, i) => i !== index)
                                                                }
                                                            }));
                                                        }}
                                                    >
                                                        ×
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Section Dépendances */}
                                <div className="mb-3">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <h6>Dépendances</h6>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn" id="btn"
                                            onClick={() => setFormData({...formData, showDependanceModal: true})}
                                        >
                                            Ajouter une dépendance
                                        </button>
                                    </div>
                                    {formData.currentComposant.dependances.length === 0 ? (
                                        <p className="text-muted">Aucune dépendance ajoutée</p>
                                    ) : (
                                        <div className="list-group">
                                            {formData.currentComposant.dependances.map((dep, index) => (
                                                <div key={`dependance-${index}`} className="list-group-item">
                                                    <div className="d-flex justify-content-between align-items-center">
                                                        <div>
                                                            <strong>{dep.bibliotheque}</strong> ({dep.type}) - v{dep.version}
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-danger"
                                                            onClick={() => removeDependance(index)}
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setFormData({...formData, showComposantModal: false})}
                                >
                                    Annuler
                                </button>
                                <button
                                    type="button"
                                    className="btn btn" id="btn"
                                    onClick={addComposant}
                                    disabled={!formData.currentComposant.libelle_composant}
                                >
                                    {formData.composants.some(c => c.libelle_composant === formData.currentComposant.libelle_composant) 
                                        ? 'Modifier' 
                                        : 'Ajouter'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal pour les dépendances */}
            {formData.showDependanceModal && (
                <div className="modal fade show" style={{display: 'block', backgroundColor: 'rgba(0,0,0,0.5)'}}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Ajouter une dépendance</h5>
                                <button 
                                    type="button" 
                                    className="btn-close" 
                                    onClick={() => setFormData({...formData, showDependanceModal: false})}
                                />
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label">Type</label>
                                    <input
                                        className="form-control"
                                        name="type"
                                        value={formData.currentDependance.type}
                                        onChange={handleDependanceChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Environnement</label>
                                    <input
                                        className="form-control"
                                        name="environment"
                                        value={formData.currentDependance.environment}
                                        onChange={handleDependanceChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Bibliothèque*</label>
                                    <input
                                        className="form-control"
                                        name="bibliotheque"
                                        value={formData.currentDependance.bibliotheque}
                                        onChange={handleDependanceChange}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Version</label>
                                    <input
                                        className="form-control"
                                        name="version"
                                        value={formData.currentDependance.version}
                                        onChange={handleDependanceChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Objectif</label>
                                    <input
                                        className="form-control"
                                        name="objectif"
                                        value={formData.currentDependance.objectif}
                                        onChange={handleDependanceChange}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">License</label>
                                    <input
                                        className="form-control"
                                        name="license"
                                        value={formData.currentDependance.license}
                                        onChange={handleDependanceChange}
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setFormData({...formData, showDependanceModal: false})}
                                >
                                    Annuler
                                </button>
                                <button
                                    type="button"
                                    className="btn btn" 
                                    id="btn"
                                    onClick={addDependance}
                                    disabled={!formData.currentDependance.bibliotheque}
                                >
                                    Ajouter
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}